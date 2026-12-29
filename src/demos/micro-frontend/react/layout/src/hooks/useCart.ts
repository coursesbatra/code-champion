import { useEffect, useState } from "react";
import { loadCart, saveCart } from "../services/cartStorage";
import type { CartItem, CartProduct } from "../types/cart";

/** The one place that owns the cart. Both remotes work with it through props. */
export function useCart() {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => saveCart(items), [items]);

  function addToCart({ id, name, price, emoji }: CartProduct) {
    setItems((prev) =>
      prev.some((item) => item.id === id)
        ? prev.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item))
        : [...prev, { id, name, price, emoji, quantity: 1 }],
    );
  }

  function changeQuantity(id: string, quantity: number) {
    if (quantity < 1) return;
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)));
  }

  function removeFromCart(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, count, addToCart, changeQuantity, removeFromCart };
}
