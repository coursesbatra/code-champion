import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import { BagPage } from "./pages/BagPage/BagPage";
import { CheckoutPage } from "./pages/CheckoutPage/CheckoutPage";
import { HomePage } from "./pages/HomePage/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage/NotFoundPage";
import { OrderPage } from "./pages/OrderPage/OrderPage";
import { ProductPage } from "./pages/ProductPage/ProductPage";
import { ShopPage } from "./pages/ShopPage/ShopPage";

/** Every page shares the Layout (header + footer) and renders inside its <Outlet />. */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/shop", element: <ShopPage /> }, // all categories (used by search)
      { path: "/shop/:category", element: <ShopPage /> },
      { path: "/product/:slug", element: <ProductPage /> },
      { path: "/bag", element: <BagPage /> },
      { path: "/checkout", element: <CheckoutPage /> },
      { path: "/orders/:id", element: <OrderPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
