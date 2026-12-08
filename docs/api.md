# StockFlow HTTP API

All paths below start with `/api`. The Next.js handlers validate input with Zod and call Prisma services in `src/server`. Production returns 503 for every application API, including health, until authentication is implemented. The frontend consumes these routes. See [local browser access and E2E setup](frontend-integration.md).

## Running locally

Use a dedicated PostgreSQL test database, apply migrations, and create a test employee (the development seed includes one). Set `DATABASE_URL`, `STOCKFLOW_TEST_API_ENABLED=true`, a random `STOCKFLOW_TEST_API_TOKEN` of at least 32 characters, and the employee UUID in `STOCKFLOW_TEST_ACTOR_ID` on the server. Use `npm run dev -- --hostname 127.0.0.1` and send `Authorization: Bearer <token>` from a test client. The server resolves the actor from its environment. Keep credentials out of frontend variables.

For automated HTTP verification, point `DATABASE_URL` at a disposable database whose name ends in `_api_test`. Run `npm run db:generate`, `npm run db:migrate`, `npm run db:seed` and `npm run test:api`. Stop other Next development servers in this checkout first. The test creates its own token, starts a loopback server and writes records.

## Contract

JSON successes use `{"data": ...}`; paginated data contains `items`, `page`, `pageSize` and `total`. JSON errors use `{"error":{"code":"...","message":"..."}}`, with field issues on validation errors. POST returns 201, reads and edits return 200. Malformed JSON or repeated query keys return 400, missing credentials 401, missing resources 404, conflicts 409, unsupported media type 415 and invalid input 422. Disabled access returns 503. Send JSON bodies with Content-Type application/json. Amounts are decimal strings in THB, with two decimals in responses.

| Path                     | Methods            | Body or behavior                                                                                                   |
| ------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| /categories              | GET, POST          | Create with name                                                                                                   |
| /categories/[id]         | PATCH, DELETE      | Rename or delete an unused category                                                                                |
| /products                | GET, POST          | Create with sku, name, categoryId, price, cost. Optional description, imageUrl, status, minStock and opening stock |
| /products/[id]           | GET, PATCH, DELETE | Partial catalog edit; DELETE marks the product INACTIVE and preserves history                                      |
| /orders                  | GET, POST          | Create with customerName and 1–100 distinct items containing productId and quantity                                |
| /orders/[id]             | GET, PATCH         | Send status to advance PENDING → PROCESSING → PAID or cancel before payment                                        |
| /inventory               | GET                | Product balances with the same filters as products                                                                 |
| /inventory/movements     | GET                | Read stock ledger                                                                                                  |
| /inventory/adjustments   | POST               | productId, signed quantityDelta, note; optional type ADJUSTMENT or RECEIPT (positive only)                         |
| /dashboard/summary       | GET                | Product count, low stock, order count, paid revenue, top five sellers and up to ten low stock alerts               |
| /dashboard/sales         | GET                | One row per Bangkok calendar day including zero-activity days                                                      |
| /dashboard/recent-orders | GET                | Latest six orders within the reporting period                                                                      |
| /health                  | GET                | Test-only service status                                                                                           |

Lists accept page (from 1), pageSize (1–100), search, sort and direction (asc or desc). Default page size is 25. Categories sort by name or createdAt. Products and inventory search SKU/name, filter by categoryId, status or stockStatus (out, low, healthy), and sort by name, price, stock or createdAt. Orders search customerName/number, filter by status, and sort by customerName, number, status or createdAt. Movements search product name/SKU or note, filter by productId/type and sort by createdAt or quantityDelta. UUID breaks sorting ties.

Dashboard routes accept days (7, 30 or 90, default 30) and optional inclusive endDate (YYYY-MM-DD, default today in Bangkok). Orders are grouped by creation date and revenue uses the current PAID status. Summary reconstructs end-date balances from the ledger using current reorder thresholds. Count includes the catalog created by that date.

Order creation reads locked product prices, snapshots each line and commits the order and stock movements together. The API rejects client-supplied totals, line prices and actor IDs. Cancellation restores inventory once. A retry of the same status is safe. Each successful POST /orders creates a new order.
