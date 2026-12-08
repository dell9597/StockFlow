import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import next from "next";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (process.env.NODE_ENV === "production" || !url || !new URL(url).pathname.endsWith("_api_test"))
  throw new Error(
    "Set DATABASE_URL to a dedicated migrated and seeded database ending in _api_test.",
  );
const sql = new pg.Client({ connectionString: url });
const token = randomBytes(32).toString("hex");
let app, server, base, actor;
before(async () => {
  await sql.connect();
  actor = (await sql.query('SELECT id FROM "User" ORDER BY id LIMIT 1')).rows[0]?.id;
  assert.ok(actor, "Seed the test database first");
  process.env.STOCKFLOW_TEST_API_ENABLED = "true";
  process.env.STOCKFLOW_TEST_ACTOR_ID = actor;
  process.env.STOCKFLOW_TEST_API_TOKEN = token;
  app = next({ dev: true, hostname: "127.0.0.1", webpack: true });
  await app.prepare();
  const handler = app.getRequestHandler();
  server = createServer((req, res) => handler(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/api";
});
after(async () => {
  if (server) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
  if (app) await app.close();
  await sql.end();
});
async function call(path, method = "GET", body, expected = 200) {
  const res = await fetch(base + path, {
    method,
    headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json();
  assert.equal(res.status, expected, method + " " + path + " " + JSON.stringify(json));
  assert.match(res.headers.get("cache-control"), /no-store/);
  if (expected >= 400) {
    assert.ok(json.error.code);
    return json.error;
  }
  return json.data;
}
test("catalog, transactional orders, inventory and reporting over HTTP", async () => {
  const tag = randomUUID();
  assert.equal((await fetch(base + "/orders")).status, 401);
  assert.equal((await call("/health")).status, "ok");
  await call("/categories", "POST", {}, 422);
  const cat = await call("/categories", "POST", { name: tag }, 201);
  await call("/categories", "POST", { name: tag }, 409);
  await call("/categories/" + cat.id, "PATCH", { name: tag + " edit" });
  assert.equal((await call("/categories?search=" + tag)).total, 1);
  const payload = {
    name: tag,
    sku: tag,
    price: "10.50",
    cost: "4.25",
    categoryId: cat.id,
    stock: 2,
  };
  const p = await call("/products", "POST", payload, 201);
  await call("/categories/" + cat.id, "DELETE", undefined, 409);
  await call("/products", "POST", { ...payload, price: "-1" }, 422);
  await call("/products/" + p.id, "PATCH", { stock: 999 }, 422);
  await call("/products/" + p.id, "PATCH", { minStock: 2 });
  assert.equal(
    (await call("/products?categoryId=" + cat.id + "&stockStatus=low&sort=price&pageSize=1"))
      .items[0].id,
    p.id,
  );
  await call("/products?sort=invalid", "GET", undefined, 422);
  await call("/products/" + randomUUID(), "GET", undefined, 404);
  const path = "/inventory/adjustments",
    adj = { productId: p.id, note: "Count correction", quantityDelta: -3 };
  await call(path, "POST", adj, 409);
  await call(path, "POST", { ...adj, quantityDelta: -1 }, 201);
  assert.equal((await call("/inventory?search=" + tag)).items[0].stock, 1);
  const draft = { customerName: tag, items: [{ productId: p.id, quantity: 1 }] };
  await call(
    "/orders",
    "POST",
    {
      ...draft,
      items: [...draft.items, { productId: "ffffffff-ffff-4fff-bfff-ffffffffffff", quantity: 1 }],
    },
    404,
  );
  assert.equal((await call("/products/" + p.id)).stock, 1);
  assert.equal((await call("/orders?search=" + tag)).total, 0);
  await call("/orders", "POST", { ...draft, total: "0.01" }, 422);
  await call("/orders", "POST", { ...draft, items: [...draft.items, ...draft.items] }, 422);
  const requests = await Promise.all(
    [1, 2].map(() =>
      fetch(base + "/orders", {
        method: "POST",
        headers: { authorization: "Bearer " + token, "content-type": "application/json" },
        body: JSON.stringify(draft),
      }),
    ),
  );
  assert.deepEqual(requests.map((r) => r.status).sort(), [201, 409]);
  const order = (await requests.find((r) => r.status === 201).json()).data;
  assert.equal(order.total, "10.50");
  assert.equal(order.createdById, actor);
  assert.equal((await call("/orders?search=" + tag)).total, 1);
  await call("/products/" + p.id, "PATCH", { price: "12.75" });
  assert.equal((await call("/orders/" + order.id)).items[0].unitPrice, "10.50");
  await call("/orders/" + order.id, "PATCH", { status: "PAID" }, 409);
  for (let i = 0; i < 2; i++) await call("/orders/" + order.id, "PATCH", { status: "CANCELLED" });
  assert.equal((await call("/products/" + p.id)).stock, 1);
  assert.equal((await call("/inventory/movements?type=CANCELLATION&productId=" + p.id)).total, 1);
  const before = await call("/dashboard/summary?days=7");
  const sale = await call("/orders", "POST", draft, 201);
  await call("/orders/" + sale.id, "PATCH", { status: "PROCESSING" });
  await call("/orders/" + sale.id, "PATCH", { status: "PAID" });
  const summary = await call("/dashboard/summary?days=7");
  assert.equal(summary.orders, before.orders + 1);
  assert.equal(Number(summary.revenue) - Number(before.revenue), 12.75);
  const sales = await call("/dashboard/sales?days=7");
  assert.equal(sales.items.length, 7);
  assert.equal(
    sales.items.reduce((sum, d) => sum + d.orders, 0),
    summary.orders,
  );
  assert.equal((await call("/dashboard/recent-orders?days=7")).items[0].id, sale.id);
  await call("/dashboard/sales?days=3", "GET", undefined, 422);
  assert.equal((await call("/products/" + p.id, "DELETE")).status, "INACTIVE");
  const unused = await call("/categories", "POST", { name: randomUUID() }, 201);
  await call("/categories/" + unused.id, "DELETE");
  const maxStock = 2147483647;
  const costly = await call(
    "/products",
    "POST",
    { ...payload, sku: randomUUID(), price: "999999999999.99", stock: maxStock },
    201,
  );
  const largeOrder = await call(
    "/orders",
    "POST",
    { customerName: tag, items: [{ productId: costly.id, quantity: maxStock }] },
    201,
  );
  const cents = 99999999999999n * BigInt(maxStock);
  assert.equal(
    largeOrder.total,
    String(cents / 100n) + "." + String(cents % 100n).padStart(2, "0"),
  );
});
