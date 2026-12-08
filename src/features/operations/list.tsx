"use client";
import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api, params, type Page } from "@/lib/api";
import { useDebounced } from "@/lib/use-debounced";
import { queryKeys } from "@/lib/query-keys";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
export function useList<T>(path: string, family: string) {
  const sp = useSearchParams();
  const search = sp.get("q") ?? "";
  const page = Math.max(1, Math.min(1000000, parseInt(sp.get("page") ?? "1", 10) || 1));
  const query = params({ search: useDebounced(search.trim()), page, pageSize: 15 });
  const result = useQuery({
    queryKey: queryKeys.collection(family, path, query),
    queryFn: ({ signal }) => api<Page<T>>(path + "?" + query, { signal }),
  });
  function navigate(q: string, p: number) {
    const url = new URL(location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    if (p > 1) url.searchParams.set("page", String(p));
    else url.searchParams.delete("page");
    window.history.replaceState(null, "", url);
  }
  return { result, search, page, navigate };
}
export function Listing<T extends { id: string }>({
  list,
  title,
  headers,
  cells,
  actions,
}: {
  list: ReturnType<typeof useList<T>>;
  title: string;
  headers: string[];
  cells: (item: T) => ReactNode[];
  actions?: ReactNode;
}) {
  const { result, search, page, navigate } = list;
  return (
    <Card className="min-w-0 gap-0 overflow-hidden py-0">
      <div className="flex flex-wrap gap-3 border-b p-4">
        <Input
          className="max-w-sm"
          aria-label={"Search " + title}
          placeholder={"Search " + title.toLowerCase()}
          value={search}
          onChange={(e) => navigate(e.target.value, 1)}
        />
        {actions}
      </div>
      {result.isPending ? (
        <p role="status" className="p-5">
          กำลังโหลด…
        </p>
      ) : result.isError ? (
        <ErrorState message={result.error.message} onRetry={() => void result.refetch()} />
      ) : (
        <>
          {result.data.items.length ? (
            <Table aria-label={title}>
              <TableHeader>
                <TableRow>
                  {headers.map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.data.items.map((item) => (
                  <TableRow key={item.id}>
                    {cells(item).map((v, i) => (
                      <TableCell key={headers[i]}>{v}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState title="ไม่พบรายการ" description="ลองปรับคำค้นหาหรือเพิ่มข้อมูล" />
          )}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-sm">
            <span>
              {result.data.total} records · Page {page}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => navigate(search, page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page * 15 >= result.data.total}
                onClick={() => navigate(search, page + 1)}
              >
                Next
              </Button>
            </div>
          </footer>
        </>
      )}
    </Card>
  );
}
export function Feedback({ error, notice }: { error?: Error | null; notice: string }) {
  return error ? (
    <p role="alert" className="my-3 text-destructive">
      {error.message}
    </p>
  ) : notice ? (
    <p role="status" className="my-3 text-emerald-800">
      {notice}
    </p>
  ) : null;
}
