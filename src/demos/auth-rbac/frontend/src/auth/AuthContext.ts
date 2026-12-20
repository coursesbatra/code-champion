import { createContext } from "react";
import type { LoginInput, Permission, RegisterInput, User } from "../types/auth";

/** loading = checking the refresh cookie after a page load. */
export type AuthStatus = "loading" | "authenticated" | "guest";

export interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  /** RBAC check for the UI: does the signed-in user have this permission? */
  can: (permission: Permission) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
