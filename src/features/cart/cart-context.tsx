"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createCartStore } from "./cart-store";
type CartStore = ReturnType<typeof createCartStore>;
const Context = createContext<CartStore | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createCartStore(() => window.sessionStorage));
  useEffect(() => {
    void store.persist?.rehydrate();
  }, [store]);
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useCartStore<T>(selector: (state: ReturnType<CartStore["getState"]>) => T) {
  const store = useContext(Context);
  if (!store) throw new Error("CartProvider is required");
  return useStore(store, selector);
}
