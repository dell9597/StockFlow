import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString)
  throw new Error("Set DATABASE_URL to a migrated and seeded development database.");
const client = () => new pg.Client({ connectionString });
async function checked(fn) {
  const c = client();
  await c.connect();
  try {
    await c.query("BEGIN");
    await fn(c);
  } finally {
    await c.query("ROLLBACK");
    await c.end();
  }
}
async function reject(c, sql, values, code) {
  await c.query("SAVEPOINT invalid_write");
  await assert.rejects(c.query(sql, values), (error) =>
    Array.isArray(code) ? code.includes(error.code) : error.code === code,
  );
  await c.query("ROLLBACK TO invalid_write");
}
test("example counts, decimals, sales snapshots and ledger balances reconcile", () =>
  checked(async (c) => {
    for (const [table, min] of [
      ["Category", 5],
      ["Product", 30],
      ["Order", 20],
      ["OrderItem", 40],
    ]) {
      const { rows } = await c.query('SELECT count(*)::int AS n FROM "' + table + '"');
      assert.ok(rows[0].n >= min);
    }
    const missing = await c.query(
      `SELECT p.id FROM "Product" p LEFT JOIN "StockMovement" m ON m."productId"=p.id GROUP BY p.id HAVING p.stock<>COALESCE(sum(m."quantityDelta"),0)`,
    );
    assert.equal(missing.rowCount, 0);
    const mismatched = await c.query(
      `SELECT i.id FROM "OrderItem" i JOIN "Order" o ON o.id=i."orderId" LEFT JOIN "StockMovement" m ON m."orderItemId"=i.id GROUP BY i.id,o.status HAVING count(*) FILTER (WHERE m.type='SALE')<>1 OR sum(m."quantityDelta")<>CASE WHEN o.status='CANCELLED' THEN 0 ELSE -i.quantity END`,
    );
    assert.equal(mismatched.rowCount, 0);
    const totals = await c.query(
      `SELECT sum(quantity*"unitPrice") AS total FROM "OrderItem" GROUP BY "orderId"`,
    );
    assert.ok(totals.rows.every((r) => /^\d+\.\d{2}$/.test(r.total)));
  }));
test("foreign keys, nonnegative amounts, immutable history and transitions", () =>
  checked(async (c) => {
    const {
      rows: [p],
    } = await c.query(
      'SELECT * FROM "Product" WHERE id IN (SELECT "productId" FROM "OrderItem") LIMIT 1',
    );
    const {
      rows: [user],
    } = await c.query('SELECT id FROM "User" LIMIT 1');
    await reject(
      c,
      'UPDATE "Product" SET "categoryId"=$1 WHERE id=$2',
      [randomUUID(), p.id],
      "23503",
    );
    await reject(c, 'DELETE FROM "Product" WHERE id=$1', [p.id], ["23001", "23503"]);
    await reject(c, 'UPDATE "Product" SET price=-1 WHERE id=$1', [p.id], "23514");
    await reject(
      c,
      'INSERT INTO "Product"(sku,name,"categoryId",price,cost) VALUES ($1,$2,$3,1,1)',
      [p.sku, p.name, p.categoryId],
      "23505",
    );
    await reject(c, 'UPDATE "OrderItem" SET quantity=quantity+1', [], "23514");
    await reject(c, 'UPDATE "StockMovement" SET note=$1', ["change"], "23514");
    const {
      rows: [paid],
    } = await c.query(`SELECT id FROM "Order" WHERE status='PAID' LIMIT 1`);
    await reject(
      c,
      `UPDATE "Order" SET status='CANCELLED',"cancelledById"=$1 WHERE id=$2`,
      [user.id, paid.id],
      "23514",
    );
    const {
      rows: [pending],
    } = await c.query(`SELECT id FROM "Order" WHERE status='PENDING' LIMIT 1`);
    await c.query("SAVEPOINT empty_order");
    await c.query('INSERT INTO "Order"(number,"customerName","createdById") VALUES ($1,$2,$3)', [
      randomUUID(),
      "Test",
      user.id,
    ]);
    await assert.rejects(c.query("SET CONSTRAINTS require_items IMMEDIATE"), { code: "23514" });
    await c.query("ROLLBACK TO empty_order");
    const qty = async () =>
      (await c.query('SELECT COALESCE(sum(stock),0)::int AS n FROM "Product"')).rows[0].n;
    const before = await qty();
    const expected = (
      await c.query('SELECT sum(quantity)::int AS n FROM "OrderItem" WHERE "orderId"=$1', [
        pending.id,
      ])
    ).rows[0].n;
    for (let i = 0; i < 2; i++) {
      await c.query(`UPDATE "Order" SET status='CANCELLED',"cancelledById"=$1 WHERE id=$2`, [
        user.id,
        pending.id,
      ]);
      assert.equal(await qty(), before + expected);
    }
    const item = (
      await c.query(
        'SELECT id,name,sku,"unitPrice" FROM "OrderItem" WHERE "productId"=$1 LIMIT 1',
        [p.id],
      )
    ).rows[0];
    await c.query("UPDATE \"Product\" SET name=$1,price=price+1,status='INACTIVE' WHERE id=$2", [
      "Changed",
      p.id,
    ]);
    assert.deepEqual(
      (await c.query('SELECT id,name,sku,"unitPrice" FROM "OrderItem" WHERE id=$1', [item.id]))
        .rows[0],
      item,
    );
  }));

