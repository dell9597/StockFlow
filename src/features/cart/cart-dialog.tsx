"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { affected, useWrite } from "@/lib/api-hooks";
import { Feedback } from "@/features/operations/list";
import { useIsMutating, useQuery } from "@tanstack/react-query";
import { ShoppingCart, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { queryKeys } from "@/lib/query-keys";
import { productApi } from "@/features/products/api";
import { formatPrice } from "@/features/products/types";
import { useCartStore } from "./cart-context";
import { calculateSubtotal } from "./cart-store";
function CartContents() {
  const lines = useCartStore((s) => s.lines);
  const remove = useCartStore((s) => s.removeProduct);
  const update = useCartStore((s) => s.updateQuantity);
  const clear = useCartStore((s) => s.clearCart);
  const ids = lines.map((l) => l.productId);
  const products = useQuery({
    queryKey: queryKeys.products.byIds(ids),
    queryFn: ({ signal }) => productApi.byIds(ids, signal),
    enabled: ids.length > 0,
  });
  const [notice, tell] = useState("");
  const checkout = useWrite(
    (customerName: string) =>
      api("orders", { method: "POST", body: { customerName, items: lines } }),
    affected.orders,
    () => {
      clear();
      tell("สร้างคำสั่งซื้อแล้ว");
    },
    ["orders", "checkout"],
  );
  if (!lines.length)
    return (
      <>
        <Feedback notice={notice} />
        <p>ยังไม่มีสินค้าในตะกร้า</p>
      </>
    );
  if (products.isPending) return <p role="status">กำลังโหลดราคา…</p>;
  if (products.isError)
    return <Button onClick={() => void products.refetch()}>ลองโหลดราคาอีกครั้ง</Button>;
  const items = new Map(products.data.map((p) => [p.id, p]));
  const total = calculateSubtotal(lines, new Map(products.data.map((p) => [p.id, p.price])));
  return (
    <>
      <fieldset disabled={checkout.isPending}>
        <ul className="divide-y">
          {lines.map(({ productId, quantity }) => {
            const p = items.get(productId);
            return (
              <li
                key={productId}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <p className="font-medium">{p?.name ?? "สินค้าไม่อยู่ในแค็ตตาล็อก"}</p>
                  {p && (p.status !== "Active" || quantity > p.stock) && (
                    <p className="text-destructive">
                      {p.status !== "Active" ? "สินค้าปิดใช้งาน" : "คงเหลือ " + p.stock + " ชิ้น"}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    {p ? formatPrice(p.price) : productId}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Decrease quantity"
                    disabled={quantity === 1}
                    onClick={() => update(productId, quantity - 1)}
                  >
                    <Minus />
                  </Button>
                  <span>{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Increase quantity"
                    onClick={() => update(productId, quantity + 1)}
                  >
                    <Plus />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove product"
                    onClick={() => remove(productId)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex justify-between border-t pt-4 font-semibold">
          <span>Subtotal</span>
          <span>{total === null ? "คำนวณยอดไม่ได้" : formatPrice(total)}</span>
        </div>
        <Button variant="outline" onClick={clear}>
          Clear cart
        </Button>
        <form
          className="mt-4 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            checkout.mutate(String(new FormData(e.currentTarget).get("customerName")).trim());
          }}
        >
          <label>
            Customer name
            <Input required maxLength={200} name="customerName" />
          </label>
          <Feedback error={checkout.error} notice="" />
          <Button
            disabled={
              total === null ||
              lines.some((l) => {
                const p = items.get(l.productId);
                return !p || p.status !== "Active" || l.quantity > p.stock;
              })
            }
          >
            Create order
          </Button>
        </form>
      </fieldset>
    </>
  );
}
export function CartDialog() {
  const [open, setOpen] = useState(false);
  const pending = useIsMutating({ mutationKey: ["orders", "checkout"] });
  const count = useCartStore((s) => s.lines.length);
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (v || !pending || !count) setOpen(v);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" aria-label={`Cart (${count})`}>
          <ShoppingCart />
          <span>{count}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-auto bg-white">
        <DialogTitle>Cart</DialogTitle>
        <DialogDescription>ตะกร้าร่างสำหรับสร้างคำสั่งซื้อ</DialogDescription>
        <CartContents />
      </DialogContent>
    </Dialog>
  );
}
