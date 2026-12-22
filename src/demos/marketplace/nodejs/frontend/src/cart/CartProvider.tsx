import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useCatalog } from "../catalog/useCatalog";
import type { CartItem } from "../types/cart";
import { CartContext, type CartContextValue } from "./CartContext";
import { loadCart, saveCart } from "./cartStorage";
import { cartTotals } from "./cartTotals";

const isSameLine = (item: CartItem, productId: string, variant: string) =>
  item.productId === productId && item.variant === variant;

/** Holds the cart for the whole app and saves it to localStorage after every change. */
export function CartProvider({ children }: { children: ReactNode }) {
  const { catalog } = useCatalog();
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const clamp = (quantity: number, max: number) => Math.min(Math.max(1, quantity), max);

    return {
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      totals: cartTotals(items, catalog.delivery),
      // Same product in the same variant → raise the quantity instead of adding a second line.
      addItem: (item, quantity = 1) =>
        setItems((prev) => {
          const existing = prev.find((line) => isSameLine(line, item.productId, item.variant));
          if (!existing) return [...prev, { ...item, quantity: clamp(quantity, item.maxQuantity) }];
          return prev.map((line) =>
            line === existing ? { ...line, quantity: clamp(line.quantity + quantity, item.maxQuantity) } : line,
          );
        }),
      setQuantity: (productId, variant, quantity) =>
        setItems((prev) =>
          prev.map((line) =>
            isSameLine(line, productId, variant) ? { ...line, quantity: clamp(quantity, line.maxQuantity) } : line,
          ),
        ),
      removeItem: (productId, variant) =>
        setItems((prev) => prev.filter((line) => !isSameLine(line, productId, variant))),
      clear: () => setItems([]),
    };
  }, [items, catalog.delivery]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
