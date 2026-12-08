import { randomUUID } from "node:crypto";
import { Prisma, type OrderItem, type Order } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { ApiError } from "./errors";
import { orderBody, orderQuery, orderPatch, windowOf } from "./validation";

const include = { items: { orderBy: { productId: "asc" as const } } };
// 14 price digits × 10 quantity digits, summed across up to 100 lines.
const OrderAmount = Prisma.Decimal.clone({ precision: 32 });
function orderDto(order: Order & { items: OrderItem[] }) {
  const items = order.items.map((i) => ({
    ...i,
    unitPrice: i.unitPrice.toFixed(2),
    lineTotal: new OrderAmount(i.unitPrice).mul(i.quantity).toFixed(2),
  }));
  return {
    ...order,
    items,
    currency: "THB",
    total: items.reduce((sum, i) => sum.plus(i.lineTotal), new OrderAmount(0)).toFixed(2),
  };
}
export async function orders(q: z.infer<typeof orderQuery>) {
  const term = { contains: q.search, mode: "insensitive" as const };
  const where = { status: q.status, OR: [{ number: term }, { customerName: term }] };
  const [rows, total] = await db().$transaction(
    [
      db().order.findMany({
        where,
        include,
        ...windowOf(q),
        orderBy: [{ [q.sort]: q.direction }, { id: "asc" }],
      }),
      db().order.count({ where }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return { items: rows.map(orderDto), total, page: q.page, pageSize: q.pageSize };
}
export async function order(id: string) {
  return orderDto(await db().order.findUniqueOrThrow({ where: { id }, include }));
}
export function createOrder(input: z.infer<typeof orderBody>, createdById: string) {
  return db().$transaction(async (tx) => {
    const row = await tx.order.create({
      data: { number: "SF-" + randomUUID(), customerName: input.customerName, createdById },
    });
    for (const line of [...input.items].sort((a, b) => a.productId.localeCompare(b.productId))) {
      const [p] = await tx.$queryRaw<
        { name: string; sku: string; price: Prisma.Decimal; stock: number; status: string }[]
      >`SELECT name,sku,price,stock,status FROM "Product" WHERE id=${line.productId}::uuid FOR UPDATE`;
      if (!p) throw new ApiError(404, "NOT_FOUND", "Product not found");
      if (p.stock < line.quantity || p.status !== "ACTIVE")
        throw new ApiError(409, "UNAVAILABLE", "Product unavailable for requested quantity");
      await tx.orderItem.create({
        data: { ...line, orderId: row.id, name: p.name, sku: p.sku, unitPrice: p.price },
      });
    }
    return orderDto(await tx.order.findUniqueOrThrow({ where: { id: row.id }, include }));
  });
}
export function changeOrder(id: string, { status }: z.infer<typeof orderPatch>, actor: string) {
  return db().$transaction(async (tx) => {
    const [current] = await tx.$queryRaw<
      { status: Order["status"] }[]
    >`SELECT status FROM "Order" WHERE id=${id}::uuid FOR UPDATE`;
    if (!current) throw new ApiError(404, "NOT_FOUND", "Order not found");
    if (current.status === status)
      return orderDto(await tx.order.findUniqueOrThrow({ where: { id }, include }));
    const valid =
      (current.status === "PENDING" && ["PROCESSING", "CANCELLED"].includes(status)) ||
      (current.status === "PROCESSING" && ["PAID", "CANCELLED"].includes(status));
    if (!valid)
      throw new ApiError(409, "INVALID_TRANSITION", "Order status transition is not allowed");
    return orderDto(
      await tx.order.update({
        where: { id },
        data: { status, ...(status === "CANCELLED" ? { cancelledById: actor } : {}) },
        include,
      }),
    );
  });
}
