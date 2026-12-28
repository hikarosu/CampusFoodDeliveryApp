package com.putrago.backend;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*", "http://192.168.56.1:*"})
public class OrderController {

    private final OrderRepository orders;

    public OrderController(OrderRepository orders) {
        this.orders = orders;
    }

    public record ItemRequest(String name, Integer quantity, BigDecimal unitPrice) {}

    public record CreateOrderRequest(
            String customerName,
            String cafeName,
            String deliveryAddress,
            String notes,
            String paymentMethod,
            BigDecimal deliveryFee,
            List<ItemRequest> items
    ) {}

    public record MarkReadyRequest(Boolean noRunner) {}

    public record AcceptDeliveryRequest(String runnerName) {}

    @GetMapping
    public List<OrderRepository.OrderDto> list() {
        return orders.findAll();
    }

    @GetMapping("/{id}")
    public OrderRepository.OrderDto get(@PathVariable long id) {
        return requireOrder(id);
    }

    @PostMapping
    @Transactional
    public OrderRepository.OrderDto create(@RequestBody CreateOrderRequest request) {
        if (request == null) throw badRequest("Order details are required");
        if (isBlank(request.customerName())) throw badRequest("Customer name is required");
        if (isBlank(request.cafeName())) throw badRequest("Cafe name is required");
        if (isBlank(request.deliveryAddress())) throw badRequest("Delivery address is required");
        if (isBlank(request.paymentMethod())) throw badRequest("Payment method is required");
        if (request.items() == null || request.items().isEmpty()) {
            throw badRequest("At least one food item is required");
        }

        BigDecimal deliveryFee = request.deliveryFee() == null
                ? new BigDecimal("3.00")
                : request.deliveryFee();
        if (deliveryFee.signum() < 0) throw badRequest("Delivery fee cannot be negative");

        List<OrderLine> lines = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        for (ItemRequest item : request.items()) {
            if (item == null || isBlank(item.name())) throw badRequest("Every item needs a name");
            int quantity = item.quantity() == null ? 0 : item.quantity();
            if (quantity <= 0) throw badRequest("Item quantity must be greater than zero");
            if (item.unitPrice() == null || item.unitPrice().signum() < 0) {
                throw badRequest("Item price cannot be negative");
            }
            BigDecimal lineTotal = item.unitPrice()
                    .multiply(BigDecimal.valueOf(quantity))
                    .setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);
            lines.add(new OrderLine(item.name(), quantity, item.unitPrice(), lineTotal));
        }
        BigDecimal total = subtotal.add(deliveryFee).setScale(2, RoundingMode.HALF_UP);

        long id = orders.nextOrderId();
        orders.insertOrder(id, request.customerName(), request.cafeName(), request.deliveryAddress(),
                request.notes(), request.paymentMethod(), deliveryFee, total);
        for (OrderLine line : lines) {
            orders.insertItem(orders.nextItemId(), id, line.name(), line.quantity(),
                    line.unitPrice(), line.lineTotal());
        }
        return requireOrder(id);
    }

    @PostMapping("/{id}/cancel")
    @Transactional
    public OrderRepository.OrderDto cancel(@PathVariable long id) {
        requireStatus(id, "ORDER_CREATED", "Only an ORDER_CREATED order can be cancelled");
        if (orders.cancel(id) == 0) throw conflict("Order could not be cancelled");
        return requireOrder(id);
    }

    @PostMapping("/{id}/reject")
    @Transactional
    public OrderRepository.OrderDto reject(@PathVariable long id) {
        String status = requireExistingStatus(id);
        if (!status.equals("ORDER_CREATED") && !status.equals("ORDER_RECEIVED")) {
            throw conflict("Only a newly created or received order can be rejected");
        }
        if (orders.reject(id) == 0) throw conflict("Order could not be rejected");
        return requireOrder(id);
    }

    @PostMapping("/{id}/accept")
    @Transactional
    public OrderRepository.OrderDto accept(@PathVariable long id) {
        requireStatus(id, "ORDER_RECEIVED", "Payment must be confirmed before preparing the order");
        if (orders.acceptOrder(id) == 0) throw conflict("Order could not be accepted");
        return requireOrder(id);
    }

    @PostMapping("/{id}/progress")
    @Transactional
    public OrderRepository.OrderDto progress(@PathVariable long id) {
        requireStatus(id, "PREPARING", "Order must be PREPARING to update preparation progress");
        if (orders.advancePrep(id) == 0) throw conflict("Preparation progress could not be updated");
        return requireOrder(id);
    }

    @PostMapping("/{id}/ready")
    @Transactional
    public OrderRepository.OrderDto ready(@PathVariable long id,
                                          @RequestBody(required = false) MarkReadyRequest body) {
        requireStatus(id, "PREPARING", "Order must be PREPARING before it can be marked ready");
        boolean noRunner = body != null && Boolean.TRUE.equals(body.noRunner());
        if (orders.markReady(id, noRunner) == 0) throw conflict("Order could not be marked ready");
        return requireOrder(id);
    }

    @PostMapping("/{id}/accept-delivery")
    @Transactional
    public OrderRepository.OrderDto acceptDelivery(@PathVariable long id,
                                                   @RequestBody AcceptDeliveryRequest body) {
        if (body == null || isBlank(body.runnerName())) throw badRequest("Runner name is required");
        requireStatus(id, "READY_FOR_PICKUP", "Order is not ready for delivery");
        if (orders.assignRunner(id, body.runnerName()) == 0) {
            throw conflict("This delivery request is no longer available");
        }
        return requireOrder(id);
    }

    @PostMapping("/{id}/pickup")
    @Transactional
    public OrderRepository.OrderDto pickup(@PathVariable long id) {
        requireStatus(id, "READY_FOR_PICKUP", "Order must be READY_FOR_PICKUP before pickup");
        OrderRepository.OrderDto order = requireOrder(id);
        if (order.runner() == null || order.runner().isBlank()) {
            throw conflict("Delivery must be accepted by a runner before pickup");
        }
        if (orders.pickup(id) == 0) throw conflict("Pickup could not be confirmed");
        return requireOrder(id);
    }

    @PostMapping("/{id}/deliver")
    @Transactional
    public OrderRepository.OrderDto deliver(@PathVariable long id) {
        requireStatus(id, "ORDER_IN_TRANSIT", "Order must be ORDER_IN_TRANSIT before delivery");
        if (orders.deliver(id) == 0) throw conflict("Delivery could not be completed");
        return requireOrder(id);
    }

    private OrderRepository.OrderDto requireOrder(long id) {
        OrderRepository.OrderDto order = orders.find(id);
        if (order == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        return order;
    }

    private String requireExistingStatus(long id) {
        String status = orders.currentStatus(id);
        if (status == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        return status;
    }

    private void requireStatus(long id, String expected, String message) {
        if (!expected.equals(requireExistingStatus(id))) throw conflict(message);
    }

    private static ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private record OrderLine(String name, int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {}
}
