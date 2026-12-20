import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import type { Permission } from "../../types/auth";

/** AUTHORIZATION guard (RBAC): only roles with this permission can open the page. */
export function RequirePermission({ permission }: { permission: Permission }) {
  const { can } = useAuth();
  return can(permission) ? <Outlet /> : <Navigate to="/unauthorized" replace />;
}
