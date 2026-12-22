import { createContext } from "react";
import type { CartItem, CartTotals } from "../types/cart";

export interface CartContextValue {
  items: CartItem[];
  count: number; // total pieces, for the bag badge
  totals: CartTotals;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, size: string, quantity: number) => void;
  removeItem: (productId: string, size: string) => void;
  clear: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);
