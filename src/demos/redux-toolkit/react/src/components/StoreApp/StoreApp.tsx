import { useState } from "react";
import { CartView } from "../CartView/CartView";
import { ProductList } from "../ProductList/ProductList";
import { ProductSearchForm } from "../ProductSearchForm/ProductSearchForm";
import { StoreHeader } from "../StoreHeader/StoreHeader";
import styles from "./StoreApp.module.css";

/** Shows the products or the cart. Only this component needs to know which one, so useState is enough. */
export function StoreApp() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <main className={styles.app}>
      <StoreHeader isCartOpen={isCartOpen} onToggleCart={() => setIsCartOpen((isOpen) => !isOpen)} />
      {isCartOpen ? (
        <CartView />
      ) : (
        <>
          <ProductSearchForm />
          <ProductList />
        </>
      )}
    </main>
  );
}
