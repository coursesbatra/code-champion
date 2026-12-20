import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { setSessionListener } from "../services/apiClient";
import { authApi } from "../services/authApi";
import type { LoginInput, Permission, RegisterInput, User } from "../types/auth";
import { AuthContext, type AuthContextValue, type AuthStatus } from "./AuthContext";

/** Holds the signed-in user for the whole app and restores the session after a reload. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const applyUser = useCallback((next: User | null) => {
    setUser(next);
    setStatus(next ? "authenticated" : "guest");
  }, []);

  useEffect(() => {
    setSessionListener(applyUser);
    authApi
      .restore()
      .then(applyUser)
      .catch(() => applyUser(null)); // no valid refresh cookie: show the login page
    return () => setSessionListener(null);
  }, [applyUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      login: async (input: LoginInput) => applyUser(await authApi.login(input)),
      register: async (input: RegisterInput) => applyUser(await authApi.register(input)),
      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          applyUser(null);
        }
      },
      can: (permission: Permission) => user?.permissions.includes(permission) ?? false,
    }),
    [user, status, applyUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
