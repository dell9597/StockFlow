import { api } from "@/lib/api";
import type { DashboardData, DashboardSource } from "./types";
import type { OrderRow } from "@/features/operations/types";
const labels = {
  PAID: "Paid",
  PENDING: "Pending",
  CANCELLED: "Cancelled",
  PROCESSING: "Processing",
} as const;
export const loadDashboard: DashboardSource = async (days, signal) => {
  const bangkok = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Bangkok" });
  const endDate = bangkok.format(new Date());
  const suffix = "?days=" + days + "&endDate=" + endDate;
  const [s, sales, recent] = await Promise.all([
    api<{
      products: number;
      orders: number;
      revenue: string;
      lowStock: number;
      topProducts: DashboardData["topProducts"];
      alerts: DashboardData["alerts"];
    }>("dashboard/summary" + suffix, { signal }),
    api<{ items: { date: string; orders: number; revenue: string }[] }>(
      "dashboard/sales" + suffix,
      { signal },
    ),
    api<{ items: Pick<OrderRow, "number" | "customerName" | "createdAt" | "total" | "status">[] }>(
      "dashboard/recent-orders" + suffix,
      { signal },
    ),
  ]);
  return {
    startDate: sales.items[0].date,
    endDate,
    currency: "THB",
    metrics: {
      products: s.products,
      orders: s.orders,
      revenueMinor: Number(s.revenue) * 100,
      revenue: s.revenue,
      lowStock: s.lowStock,
    },
    sales: sales.items.map((d) => ({ ...d, revenueMinor: Number(d.revenue) * 100 })),
    recentOrders: recent.items.map((o) => ({
      number: o.number,
      customer: o.customerName,
      date: bangkok.format(new Date(o.createdAt)),
      total: o.total,
      totalMinor: Number(o.total) * 100,
      status: labels[o.status],
    })),
    topProducts: s.topProducts,
    alerts: s.alerts,
  };
};
