# PutraGo – UPM Food Delivery System (React + Spring Boot + Oracle)

This project contains a working prototype of the PutraGo three-tier architecture:

- **Tier 1 – Presentation:** `frontend` (React + TypeScript + Vite, port 8443)
- **Tier 2 – Application:** `backend` (Java 17 + Spring Boot, port 8080, `JdbcTemplate`)
- **Tier 3 – Data:** Oracle Database (university account, inspected with Oracle SQL Developer)

Orders, order items, payments and order statuses are persisted in Oracle. The payment gateway
(PayGate), GPS tracking, chat and notifications are **simulated** in the prototype.

## 1. Create the Oracle schema

Open **Oracle SQL Developer**, connect to your university database account, then open and run:

`database/putrago_schema.sql` (F5 = Run Script)

The script creates `PUTRAGO_ORDERS`, `PUTRAGO_ORDER_ITEMS`, `PUTRAGO_PAYMENTS` and the three
sequences. **It drops the earlier single-item `PUTRAGO_ORDERS` demo table** (test rows only).

Verify:

```sql
SELECT table_name FROM user_tables WHERE table_name LIKE 'PUTRAGO%';
SELECT sequence_name FROM user_sequences WHERE sequence_name LIKE 'PUTRAGO%';
```

## 2. Run the Spring Boot backend

In a PowerShell window (use the same window for the environment variables and the server):

```powershell
$env:DB_URL = "jdbc:oracle:thin:@fsktmdbora.upm.edu.my:1521:fsktm"
$env:DB_USER = "YOUR_ORACLE_USERNAME"
$env:DB_PASSWORD = "YOUR_ORACLE_PASSWORD"

cd backend
.\mvnw.cmd spring-boot:run
```

Wait for `Started BackendApplication`. Check `http://localhost:8080/api/orders` in a browser –
it should return `[]` (or existing orders) as JSON.

## 3. Run the React frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:8443`.

Demo login accounts: `student` / `vendor` / `runner`, password `password123` (any username
that does not contain "inactive").

## 4. Demo flow (all writes verified in SQL Developer)

1. **UPM User** (`student`): add items to the cart → Cart → Checkout → choose payment method → **Pay**.
   - Order is created in Oracle as `ORDER_CREATED`.
2. Payment screen → **Confirm Payment** (simulated PayGate):
   - `PUTRAGO_PAYMENTS` gets a row (`PAID_DEMO` or `FAILED`).
   - On success the order becomes `ORDER_RECEIVED`.
   - The demo checkboxes "Next payment fails" / "Invalid payment info" let you show failure + retry.
   - On `ORDER_CREATED` you can also **Cancel Order** from My Orders (`ORDER_CANCELLED`).
3. **Food Cafe Staff** (`vendor`): Orders Dashboard → **Accept Order** (`PREPARING`) → Kitchen Prep →
   **Update Progress +25%** until 100% → **Mark as Ready for Pickup** (`READY_FOR_PICKUP`).
4. **Runner** (`runner`): Available Jobs → **Accept** (assigns the runner) → delivery screen →
   **Confirm Pickup** (`ORDER_IN_TRANSIT`) → **Mark as Delivered** (`ORDER_DELIVERED`).
5. **UPM User** (`student`): My Orders / Track Order reflect the same statuses.

Alternative A1 (item unavailable) is handled by the cart UI. Alternative A4 (no runner available)
is simulated with the "No Runner available (A4 demo)" toggle on the Kitchen Prep page.

Useful SQL verification queries:

```sql
SELECT ORDER_ID, CUSTOMER_NAME, CAFE_NAME, TOTAL_AMOUNT, STATUS, ASSIGNED_RUNNER, RUNNER_DELAYED
FROM PUTRAGO_ORDERS ORDER BY ORDER_ID DESC;

SELECT * FROM PUTRAGO_ORDER_ITEMS ORDER BY ORDER_ID DESC, ORDER_ITEM_ID;

SELECT * FROM PUTRAGO_PAYMENTS ORDER BY PAYMENT_ID DESC;
```

## API endpoints (all JSON, CORS enabled for localhost:8443)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/orders` | List all orders (items + payment status) |
| GET | `/api/orders/{id}` | Get one order |
| POST | `/api/orders` | Create order header + items (`ORDER_CREATED`) |
| POST | `/api/payments` | `{orderId, method, outcome}` → payment record; success → `ORDER_RECEIVED` |
| POST | `/api/orders/{id}/cancel` | `ORDER_CREATED` → `ORDER_CANCELLED` |
| POST | `/api/orders/{id}/reject` | Staff reject (`ORDER_CREATED`/`ORDER_RECEIVED` → `ORDER_CANCELLED`) |
| POST | `/api/orders/{id}/accept` | `ORDER_RECEIVED` → `PREPARING` |
| POST | `/api/orders/{id}/progress` | `PREPARING`, +25% prep progress |
| POST | `/api/orders/{id}/ready` | `{noRunner}` → `READY_FOR_PICKUP` |
| POST | `/api/orders/{id}/accept-delivery` | `{runnerName}` → assign runner |
| POST | `/api/orders/{id}/pickup` | `READY_FOR_PICKUP` → `ORDER_IN_TRANSIT` |
| POST | `/api/orders/{id}/deliver` | `ORDER_IN_TRANSIT` → `ORDER_DELIVERED` |

Status vocabulary used in the database:
`ORDER_CREATED → ORDER_RECEIVED → PREPARING → READY_FOR_PICKUP → ORDER_IN_TRANSIT → ORDER_DELIVERED`
(plus `ORDER_CANCELLED`).

## Not yet Oracle-backed (local prototype behaviour)

- Real PayGate integration (payment is simulated by the backend `PaymentController`).
- Live GPS tracking (simulated positions on the Runner/Student map).
- Chat messages and notifications (kept in the browser).
- Menu management (kept in the browser `mockData`).
