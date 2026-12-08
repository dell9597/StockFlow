import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/states/empty-state";
import { money, shortDate } from "./format";
import type { DashboardData } from "./types";
import { baht } from "../operations/types";
const statusColors = {
  Cancelled: "bg-gray-100 text-gray-700",
  Paid: "bg-emerald-50 text-emerald-800",
  Processing: "bg-blue-50 text-blue-800",
  Pending: "bg-amber-50 text-amber-800",
};
export function ActivityPanels({ data }: { data: DashboardData }) {
  return (
    <>
      <Card className="min-w-0 gap-0 overflow-hidden py-0">
        <h2 className="border-b p-5 font-semibold">Recent orders</h2>
        {data.recentOrders.length ? (
          <Table aria-label="Recent orders">
            <TableHeader>
              <TableRow>
                {["Order Number", "Customer", "Date", "Total", "Status"].map((h) => (
                  <TableHead key={h} className="px-5">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recentOrders.map((o) => (
                <TableRow key={o.number}>
                  <TableCell className="px-5 py-3 font-medium">{o.number}</TableCell>
                  <TableCell className="px-5">{o.customer}</TableCell>
                  <TableCell className="px-5">
                    <time dateTime={o.date}>{shortDate(o.date)}</time>
                  </TableCell>
                  <TableCell className="px-5 tabular-nums">
                    {o.total ? baht(o.total) : money(o.totalMinor, data.currency)}
                  </TableCell>
                  <TableCell className="px-5">
                    <Badge className={statusColors[o.status]}>{o.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <EmptyState title="ยังไม่มีคำสั่งซื้อ" description="ไม่พบคำสั่งซื้อในช่วงเวลาที่เลือก" />
        )}
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="gap-3 p-5">
          <h2 className="font-semibold">Top selling products</h2>
          {data.topProducts.length ? (
            <ol className="divide-y">
              {data.topProducts.map((p, i) => (
                <li key={p.sku} className="flex items-center gap-3 py-3 text-sm">
                  <span className="grid size-7 place-items-center rounded-md bg-blue-50 font-medium text-blue-700">
                    {i + 1}
                  </span>
                  <span className="grow">{p.name}</span>
                  <strong>{p.units} units</strong>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title="ยังไม่มีสินค้าขายดี" description="ไม่มีรายการขายที่ชำระเงินในช่วงนี้" />
          )}
        </Card>
        <Card className="gap-3 p-5">
          <h2 className="font-semibold">Low stock alerts</h2>
          {data.alerts.length ? (
            <ul className="divide-y">
              {data.alerts.map((p) => (
                <li key={p.sku} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.sku} · Threshold {p.threshold}
                    </p>
                  </div>
                  <Badge className="bg-amber-50 text-amber-800">{p.available} left</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="สต็อกอยู่ในเกณฑ์" description="ไม่มีสินค้าถึงระดับแจ้งเตือน" />
          )}
        </Card>
      </div>
    </>
  );
}
