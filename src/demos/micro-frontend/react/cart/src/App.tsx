import { useState } from "react";
import Cart from "./components/Cart/Cart";
import type { CartItem } from "./types/cart";
import styles from "./App.module.css";

const sampleItems: CartItem[] = [
  { id: "p1", name: "Wireless Headphones", price: 2499, emoji: "🎧", quantity: 1 },
  { id: "p5", name: "Coffee Mug", price: 349, emoji: "☕", quantity: 2 },
];

/** Only for working on this app alone (http://localhost:3002). The layout never loads this file. */
export function App() {
  const [items, setItems] = useState(sampleItems);

  return (
    <main className={styles.page}>
      <p>Cart app running alone, with sample items.</p>
      <Cart
        items={items}
        onChangeQuantity={(id, quantity) =>
          setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)))
        }
        onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
      />
    </main>
  );
}
