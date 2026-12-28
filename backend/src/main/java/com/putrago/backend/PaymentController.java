package com.putrago.backend;

import java.math.BigDecimal;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/**
 * Simulated Manage Payment slice. No external PayGate API is called: the client
 * supplies the demo outcome, and the payment record + order status are written
 * to Oracle in one transaction.
 */
@RestController
@RequestMapping("/api/payments")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*", "http://192.168.56.1:*"})
public class PaymentController {

    private final OrderRepository orders;

    public PaymentController(OrderRepository orders) {
        this.orders = orders;
    }

    public record PaymentRequest(String orderId, String method, String outcome) {}

    @PostMapping
    @Transactional
    public OrderRepository.OrderDto pay(@RequestBody PaymentRequest request) {
        if (request == null || request.orderId() == null || request.orderId().isBlank()) {
            throw badRequest("orderId is required");
        }
        long id;
        try {
            id = Long.parseLong(request.orderId().trim());
        } catch (NumberFormatException ex) {
            throw badRequest("orderId is invalid");
        }

        OrderRepository.OrderDto order = orders.find(id);
        if (order == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        if (!"ORDER_CREATED".equals(orders.currentStatus(id))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Payment is only allowed while the order is ORDER_CREATED");
        }

        String method = (request.method() == null || request.method().isBlank())
                ? order.payment()
                : request.method();
        boolean success = "success".equalsIgnoreCase(request.outcome());
        String reference = "DEMO-" + String.format("%04d", id) + "-" + System.currentTimeMillis();
        BigDecimal amount = order.total();

        if (success) {
            orders.savePayment(id, amount, method, "PAID_DEMO", reference);
            if (orders.markReceived(id, method) == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Order could not be marked as received");
            }
        } else {
            orders.savePayment(id, amount, method, "FAILED", reference);
        }
        return orders.find(id);
    }

    private static ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
