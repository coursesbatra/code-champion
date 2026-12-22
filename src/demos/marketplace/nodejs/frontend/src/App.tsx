import { RouterProvider } from "react-router-dom";
import { CartProvider } from "./cart/CartProvider";
import { CatalogProvider } from "./catalog/CatalogProvider";
import { router } from "./router";

/** Catalog first (the cart needs its delivery rules), then the cart, then the pages. */
export default function App() {
  return (
    <CatalogProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </CatalogProvider>
  );
}
