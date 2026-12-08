# Frontend API integration

Dashboard, Products, Categories, Orders and Inventory use same-origin REST endpoints. The cart reads current product prices when opened and submits only product IDs, quantities and customer name. Product retirement keeps the record and order history. Edit opening stock when creating a product; subsequent stock changes require a reason in Inventory. Settings remains a navigation placeholder.

## Local browser

1. Configure the server with a migrated and seeded PostgreSQL development database and the three test access variables described in [the API reference](api.md). Export the token to the launcher process too. Generate a random token locally and keep both terminals' environment values private.
2. Run `npm run dev -- --hostname 127.0.0.1` and install Playwright Chromium with `npx playwright install chromium` if needed.
3. In another terminal run `npm run test:browser`. For a different port use `npm run test:browser -- http://127.0.0.1:PORT`. Close the browser tab to exit. The Node launcher authorizes only same-origin loopback API requests initiated by the top-level StockFlow page. It does not forward the credential through redirects. No token goes in application JavaScript, browser storage or a query string.
4. Create a category and product, add stock, place the product in the cart and check out. Open Orders to process and mark it paid. Check Inventory → Movements and Dashboard for the result.

Production API access stays disabled pending authentication. An ordinary local browser without authorization displays the API error; no screen falls back to fixtures.

## Automated verification

Set `DATABASE_URL` to a dedicated database ending in `_api_test`. Run `npm run db:generate`, `npm run db:migrate` and `npm run db:seed`. Set `STOCKFLOW_TEST_ACTOR_ID` to the UUID of the seeded employee, enable the test API and export its random token. Run `npm run test:e2e`. Tests start a loopback Next development server on port 34128 with an isolated build directory and write real categories, products, orders and movements. The fixtures are PostgreSQL development seeds. No HTTP responses are mocked in these workflows.

Run `npm run build` separately for production compilation. The 30-second shared query cache deduplicates identical reads. Dashboard uses a 60-second freshness interval. URL search inputs debounce requests by 220 ms, normalized filters select distinct cache entries and TanStack Query's abort signal reaches fetch. Network errors, HTTP 429 and selected transient server errors receive one read retry. Writes are submitted once. Product, order and inventory writes invalidate their dependent balance, pricing and dashboard queries. Category writes invalidate both list pages and the form options. Invalidating after partial batch failure also refreshes records already retired.
