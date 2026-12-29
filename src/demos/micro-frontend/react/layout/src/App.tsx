import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header/Header";
import { RemoteBoundary } from "./components/RemoteBoundary/RemoteBoundary";
import { useCart } from "./hooks/useCart";
import styles from "./App.module.css";

// These look like normal imports, but the code is downloaded from the other two apps at runtime.
const ProductList = lazy(() => import("products/ProductList"));
const Cart = lazy(() => import("cart/Cart"));

export function App() {
  const { items, count, addToCart, changeQuantity, removeFromCart } = useCart();

  return (
    <BrowserRouter>
      <Header cartCount={count} />
      <main className={styles.main}>
        <Routes>
          {/* The keys keep the two boundaries separate, so an error on one page never shows on the other. */}
          <Route
            path="/"
            element={
              <RemoteBoundary key="products" name="Products">
                <ProductList onAddToCart={addToCart} />
              </RemoteBoundary>
            }
          />
          <Route
            path="/cart"
            element={
              <RemoteBoundary key="cart" name="Cart">
                <Cart items={items} onChangeQuantity={changeQuantity} onRemove={removeFromCart} />
              </RemoteBoundary>
            }
          />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
