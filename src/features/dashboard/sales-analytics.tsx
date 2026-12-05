"use client";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/states/empty-state";
import { shortDate, money } from "./format";
import type { DashboardData } from "./types";
const compact = new Intl.NumberFormat("en-GB", { notation: "compact" });
export function SalesAnalytics({ data }: { data: DashboardData }) {
  const series = data.sales.map((point) => ({
    ...point,
    label: shortDate(point.date),
    revenue: point.revenueMinor / 100,
  }));
  return (
    <section aria-label="Sales analytics" className="grid min-w-0 gap-4 xl:grid-cols-[1.4fr_1fr]">
      {(["Revenue", "Orders"] as const).map((title) => {
        const revenue = title === "Revenue";
        const axes = (
          <>
            <CartesianGrid stroke="#e4eaf2" vertical={false} strokeDasharray="3 4" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              minTickGap={26}
              tick={{ fontSize: 11, fill: "#596579" }}
            />
            <YAxis
              allowDecimals={false}
              width={43}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#596579" }}
              tickFormatter={(v) => compact.format(v)}
            />
            <Tooltip
              formatter={(v) => (revenue ? money(Number(v) * 100, data.currency) : Number(v))}
            />
          </>
        );
        return (
          <Card key={title} className="min-w-0 gap-4 p-5">
            <div className="flex items-center gap-2">
              <span
                className={"size-2 rounded-full " + (revenue ? "bg-blue-600" : "bg-teal-600")}
              />
              <h2 className="font-semibold">{title} chart</h2>
            </div>
            {!series.length ? (
              <EmptyState title="ไม่มีข้อมูลกราฟ" description="ยังไม่มีข้อมูลในช่วงเวลานี้" />
            ) : (
              <div className="h-52 min-w-0" role="group" aria-label={title + " by day"}>
                <ResponsiveContainer width="100%" height="100%">
                  {revenue ? (
                    <AreaChart data={series} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
                      {axes}
                      <Area
                        type="monotone"
                        name="Revenue"
                        dataKey="revenue"
                        stroke="#2563eb"
                        strokeWidth={2.4}
                        fill="#dce9ff"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  ) : (
                    <BarChart data={series} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
                      {axes}
                      <Bar
                        name="Orders"
                        dataKey="orders"
                        fill="#138477"
                        radius={[3, 3, 0, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        );
      })}
    </section>
  );
}
