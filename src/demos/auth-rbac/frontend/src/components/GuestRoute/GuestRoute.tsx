import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { LoadingScreen } from "../LoadingScreen/LoadingScreen";

/**
 * Login and register are for signed-out users only.
 * As soon as the user signs in, this sends them back to the page they first asked for
 * (ProtectedRoute saved it in location.state.from), or to the dashboard.
 */
export function GuestRoute() {
  const { status } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  if (status === "loading") return <LoadingScreen />;
  if (status === "authenticated") return <Navigate to={from} replace />;
  return <Outlet />;
}
