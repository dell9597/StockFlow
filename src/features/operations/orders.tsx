"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { api } from "@/lib/api";
import { affected, useWrite } from "@/lib/api-hooks";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Feedback, Listing, useList } from "./list";
import { baht, type OrderRow } from "./types";
export function Orders() {
  const list = useList<OrderRow>("orders", "orders");
  const [id, set] = useState("");
  const [notice, tell] = useState("");
  const detail = useQuery({
    queryKey: queryKeys.order(id),
    queryFn: ({ signal }) => api<OrderRow>("orders/" + id, { signal }),
    enabled: !!id,
  });
  const write = useWrite(
    (status: OrderRow["status"]) => api("orders/" + id, { method: "PATCH", body: { status } }),
    affected.orders,
    () => tell("อัปเดตสถานะแล้ว"),
  );
  const o = detail.data;
  return (
    <>
      <Feedback notice={notice} />
      <Listing
        list={list}
        title="Orders"
        headers={["Order", "Customer", "Total", "Status"]}
        actions={
          <Button asChild>
            <Link href="/products">Select products for order</Link>
          </Button>
        }
        cells={(r) => [
          <Button
            key="order"
            variant="link"
            onClick={() => {
              write.reset();
              tell("");
              set(r.id);
            }}
          >
            {r.number}
          </Button>,
          r.customerName,
          baht(r.total),
          r.status,
        ]}
      />
      <Dialog
        open={!!id}
        onOpenChange={(v) => {
          if (!v && !write.isPending) set("");
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogTitle>Order details</DialogTitle>
          <DialogDescription>{o?.number ?? "Loading order"}</DialogDescription>
          {detail.isError ? (
            <>
              <Feedback error={detail.error} notice="" />
              <Button onClick={() => void detail.refetch()}>Retry</Button>
            </>
          ) : o ? (
            <>
              <p>
                {o.customerName} · {o.status}
              </p>
              <ul>
                {o.items.map((i) => (
                  <li key={i.id} className="border-b py-2">
                    {i.name} · {i.sku} × {i.quantity} · {baht(i.lineTotal)}
                  </li>
                ))}
              </ul>
              <strong>Total {baht(o.total)}</strong>
              <Feedback error={write.error} notice={notice} />
              <div className="flex flex-wrap gap-2">
                {o.status === "PENDING" && (
                  <Button disabled={write.isPending} onClick={() => write.mutate("PROCESSING")}>
                    Start processing
                  </Button>
                )}
                {o.status === "PROCESSING" && (
                  <Button disabled={write.isPending} onClick={() => write.mutate("PAID")}>
                    Mark paid
                  </Button>
                )}
                {["PENDING", "PROCESSING"].includes(o.status) && (
                  <Button
                    variant="outline"
                    disabled={write.isPending}
                    onClick={() => write.mutate("CANCELLED")}
                  >
                    Cancel order
                  </Button>
                )}
              </div>
            </>
          ) : (
            <p role="status">กำลังโหลด…</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
