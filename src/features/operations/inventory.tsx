"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { affected, useWrite } from "@/lib/api-hooks";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTitle, DialogDescription, DialogContent } from "@/components/ui/dialog";
import type { ProductRow } from "@/features/products/api";
import { Feedback, Listing, useList } from "./list";
import type { Movement } from "./types";
function Movements() {
  const list = useList<Movement>("inventory/movements", "inventory");
  return (
    <Listing
      title="Movements"
      list={list}
      headers={["Product", "Type", "Quantity", "Reason", "Date"]}
      cells={(r) => [
        r.product.name + " · " + r.product.sku,
        r.type,
        r.quantityDelta,
        r.note,
        new Date(r.createdAt).toLocaleDateString(),
      ]}
    />
  );
}
function Balances() {
  const list = useList<ProductRow>("inventory", "inventory");
  const [p, set] = useState<ProductRow | null>(null);
  const [notice, tell] = useState("");
  const write = useWrite(
    (data: { quantityDelta: number; note: string }) =>
      api("inventory/adjustments", { method: "POST", body: { productId: p?.id, ...data } }),
    affected.inventory,
    () => {
      set(null);
      tell("บันทึกการปรับสต็อกแล้ว");
    },
  );
  return (
    <>
      <Feedback notice={notice} />
      <Listing
        list={list}
        title="Balances"
        headers={["SKU", "Product", "On hand", "Minimum", "Actions"]}
        cells={(r) => [
          r.sku,
          r.name,
          r.stock,
          r.minStock,
          <Button
            key="adjust"
            variant="outline"
            onClick={() => {
              write.reset();
              tell("");
              set(r);
            }}
          >
            Adjust stock
          </Button>,
        ]}
      />
      <Dialog
        open={!!p}
        onOpenChange={(v) => {
          if (!v && !write.isPending) set(null);
        }}
      >
        {p && (
          <DialogContent>
            <DialogTitle>Adjust stock</DialogTitle>
            <DialogDescription>
              {p.name} · {p.stock} on hand
            </DialogDescription>
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                write.mutate({
                  quantityDelta: Number(data.get("delta")),
                  note: String(data.get("note")),
                });
              }}
            >
              <label>
                Quantity change
                <Input name="delta" type="number" step="1" required />
              </label>
              <label>
                Reason
                <Input name="note" maxLength={1000} required />
              </label>
              <Feedback error={write.error} notice="" />
              <Button disabled={write.isPending}>Save adjustment</Button>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
export function Inventory() {
  const movements = useSearchParams().get("view") === "movements";
  function tab(history: boolean) {
    window.history.pushState(null, "", history ? "/inventory?view=movements" : "/inventory");
  }
  return (
    <>
      <div className="mb-4 flex gap-2">
        <Button variant={movements ? "outline" : "default"} onClick={() => tab(false)}>
          Balances
        </Button>
        <Button variant={movements ? "default" : "outline"} onClick={() => tab(true)}>
          Movements
        </Button>
      </div>
      {movements ? <Movements /> : <Balances />}
    </>
  );
}
