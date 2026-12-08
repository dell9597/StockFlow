import { Boxes, ShoppingBag, Wallet, TriangleAlert } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DashboardData } from "./types";
import { money, numberFormat, shortDate } from "./format";
import { baht } from "../operations/types";
export function KpiCards({ data }: { data: DashboardData }) {
  const { metrics } = data;
  const snapshot = "Stock at " + shortDate(data.endDate);
  const cards = [
    {
      label: "Total Products",
      value: numberFormat.format(metrics.products),
      icon: Boxes,
      note: snapshot,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total Orders",
      value: numberFormat.format(metrics.orders),
      icon: ShoppingBag,
      note: "Orders in period",
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Total Revenue",
      value: metrics.revenue ? baht(metrics.revenue) : money(metrics.revenueMinor, data.currency),
      icon: Wallet,
      note: "Paid orders in period",
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: "Low Stock Products",
      value: numberFormat.format(metrics.lowStock),
      icon: TriangleAlert,
      note: snapshot,
      color: "bg-amber-50 text-amber-700",
    },
  ];
  return (
    <section
      aria-label="Key performance indicators"
      className="grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {cards.map(({ label, value, icon: Icon, note, color }) => (
        <Card key={label} className="gap-0 px-4 py-4 sm:p-5">
          <span className={"mb-4 grid size-9 place-items-center rounded-lg " + color}>
            <Icon size={19} aria-hidden />
          </span>
          <h2 className="text-sm font-medium text-muted-foreground">{label}</h2>
          <p className="mt-1 text-[clamp(1.35rem,2.5vw,2rem)] font-semibold tracking-tight tabular-nums">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{note}</p>
        </Card>
      ))}
    </section>
  );
}
