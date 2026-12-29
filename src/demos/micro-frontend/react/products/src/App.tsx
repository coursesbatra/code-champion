import { useState } from "react";
import ProductList from "./components/ProductList/ProductList";
import styles from "./App.module.css";

/** Only for working on this app alone (http://localhost:3001). The layout never loads this file. */
export function App() {
  const [lastAdded, setLastAdded] = useState("nothing yet");

  return (
    <main className={styles.page}>
      <p>Products app running alone. Last added: {lastAdded}</p>
      <ProductList onAddToCart={(product) => setLastAdded(product.name)} />
    </main>
  );
}