test("two concurrent orders compete for the last unit; losing order rolls back", async () => {
  const admin = client();
  await admin.connect();
  const schema = "sf_test_" + randomUUID().replaceAll("-", "");
  const migration = await readFile(
    new URL("../../prisma/migrations/20261201000000_initial/migration.sql", import.meta.url),
    "utf8",
  );
  try {
    await admin.query("CREATE SCHEMA " + schema);
    await admin.query("SET search_path TO " + schema);
    await admin.query(migration);
    const {
      rows: [staff],
    } = await admin.query(
      `INSERT INTO "User"(name,email) VALUES ('Test','test@example.invalid') RETURNING id`,
    );
    const {
      rows: [cat],
    } = await admin.query(`INSERT INTO "Category"(name) VALUES ('Test') RETURNING id`);
    const {
      rows: [p],
    } = await admin.query(
      `INSERT INTO "Product"(sku,name,"categoryId",price,cost) VALUES ('TEST','Test',$1,2.25,1) RETURNING id`,
      [cat.id],
    );
    await admin.query(
      `INSERT INTO "StockMovement"("actorId","productId",type,"quantityDelta") VALUES ($1,$2,'RECEIPT',1)`,
      [staff.id, p.id],
    );
    async function buy(number) {
      const c = client();
      await c.connect();
      try {
        await c.query("BEGIN");
        await c.query("SET LOCAL search_path TO " + schema);
        const {
          rows: [order],
        } = await c.query(
          'INSERT INTO "Order"(number,"customerName","createdById") VALUES ($1,$2,$3) RETURNING id',
          [number, "Test buyer", staff.id],
        );
        await c.query('INSERT INTO "OrderItem"("orderId","productId",quantity) VALUES ($1,$2,1)', [
          order.id,
          p.id,
        ]);
        await c.query("COMMIT");
        return true;
      } catch (e) {
        await c.query("ROLLBACK");
        if (e.code === "23514" && e.message.includes("Insufficient stock")) return false;
        throw e;
      } finally {
        await c.end();
      }
    }
    const outcomes = await Promise.all([buy("A"), buy("B")]);
    assert.equal(outcomes.filter(Boolean).length, 1);
    assert.equal((await admin.query('SELECT stock FROM "Product"')).rows[0].stock, 0);
    assert.equal((await admin.query('SELECT id FROM "Order"')).rowCount, 1);
    assert.equal(
      (await admin.query(`SELECT id FROM "StockMovement" WHERE type='SALE'`)).rowCount,
      1,
    );
  } finally {
    try {
      await admin.query("ROLLBACK");
      await admin.query("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
    } finally {
      await admin.end();
    }
  }
});
