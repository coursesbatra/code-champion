import type { RouteObject } from "react-router-dom";
import { AdminPage } from "./pages/AdminPage";
import { LoginPage } from "./pages/LoginPage";

/**
 * Routes of the auth module:
 * /login  → email + password (users are added by the admin after they pay)
 * /admin  → manage users (admins only; checked again by the backend)
 */
export const authRoutes: RouteObject[] = [
  { path: "login", element: <LoginPage /> },
  { path: "admin", element: <AdminPage /> },
];
