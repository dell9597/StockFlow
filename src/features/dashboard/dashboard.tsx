"use client";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { Badge } from "@/components/ui/badge";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/states/error-state";
import { KpiCards } from "./kpi-cards";
import { SalesAnalytics } from "./sales-analytics";
import { ActivityPanels } from "./activity-panels";
import { loadDemoDashboard } from "./mock-data";
import { periods, parsePeriod, type DashboardSource, type Period } from "./types";
import { shortDate } from "./format";

export function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading dashboard" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-40" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

export function DashboardReport({ period, source }: { period: Period; source: DashboardSource }) {
  const query = useQuery({
    queryKey: queryKeys.dashboard(period),
    queryFn: () => source(period),
    retry: false,
    staleTime: 60_000,
  });
  if (query.isPending) return <DashboardLoading />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;
  const data = query.data;
  return (
    <div className="min-w-0 space-y-4">
      <p className="text-sm text-muted-foreground">
        {shortDate(data.startDate)} – {shortDate(data.endDate)} {data.endDate.slice(0, 4)} ·{" "}
        {data.currency}
      </p>
      <KpiCards data={data} />
      <SalesAnalytics data={data} />
      <ActivityPanels data={data} />
    </div>
  );
}

export function Dashboard() {
  const period = parsePeriod(useSearchParams().get("range"));
  function changePeriod(value: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("range", value);
    window.history.pushState(null, "", url);
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Badge variant="secondary">ข้อมูลตัวอย่าง</Badge>
        <NativeSelect
          aria-label="Sales period"
          value={period}
          onChange={(e) => changePeriod(e.target.value)}
        >
          {periods.map((p) => (
            <NativeSelectOption key={p} value={p}>
              {p} days
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <DashboardReport period={period} source={loadDemoDashboard} />
    </>
  );
}
