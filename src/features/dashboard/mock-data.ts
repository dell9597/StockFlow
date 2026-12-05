import type { DashboardData, DashboardSource, OrderSummary, Period } from "./types";

// Fixed UTC dates keep shared demo links reproducible. Monetary values are satang.
const dayMs = 86400000;
const lastDay = Date.UTC(2026, 10, 30);
const products = [
  ["Desk organizer", 89000, 18, 5],
  ["Canvas tote", 49000, 4, 8],
  ["Ceramic mug", 35000, 34, 10],
  ["Weekly planner", 29000, 6, 10],
  ["Laptop stand", 149000, 15, 5],
  ["Cable pouch", 45000, 2, 5],
  ["Task lamp", 189000, 22, 6],
  ["Monitor shelf", 129000, 13, 4],
  ["Steel bottle", 65000, 26, 6],
  ["Desk mat", 79000, 19, 5],
  ["Notebook set", 39000, 28, 8],
  ["Pen tray", 32000, 14, 4],
] as const;
const catalog = products.map(([name, price, available, threshold], index) => ({
  sku: "SF-" + (1001 + index),
  name,
  price,
  available,
  threshold,
}));
const customers = [
  "Siam Studio",
  "North Office",
  "Atelier Nine",
  "Kanda Supply",
  "Paper House",
  "River Design",
  "Mali Works",
];
const statuses: OrderSummary["status"][] = ["Paid", "Paid", "Paid", "Processing", "Pending"];
const demoDays = Array.from({ length: 90 }, (_, day) => {
  const date = new Date(lastDay - (89 - day) * dayMs).toISOString().slice(0, 10);
  const orders = Array.from({ length: (day * 11 + Math.floor(day / 6) * 3) % 9 }, (_, index) => {
    const product = catalog[(day * 3 + index * 5) % catalog.length];
    const units = 1 + ((day + index) % 4);
    return {
      number: "SF-" + (20100 + day * 10 + index),
      customer: customers[(day + index) % customers.length],
      date,
      totalMinor: product.price * units,
      status: statuses[(day + index) % statuses.length],
      product,
      units,
    };
  });
  return { date, orders };
});
export function buildDemoDashboard(period: Period): DashboardData {
  const days = demoDays.slice(-period);
  const orders = days.flatMap((day) => day.orders);
  const sales = days.map(({ date, orders }) => ({
    date,
    orders: orders.length,
    revenueMinor: orders.reduce(
      (sum, order) => sum + (order.status === "Paid" ? order.totalMinor : 0),
      0,
    ),
  }));
  const units = new Map<string, number>();
  for (const order of orders) {
    if (order.status === "Paid")
      units.set(order.product.sku, (units.get(order.product.sku) ?? 0) + order.units);
  }
  const topProducts = catalog
    .map(({ sku, name }) => ({ sku, name, units: units.get(sku) ?? 0 }))
    .filter((p) => p.units > 0)
    .sort((a, b) => b.units - a.units || a.sku.localeCompare(b.sku))
    .slice(0, 5);
  const alerts = catalog
    .filter((p) => p.available <= p.threshold)
    .sort((a, b) => a.available - b.available)
    .map(({ sku, name, available, threshold }) => ({ sku, name, available, threshold }));
  return {
    currency: "THB",
    startDate: days[0].date,
    endDate: days[days.length - 1].date,
    metrics: {
      products: catalog.length,
      orders: orders.length,
      revenueMinor: sales.reduce((sum, d) => sum + d.revenueMinor, 0),
      lowStock: alerts.length,
    },
    sales,
    topProducts,
    alerts,
    recentOrders: orders
      .slice(-6)
      .reverse()
      .map(({ number, customer, date, totalMinor, status }) => ({
        number,
        customer,
        date,
        totalMinor,
        status,
      })),
  };
}
export const loadDemoDashboard: DashboardSource = async (period) => buildDemoDashboard(period);
