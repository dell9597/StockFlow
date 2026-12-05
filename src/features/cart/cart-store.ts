import { createStore } from "zustand/vanilla";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import { z } from "zod";
const lineSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.number().int().positive(),
});
export type CartLine = z.infer<typeof lineSchema>;
interface CartState {
  lines: CartLine[];
  addProduct: (id: string, quantity?: number) => void;
  removeProduct: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}
const validQuantity = (value: number) => Number.isSafeInteger(value) && value > 0;
export function calculateSubtotal(
  lines: readonly CartLine[],
  prices: ReadonlyMap<string, number>,
): number | null {
  let total = 0;
  for (const { productId, quantity } of lines) {
    const price = prices.get(productId);
    if (
      price === undefined ||
      !Number.isSafeInteger(price) ||
      price < 0 ||
      !validQuantity(quantity)
    )
      return null;
    total += price * quantity;
    if (!Number.isSafeInteger(total)) return null;
  }
  return total;
}
export function createCartStore(getStorage: () => StateStorage) {
  return createStore<CartState>()(
    persist(
      (set, get) => ({
        lines: [],
        addProduct(rawId, quantity = 1) {
          const id = rawId.trim();
          if (!id || !validQuantity(quantity)) return;
          const { lines } = get();
          const existing = lines.find((l) => l.productId === id);
          if (existing) {
            get().updateQuantity(id, existing.quantity + quantity);
            return;
          }
          set({ lines: [...lines, { productId: id, quantity }] });
        },
        removeProduct(id) {
          const { lines } = get();
          if (lines.some((l) => l.productId === id))
            set({ lines: lines.filter((l) => l.productId !== id) });
        },
        updateQuantity(id, quantity) {
          const { lines } = get();
          if (
            !validQuantity(quantity) ||
            !lines.some((l) => l.productId === id && l.quantity !== quantity)
          )
            return;
          set({ lines: lines.map((l) => (l.productId === id ? { productId: id, quantity } : l)) });
        },
        clearCart() {
          if (get().lines.length) set({ lines: [] });
        },
      }),
      {
        name: "stockflow.demo.cart.v1",
        version: 1,
        skipHydration: true,
        storage: createJSONStorage(getStorage),
        partialize: ({ lines }) => ({ lines }),
        merge: (saved, current) => {
          const parsed = z.object({ lines: z.array(lineSchema) }).safeParse(saved);
          if (
            !parsed.success ||
            new Set(parsed.data.lines.map((l) => l.productId)).size !== parsed.data.lines.length
          )
            return current;
          return { ...current, lines: parsed.data.lines };
        },
      },
    ),
  );
}
