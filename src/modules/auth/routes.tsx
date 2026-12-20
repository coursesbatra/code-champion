import type { RouteObject } from "react-router-dom";
import { AdminPage } from "./pages/AdminPage";
import { ChangePasswordPage } from "./pages/ChangePasswordPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";

/**
 * Routes of the auth module:
 * /login  → email + password
 * /change-password → email + current password + new password, or "message us on WhatsApp" (not for admins)
 * /signup → pick a plan (prices and discount codes from the sheet); the account is pending until paid
 * /admin  → manage users (admins only; checked again by the backend)
 */
export const authRoutes: RouteObject[] = [
  { path: "login", element: <LoginPage /> },
  { path: "signup", element: <SignupPage /> },
  { path: "change-password", element: <ChangePasswordPage /> },
  { path: "admin", element: <AdminPage /> },
];
