import { describe, expect, test, vi } from "vitest";
import { calculateSubtotal, createCartStore } from "@/features/cart/cart-store";
function setup() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
  return { store: createCartStore(() => storage), storage };
}
describe("draft shopping cart", () => {
  test("merges repeated products, updates one line and removes or clears lines", () => {
    const { store } = setup();
    const cart = store.getState();
    cart.addProduct("a", 2);
    cart.addProduct("a");
    cart.addProduct("b");
    const second = store.getState().lines[1];
    cart.updateQuantity("a", 4);
    expect(store.getState().lines).toEqual([
      { productId: "a", quantity: 4 },
      { productId: "b", quantity: 1 },
    ]);
    expect(store.getState().lines[1]).toBe(second);
    cart.removeProduct("a");
    expect(store.getState().lines).toEqual([second]);
    cart.clearCart();
    expect(store.getState().lines).toEqual([]);
  });
  test("invalid quantities and unchanged actions do not notify subscribers", () => {
    const { store } = setup();
    const cart = store.getState();
    cart.addProduct("a");
    const listener = vi.fn();
    store.subscribe(listener);
    for (const n of [0, -1, 1.5, NaN, Infinity]) {
      cart.addProduct("a", n);
      cart.updateQuantity("a", n);
    }
    cart.addProduct("");
    cart.updateQuantity("a", 1);
    cart.removeProduct("missing");
    cart.addProduct("a", Number.MAX_SAFE_INTEGER);
    expect(listener).not.toHaveBeenCalled();
  });
  test("subtotal uses current prices in satang, including free and unavailable products", () => {
    const lines = [
      { productId: "a", quantity: 3 },
      { productId: "b", quantity: 2 },
    ];
    const prices = new Map([
      ["a", 1050],
      ["b", 0],
    ]);
    expect(calculateSubtotal(lines, prices)).toBe(3150);
    prices.set("a", 1350);
    expect(calculateSubtotal(lines, prices)).toBe(4050);
    prices.delete("b");
    expect(calculateSubtotal(lines, prices)).toBeNull();
    expect(calculateSubtotal([], prices)).toBe(0);
  });
  test("only the versioned draft is persisted; separate instances hydrate on demand", async () => {
    const { store, storage } = setup();
    store.getState().addProduct("a", 2);
    const saved = storage.getItem("stockflow.demo.cart.v1")!;
    expect(JSON.parse(saved)).toEqual({
      version: 1,
      state: { lines: [{ productId: "a", quantity: 2 }] },
    });
    const restored = createCartStore(() => storage);
    expect(restored.getState().lines).toEqual([]);
    await restored.persist.rehydrate();
    expect(restored.getState().lines).toEqual(store.getState().lines);
    restored.getState().clearCart();
    await store.persist.rehydrate();
    expect(store.getState().lines).toEqual([]);
  });
  test("rejects malformed or duplicate persisted lines", async () => {
    const { store, storage } = setup();
    for (const lines of [
      [{ productId: "x", quantity: -2 }],
      [
        { productId: "x", quantity: 1 },
        { productId: "x", quantity: 2 },
      ],
    ]) {
      storage.setItem("stockflow.demo.cart.v1", JSON.stringify({ version: 1, state: { lines } }));
      await store.persist.rehydrate();
      expect(store.getState().lines).toEqual([]);
    }
  });
});
