export const periods = [7, 30, 90] as const;
export type Period = (typeof periods)[number];
export function parsePeriod(value: string | null): Period {
  return periods.find((days) => String(days) === value) ?? 30;
}
export interface SalesPoint {
  date: string;
  revenueMinor: number;
  orders: number;
}
export interface OrderSummary {
  number: string;
  customer: string;
  date: string;
  totalMinor: number;
  status: "Paid" | "Processing" | "Pending";
}
export interface DashboardData {
  currency: string;
  startDate: string;
  endDate: string;
  metrics: { products: number; orders: number; revenueMinor: number; lowStock: number };
  sales: SalesPoint[];
  recentOrders: OrderSummary[];
  topProducts: { sku: string; name: string; units: number }[];
  alerts: { sku: string; name: string; available: number; threshold: number }[];
}
export type DashboardSource = (period: Period) => Promise<DashboardData>;
