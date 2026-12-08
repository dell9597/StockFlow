import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { dashboardQuery } from "./validation";

type RangeInput = z.infer<typeof dashboardQuery>;
function range(q: RangeInput) {
  const endDate =
    q.endDate ?? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Bangkok" }).format(new Date());
  const day = 86400000;
  const until = new Date(Date.parse(endDate + "T00:00:00+07:00") + day);
  const from = new Date(until.getTime() - Number(q.days) * day);
  return { from, until, endDate };
}
const totals = Prisma.sql`SELECT o.id,o."createdAt",o.status,sum(i.quantity*i."unitPrice") AS total FROM "Order" o JOIN "OrderItem" i ON i."orderId"=o.id`;
export async function sales(q: RangeInput) {
  const { from, until, endDate } = range(q);
  const rows = await db().$queryRaw<{ date: string; orders: number; revenue: Prisma.Decimal }[]>`
 WITH order_totals AS (${totals} WHERE o."createdAt">=${from} AND o."createdAt"<${until} GROUP BY o.id),
 daily AS (SELECT ("createdAt" AT TIME ZONE 'Asia/Bangkok')::date AS day,count(*)::int AS orders,sum(total) FILTER (WHERE status='PAID') AS revenue FROM order_totals GROUP BY 1)
 SELECT to_char(d.day,'YYYY-MM-DD') AS date,coalesce(orders,0) AS orders,coalesce(revenue,0::numeric) AS revenue
 FROM generate_series(${endDate}::date-(${Number(q.days)}::int-1),${endDate}::date,'1 day'::interval) d(day)
 LEFT JOIN daily ON daily.day=d.day::date ORDER BY d.day`;
  return { currency: "THB", items: rows.map((r) => ({ ...r, revenue: r.revenue.toFixed(2) })) };
}
export async function summary(q: RangeInput) {
  const { from, until, endDate } = range(q);
  const [row] = await db().$queryRaw<
    {
      orders: number;
      revenue: Prisma.Decimal;
      products: number;
      lowStock: number;
      alerts: { sku: string; name: string; available: number; threshold: number }[];
      topProducts: { sku: string; name: string; units: number }[];
    }[]
  >`
 WITH order_totals AS (${totals} WHERE o."createdAt">=${from} AND o."createdAt"<${until} GROUP BY o.id),
 balances AS (SELECT p.id,p.name,p.sku,p."minStock",coalesce(sum(m."quantityDelta"),0) AS stock FROM "Product" p
 LEFT JOIN "StockMovement" m ON m."productId"=p.id AND m."createdAt"<${until} WHERE p."createdAt"<${until} GROUP BY p.id)
 SELECT count(*)::int AS orders,coalesce(sum(total) FILTER (WHERE status='PAID'),0::numeric) AS revenue,
 (SELECT count(*)::int FROM balances) AS products,(SELECT count(*)::int FROM balances WHERE stock<="minStock") AS "lowStock",
 COALESCE((SELECT json_agg(a) FROM (SELECT sku,name,stock AS available,"minStock" AS threshold FROM balances WHERE stock<="minStock" ORDER BY stock,sku LIMIT 10) a),'[]') AS alerts,
 COALESCE((SELECT json_agg(t) FROM (SELECT p.sku,p.name,sum(i.quantity) AS units FROM order_totals o JOIN "OrderItem" i ON i."orderId"=o.id JOIN "Product" p ON p.id=i."productId" WHERE o.status='PAID' GROUP BY p.id ORDER BY units DESC,p.sku LIMIT 5) t),'[]') AS "topProducts" FROM order_totals`;
  return {
    ...row,
    revenue: row.revenue.toFixed(2),
    currency: "THB",
    endDate,
    days: Number(q.days),
  };
}
export async function recentOrders(q: RangeInput) {
  const { from, until } = range(q);
  const rows = await db().$queryRaw<
    {
      id: string;
      number: string;
      customerName: string;
      createdAt: Date;
      status: string;
      total: Prisma.Decimal;
    }[]
  >`
 WITH recent AS (SELECT id,number,"customerName","createdAt",status FROM "Order" WHERE "createdAt">=${from} AND "createdAt"<${until} ORDER BY "createdAt" DESC,id LIMIT 6)
 SELECT r.*,sum(i.quantity*i."unitPrice") AS total FROM recent r JOIN "OrderItem" i ON i."orderId"=r.id GROUP BY r.id,r.number,r."customerName",r."createdAt",r.status ORDER BY r."createdAt" DESC,r.id`;
  return { currency: "THB", items: rows.map((r) => ({ ...r, total: r.total.toFixed(2) })) };
}
