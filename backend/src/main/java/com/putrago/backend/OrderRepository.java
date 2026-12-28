package com.putrago.backend;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class OrderRepository {

    private static final DateTimeFormatter TIME_FORMAT =
            DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH);

    private final JdbcTemplate db;

    public OrderRepository(JdbcTemplate db) {
        this.db = db;
    }

    public record OrderItemDto(String name, int qty, BigDecimal price) {}

    public record OrderDto(
            String id,
            String vendor,
            String customer,
            List<OrderItemDto> items,
            BigDecimal deliveryFee,
            BigDecimal total,
            String address,
            String notes,
            String payment,
            String paymentStatus,
            String status,
            int prep,
            String runner,
            String date,
            boolean runnerDelayed
    ) {}

    private record OrderRow(
            long id,
            String customerName,
            String cafeName,
            String deliveryAddress,
            String deliveryNotes,
            String paymentMethod,
            BigDecimal deliveryFee,
            BigDecimal totalAmount,
            String status,
            int prepProgress,
            String assignedRunner,
            String runnerDelayed,
            Timestamp createdAt
    ) {}

    private static final String ORDER_COLUMNS = """
            SELECT ORDER_ID, CUSTOMER_NAME, CAFE_NAME, DELIVERY_ADDRESS, DELIVERY_NOTES,
                   PAYMENT_METHOD, DELIVERY_FEE, TOTAL_AMOUNT, STATUS, PREP_PROGRESS,
                   ASSIGNED_RUNNER, RUNNER_DELAYED, CREATED_AT
            FROM PUTRAGO_ORDERS
            """;

    public List<OrderDto> findAll() {
        List<OrderRow> rows = db.query(ORDER_COLUMNS + " ORDER BY ORDER_ID DESC", this::mapRow);
        return rows.stream().map(this::toDto).toList();
    }

    public OrderDto find(long id) {
        List<OrderRow> rows = db.query(ORDER_COLUMNS + " WHERE ORDER_ID = ?", this::mapRow, id);
        return rows.isEmpty() ? null : toDto(rows.get(0));
    }

    public String currentStatus(long id) {
        List<String> rows = db.query(
                "SELECT STATUS FROM PUTRAGO_ORDERS WHERE ORDER_ID = ?",
                (rs, i) -> rs.getString(1), id);
        return rows.isEmpty() ? null : rows.get(0);
    }

    public long nextOrderId() {
        return db.queryForObject("SELECT PUTRAGO_ORDER_SEQ.NEXTVAL FROM DUAL", Long.class);
    }

    public long nextItemId() {
        return db.queryForObject("SELECT PUTRAGO_ORDER_ITEM_SEQ.NEXTVAL FROM DUAL", Long.class);
    }

    public long nextPaymentId() {
        return db.queryForObject("SELECT PUTRAGO_PAYMENT_SEQ.NEXTVAL FROM DUAL", Long.class);
    }

    public void insertOrder(long id, String customerName, String cafeName, String address, String notes,
                            String paymentMethod, BigDecimal deliveryFee, BigDecimal total) {
        db.update("""
                INSERT INTO PUTRAGO_ORDERS
                    (ORDER_ID, CUSTOMER_NAME, CAFE_NAME, DELIVERY_ADDRESS, DELIVERY_NOTES,
                     PAYMENT_METHOD, DELIVERY_FEE, TOTAL_AMOUNT, STATUS)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ORDER_CREATED')
                """, id, customerName, cafeName, address, notes, paymentMethod, deliveryFee, total);
    }

    public void insertItem(long itemId, long orderId, String name, int qty,
                           BigDecimal unitPrice, BigDecimal lineTotal) {
        db.update("""
                INSERT INTO PUTRAGO_ORDER_ITEMS
                    (ORDER_ITEM_ID, ORDER_ID, ITEM_NAME, QUANTITY, UNIT_PRICE, LINE_TOTAL)
                VALUES (?, ?, ?, ?, ?, ?)
                """, itemId, orderId, name, qty, unitPrice, lineTotal);
    }

    /** Customer cancellation: allowed only while the order is still ORDER_CREATED. */
    public int cancel(long id) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET STATUS = 'ORDER_CANCELLED', UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'ORDER_CREATED'
                """, id);
    }

    /** Cafe staff rejection: allowed for a newly created or received order. */
    public int reject(long id) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET STATUS = 'ORDER_CANCELLED', UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS IN ('ORDER_CREATED', 'ORDER_RECEIVED')
                """, id);
    }

    public int acceptOrder(long id) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET STATUS = 'PREPARING', PREP_PROGRESS = 0, UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'ORDER_RECEIVED'
                """, id);
    }

    public int advancePrep(long id) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET PREP_PROGRESS = LEAST(100, PREP_PROGRESS + 25), UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'PREPARING'
                """, id);
    }

    public int markReady(long id, boolean noRunner) {
        String assignedRunner = db.query(
                "SELECT ASSIGNED_RUNNER FROM PUTRAGO_ORDERS WHERE ORDER_ID = ?",
                rs -> rs.next() ? rs.getString(1) : null, id);
        String delayed = (noRunner && assignedRunner == null) ? "Y" : "N";
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET STATUS = 'READY_FOR_PICKUP', PREP_PROGRESS = 100, RUNNER_DELAYED = ?,
                    UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'PREPARING'
                """, delayed, id);
    }

    public int assignRunner(long id, String runnerName) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET ASSIGNED_RUNNER = ?, RUNNER_DELAYED = 'N', UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'READY_FOR_PICKUP' AND ASSIGNED_RUNNER IS NULL
                """, runnerName, id);
    }

    public int pickup(long id) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET STATUS = 'ORDER_IN_TRANSIT', UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'READY_FOR_PICKUP' AND ASSIGNED_RUNNER IS NOT NULL
                """, id);
    }

    public int deliver(long id) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET STATUS = 'ORDER_DELIVERED', UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'ORDER_IN_TRANSIT'
                """, id);
    }

    public int markReceived(long id, String method) {
        return db.update("""
                UPDATE PUTRAGO_ORDERS
                SET STATUS = 'ORDER_RECEIVED', PAYMENT_METHOD = ?, UPDATED_AT = CURRENT_TIMESTAMP
                WHERE ORDER_ID = ? AND STATUS = 'ORDER_CREATED'
                """, method, id);
    }

    /** One payment record per order: insert the first attempt, update on a retry. */
    public void savePayment(long orderId, BigDecimal amount, String method, String status, String reference) {
        List<Long> existing = db.query(
                "SELECT PAYMENT_ID FROM PUTRAGO_PAYMENTS WHERE ORDER_ID = ?",
                (rs, i) -> rs.getLong(1), orderId);
        if (existing.isEmpty()) {
            db.update("""
                    INSERT INTO PUTRAGO_PAYMENTS
                        (PAYMENT_ID, ORDER_ID, AMOUNT, PAYMENT_METHOD, PAYMENT_STATUS, REFERENCE)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """, nextPaymentId(), orderId, amount, method, status, reference);
        } else {
            db.update("""
                    UPDATE PUTRAGO_PAYMENTS
                    SET AMOUNT = ?, PAYMENT_METHOD = ?, PAYMENT_STATUS = ?, REFERENCE = ?,
                        CREATED_AT = CURRENT_TIMESTAMP
                    WHERE PAYMENT_ID = ?
                    """, amount, method, status, reference, existing.get(0));
        }
    }

    private OrderDto toDto(OrderRow row) {
        List<OrderItemDto> items = db.query("""
                SELECT ITEM_NAME, QUANTITY, UNIT_PRICE
                FROM PUTRAGO_ORDER_ITEMS
                WHERE ORDER_ID = ?
                ORDER BY ORDER_ITEM_ID
                """, (rs, i) -> new OrderItemDto(
                        rs.getString("ITEM_NAME"),
                        rs.getInt("QUANTITY"),
                        rs.getBigDecimal("UNIT_PRICE")), row.id());

        return new OrderDto(
                String.format("%04d", row.id()),
                row.cafeName(),
                row.customerName(),
                items,
                row.deliveryFee(),
                row.totalAmount(),
                row.deliveryAddress(),
                row.deliveryNotes() == null ? "" : row.deliveryNotes(),
                row.paymentMethod(),
                mapPaymentStatus(paymentStatus(row.id())),
                mapStatus(row.status()),
                row.prepProgress(),
                row.assignedRunner(),
                formatDate(row.createdAt()),
                "Y".equals(row.runnerDelayed())
        );
    }

    private String paymentStatus(long orderId) {
        List<String> rows = db.query(
                "SELECT PAYMENT_STATUS FROM PUTRAGO_PAYMENTS WHERE ORDER_ID = ?",
                (rs, i) -> rs.getString(1), orderId);
        return rows.isEmpty() ? null : rows.get(0);
    }

    private static String mapPaymentStatus(String status) {
        if (status == null) return "awaiting";
        if ("FAILED".equalsIgnoreCase(status)) return "failed";
        if ("PAID_DEMO".equalsIgnoreCase(status)
                || "PAID".equalsIgnoreCase(status)
                || "SUCCESSFUL".equalsIgnoreCase(status)) {
            return "confirmed";
        }
        return "awaiting";
    }

    private static String mapStatus(String status) {
        if (status == null) return "created";
        return switch (status) {
            case "ORDER_CREATED" -> "created";
            case "ORDER_RECEIVED" -> "received";
            case "PREPARING" -> "preparing";
            case "READY_FOR_PICKUP" -> "ready";
            case "ORDER_IN_TRANSIT" -> "transit";
            case "ORDER_DELIVERED" -> "delivered";
            case "ORDER_CANCELLED" -> "cancelled";
            default -> status.toLowerCase(Locale.ROOT);
        };
    }

    private static String formatDate(Timestamp ts) {
        if (ts == null) return "";
        var local = ts.toLocalDateTime();
        String day = local.toLocalDate().equals(LocalDate.now()) ? "Today" : local.toLocalDate().toString();
        return day + ", " + local.format(TIME_FORMAT);
    }

    private OrderRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new OrderRow(
                rs.getLong("ORDER_ID"),
                rs.getString("CUSTOMER_NAME"),
                rs.getString("CAFE_NAME"),
                rs.getString("DELIVERY_ADDRESS"),
                rs.getString("DELIVERY_NOTES"),
                rs.getString("PAYMENT_METHOD"),
                rs.getBigDecimal("DELIVERY_FEE"),
                rs.getBigDecimal("TOTAL_AMOUNT"),
                rs.getString("STATUS"),
                rs.getInt("PREP_PROGRESS"),
                rs.getString("ASSIGNED_RUNNER"),
                rs.getString("RUNNER_DELAYED"),
                rs.getTimestamp("CREATED_AT")
        );
    }
}
