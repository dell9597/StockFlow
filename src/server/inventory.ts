import { z } from "zod";
import { db } from "./db";
import { ApiError } from "./errors";
import { movementQuery, adjustmentBody, windowOf } from "./validation";
export async function movements(q: z.infer<typeof movementQuery>) {
  const term = { contains: q.search, mode: "insensitive" as const };
  const where = {
    productId: q.productId,
    type: q.type,
    OR: [{ product: { sku: term } }, { product: { name: term } }, { note: term }],
  };
  const [items, total] = await db().$transaction(
    [
      db().stockMovement.findMany({
        include: { product: { select: { name: true, sku: true } } },
        where,
        ...windowOf(q),
        orderBy: [{ [q.sort]: q.direction }, { id: "asc" }],
      }),
      db().stockMovement.count({ where }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return { items, total, page: q.page, pageSize: q.pageSize };
}
export function adjust(data: z.infer<typeof adjustmentBody>, actorId: string) {
  return db().$transaction(async (tx) => {
    const [p] = await tx.$queryRaw<
      { stock: number }[]
    >`SELECT stock FROM "Product" WHERE id=${data.productId}::uuid FOR UPDATE`;
    if (!p) throw new ApiError(404, "NOT_FOUND", "Product not found");
    const balance = p.stock + data.quantityDelta;
    if (balance < 0 || balance > 2147483647)
      throw new ApiError(409, "INVALID_BALANCE", "Adjustment exceeds stock limits");
    return tx.stockMovement.create({ data: { ...data, actorId } });
  });
}
