import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { categoryQuery, productQuery, productBody, productPatch, windowOf } from "./validation";

export async function categories(q: z.infer<typeof categoryQuery>) {
  const where = { name: { contains: q.search, mode: "insensitive" as const } };
  const [items, total] = await db().$transaction(
    [
      db().category.findMany({
        where,
        ...windowOf(q),
        orderBy: [{ [q.sort]: q.direction }, { id: "asc" }],
      }),
      db().category.count({ where }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return { items, total, page: q.page, pageSize: q.pageSize };
}
export const createCategory = (name: string) => db().category.create({ data: { name } });
export const updateCategory = (id: string, name: string) =>
  db().category.update({ where: { id }, data: { name } });
export const deleteCategory = (id: string) => db().category.delete({ where: { id } });
function productDto<T extends { price: Prisma.Decimal; cost: Prisma.Decimal }>(row: T) {
  return { ...row, price: row.price.toFixed(2), cost: row.cost.toFixed(2) };
}
export async function products(q: z.infer<typeof productQuery>) {
  const threshold = db().product.fields.minStock;
  const stock =
    q.stockStatus === "out"
      ? 0
      : q.stockStatus === "healthy"
        ? { gt: threshold }
        : q.stockStatus === "low"
          ? { gt: 0, lte: threshold }
          : undefined;
  const term = { contains: q.search, mode: "insensitive" as const };
  const where = {
    categoryId: q.categoryId,
    status: q.status,
    stock,
    OR: [{ name: term }, { sku: term }],
  };
  const [rows, total] = await db().$transaction(
    [
      db().product.findMany({
        where,
        ...windowOf(q),
        orderBy: [{ [q.sort]: q.direction }, { id: "asc" }],
      }),
      db().product.count({ where }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return { items: rows.map(productDto), total, page: q.page, pageSize: q.pageSize };
}
export async function product(id: string) {
  return productDto(await db().product.findUniqueOrThrow({ where: { id } }));
}
export function createProduct(input: z.infer<typeof productBody>, actorId: string) {
  const { stock, ...data } = input;
  return db().$transaction(async (tx) => {
    const p = await tx.product.create({ data });
    if (stock)
      await tx.stockMovement.create({
        data: {
          productId: p.id,
          actorId,
          type: "RECEIPT",
          quantityDelta: stock,
          note: "Opening stock",
        },
      });
    return productDto(await tx.product.findUniqueOrThrow({ where: { id: p.id } }));
  });
}
export async function updateProduct(id: string, data: z.infer<typeof productPatch>) {
  return productDto(await db().product.update({ where: { id }, data }));
}
export async function retireProduct(id: string) {
  return updateProduct(id, { status: "INACTIVE" });
}
