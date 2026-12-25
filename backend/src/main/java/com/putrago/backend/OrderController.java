package com.putrago.backend;
import java.math.BigDecimal;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {
    "http://localhost:8443", 
    "http://localhost:5173"
})
public class OrderController {
    private final JdbcTemplate db;

    public OrderController(JdbcTemplate db) {
        this.db = db;
    }
     public record OrderRequest(
        String customerName,
        String itemName,
        int quantity,
        BigDecimal totalAmount
    ) {}

    @PostMapping
    @Transactional
    public Map<String, Object> createOrder(
            @RequestBody OrderRequest order) {

        if (order.customerName() == null ||
            order.customerName().isBlank() ||
            order.itemName() == null ||
            order.itemName().isBlank() ||
            order.quantity() <= 0 ||
            order.totalAmount() == null ||
            order.totalAmount().signum() < 0) {
            throw new IllegalArgumentException(
                "Invalid order details"
            );
        }

        Long id = db.queryForObject(
            "SELECT PUTRAGO_ORDER_SEQ.NEXTVAL FROM DUAL",
            Long.class
        );

        db.update(
            """
            INSERT INTO PUTRAGO_ORDERS
            (ORDER_ID, CUSTOMER_NAME, ITEM_NAME,
             QUANTITY, TOTAL_AMOUNT, STATUS)
            VALUES (?, ?, ?, ?, ?, 'PAID_DEMO')
            """,
            id,
            order.customerName(),
            order.itemName(),
            order.quantity(),
            order.totalAmount()
        );

        return Map.of(
            "orderId", id,
            "message", "Order saved successfully"
        );
    }
}
