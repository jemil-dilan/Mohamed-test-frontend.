"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import {
  addLine,
  cartCount,
  cartTotal,
  removeLine,
  setQuantity as setLineQuantity,
  type CartLine,
} from "@/lib/cart-utils";
import type { Product } from "@/lib/types";

const STORAGE_KEY = "comptoir.cart";

interface CartContextValue {
  lines: CartLine[];
  ready: boolean;
  count: number;
  total: number;
  add: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  // Hydratation depuis localStorage (après le premier rendu pour éviter les écarts SSR).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          setLines(
            parsed.filter(
              (line) =>
                typeof line?.productId === "number" &&
                typeof line?.price === "number" &&
                typeof line?.quantity === "number",
            ),
          );
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    }
  }, [lines, ready]);

  const add = useCallback((product: Product, quantity = 1) => {
    setLines((current) =>
      addLine(
        current,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
        },
        quantity,
      ),
    );
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setLines((current) => setLineQuantity(current, productId, quantity));
  }, []);

  const remove = useCallback((productId: number) => {
    setLines((current) => removeLine(current, productId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      ready,
      count: cartCount(lines),
      total: cartTotal(lines),
      add,
      updateQuantity,
      remove,
      clear,
    }),
    [lines, ready, add, updateQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart doit être utilisé à l'intérieur d'un CartProvider");
  }
  return context;
}
