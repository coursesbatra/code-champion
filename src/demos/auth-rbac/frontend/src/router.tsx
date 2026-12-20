import { Navigate, createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./components/AppLayout/AppLayout";
import { GuestRoute } from "./components/GuestRoute/GuestRoute";
import { ProtectedRoute } from "./components/ProtectedRoute/ProtectedRoute";
import { RequirePermission } from "./components/RequirePermission/RequirePermission";
import { PERMISSIONS } from "./config/roles";
import { DashboardPage } from "./pages/DashboardPage/DashboardPage";
import { LoginPage } from "./pages/LoginPage/LoginPage";
import { RegisterPage } from "./pages/RegisterPage/RegisterPage";
import { UnauthorizedPage } from "./pages/UnauthorizedPage/UnauthorizedPage";
import { UsersPage } from "./pages/UsersPage/UsersPage";

/**
 * Route guards are layout routes: they render <Outlet /> when allowed, or redirect.
 *   GuestRoute        → only for signed-out users (login, register)
 *   ProtectedRoute    → only for signed-in users (authentication)
 *   RequirePermission → only for roles with a permission (authorization / RBAC)
 */
export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/dashboard", element: <DashboardPage /> },
          {
            element: <RequirePermission permission={PERMISSIONS.USERS_READ} />,
            children: [{ path: "/users", element: <UsersPage /> }],
          },
          { path: "/unauthorized", element: <UnauthorizedPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/dashboard" replace /> },
]);
