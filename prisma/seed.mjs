import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { catalog } from "./examples/catalog.mjs";

if (!process.env.DATABASE_URL || process.env.NODE_ENV === "production") {
  throw new Error("Use DATABASE_URL for a dedicated development database to seed examples.");
}
const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const buyers = [
  "Northlight Studio",
  "Riverbend Supply",
  "Fern Office",
  "Orchid Paperworks",
  "Eastgate Design",
  "Harbour Workshop",
];
const numberFor = (i) => "DEMO-202611-" + String(i + 1).padStart(4, "0");
const orderCount = 24;
const opening = new Date("2026-10-25T04:00:00Z");

async function seed(tx) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(6120601)`;
  const existing = await tx.order.count({
    where: { number: { in: Array.from({ length: orderCount }, (_, i) => numberFor(i)) } },
  });
  if (existing === orderCount) return "Examples already present; skipped.";
  if (
    (await tx.user.count()) ||
    (await tx.category.count()) ||
    (await tx.product.count()) ||
    (await tx.order.count())
  ) {
    throw new Error(
      "Examples require an empty application database. No existing rows were changed.",
    );
  }
  const staff = await tx.user.create({
    data: {
      email: "operations@example.invalid",
      name: "Demo Operations",
      createdAt: opening,
      updatedAt: opening,
    },
  });
  const products = [];
  for (const group of catalog) {
    const category = await tx.category.create({
      data: { name: group.name, createdAt: opening, updatedAt: opening },
    });
    for (const [sku, name, price, cost] of group.items) {
      const product = await tx.product.create({
        data: {
          sku,
          name,
          categoryId: category.id,
          price,
          cost,
          minStock: 8,
          createdAt: opening,
          updatedAt: opening,
        },
      });
      await tx.stockMovement.create({
        data: {
          productId: product.id,
          actorId: staff.id,
          type: "RECEIPT",
          quantityDelta: products.length % 7 === 0 ? 12 : 40 + (products.length % 20),
          note: "Opening delivery",
          createdAt: opening,
          updatedAt: opening,
        },
      });
      products.push(product);
    }
  }
  for (let i = 0; i < orderCount; i++) {
    const createdAt = new Date(Date.UTC(2026, 10, i + 1, 3));
    const updatedAt = new Date(createdAt.getTime() + 3600000);
    const order = await tx.order.create({
      data: {
        number: numberFor(i),
        customerName: buyers[i % buyers.length],
        createdById: staff.id,
        createdAt,
        updatedAt: createdAt,
      },
    });
    const lines = [products[i], products[(i + 9) % products.length]].sort((a, b) =>
      a.id.localeCompare(b.id),
    );
    for (const product of lines) {
      await tx.orderItem.create({
        data: {
          orderId: order.id,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unitPrice: product.price,
          quantity: 1 + (i % 3),
          createdAt,
          updatedAt: createdAt,
        },
      });
    }
    if (i % 8 === 0)
      await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED", cancelledById: staff.id, updatedAt },
      });
    else if (i % 6 !== 0) {
      await tx.order.update({ where: { id: order.id }, data: { status: "PROCESSING", updatedAt } });
      if (i % 4 !== 0)
        await tx.order.update({
          where: { id: order.id },
          data: { status: "PAID", updatedAt: new Date(updatedAt.getTime() + 3600000) },
        });
    }
  }
  return "Seeded 5 categories, 30 products, 24 orders and 48 items.";
}

try {
  console.log(await db.$transaction(seed, { timeout: 60000 }));
} finally {
  await db.$disconnect();
}
