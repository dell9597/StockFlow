"use client";
import { useQuery } from "@tanstack/react-query";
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
import { demoRepository } from "@/features/products/mock-repository";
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
    queryFn: () => demoRepository.byIds(ids),
    enabled: ids.length > 0,
  });
  if (!lines.length) return <p>ยังไม่มีสินค้าในตะกร้า</p>;
  if (products.isPending) return <p role="status">กำลังโหลดราคา…</p>;
  if (products.isError)
    return <Button onClick={() => void products.refetch()}>ลองโหลดราคาอีกครั้ง</Button>;
  const items = new Map(products.data.map((p) => [p.id, p]));
  const total = calculateSubtotal(lines, new Map(products.data.map((p) => [p.id, p.price])));
  return (
    <>
      <ul className="divide-y">
        {lines.map(({ productId, quantity }) => {
          const p = items.get(productId);
          return (
            <li key={productId} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-medium">{p?.name ?? "สินค้าไม่อยู่ในแค็ตตาล็อก"}</p>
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
    </>
  );
}
export function CartDialog() {
  const count = useCartStore((s) => s.lines.length);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" aria-label={`Cart (${count})`}>
          <ShoppingCart />
          <span>{count}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-auto bg-white">
        <DialogTitle>Cart</DialogTitle>
        <DialogDescription>ตะกร้าสินค้าตัวอย่างในแท็บนี้</DialogDescription>
        <CartContents />
      </DialogContent>
    </Dialog>
  );
}
