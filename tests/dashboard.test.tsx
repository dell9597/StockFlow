// @vitest-environment happy-dom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, test, expect, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DashboardReport } from "@/features/dashboard/dashboard";
import { buildDemoDashboard } from "@/features/dashboard/mock-data";
import { periods, type DashboardData } from "@/features/dashboard/types";
afterEach(cleanup);
test.each(periods)("the %i-day fixture reconciles charts with KPIs", (period) => {
  const data = buildDemoDashboard(period);
  expect(data.sales).toHaveLength(period);
  expect(data.sales.reduce((sum, d) => sum + d.orders, 0)).toBe(data.metrics.orders);
  expect(data.sales.reduce((sum, d) => sum + d.revenueMinor, 0)).toBe(data.metrics.revenueMinor);
  expect(data.alerts.length).toBe(data.metrics.lowStock);
  expect(data.recentOrders).toHaveLength(6);
  expect(data.topProducts.map((p) => p.units)).toEqual(
    data.topProducts.map((p) => p.units).sort((a, b) => b - a),
  );
});
test("pending request, recoverable error, then an empty report", async () => {
  const empty: DashboardData = {
    ...buildDemoDashboard(7),
    metrics: { products: 0, orders: 0, revenueMinor: 0, lowStock: 0 },
    sales: [],
    recentOrders: [],
    topProducts: [],
    alerts: [],
  };
  const source = vi
    .fn()
    .mockRejectedValueOnce(new Error("Unavailable"))
    .mockResolvedValueOnce(empty);
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <DashboardReport period={7} source={source} />
    </QueryClientProvider>,
  );
  expect(screen.getByRole("status", { name: "Loading dashboard" })).toBeTruthy();
  expect(await screen.findByRole("alert")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "ลองอีกครั้ง" }));
  expect(await screen.findByText("ยังไม่มีคำสั่งซื้อ")).toBeTruthy();
  expect(screen.getAllByText("ไม่มีข้อมูลกราฟ")).toHaveLength(2);
  expect(screen.getByText("ยังไม่มีสินค้าขายดี")).toBeTruthy();
  expect(screen.getByText("สต็อกอยู่ในเกณฑ์")).toBeTruthy();
  expect(source).toHaveBeenCalledTimes(2);
});
