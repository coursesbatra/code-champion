import { createContext } from "react";
import type { User } from "../data/types";

export type AuthStatus = "checking" | "signedOut" | "signedIn";

export interface AuthValue {
  /** "checking" while the saved session is verified on page load. */
  status: AuthStatus;
  user: User | null;
  /** Why the user was signed out (e.g. "signed in on another device"); shown on the login page. */
  notice: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** The session token, for admin calls. */
  token: () => string | null;
  /** The key that decrypts lessons. Fetched once per page load, only for a valid session. */
  getLessonKey: () => Promise<CryptoKey>;
  /** Call with any API error: if it means the session is over, the user is signed out with its message. */
  handleError: (error: unknown) => void;
}

export const AuthContext = createContext<AuthValue | null>(null);
