import type { AuthResponse, LoginInput, RegisterInput, User } from "../types/auth";
import { refreshSession, request, setAccessToken } from "./apiClient";

async function startSession(promise: Promise<AuthResponse>): Promise<User> {
  const session = await promise;
  setAccessToken(session.accessToken);
  return session.user;
}

export const authApi = {
  register: (input: RegisterInput) =>
    startSession(request<AuthResponse>("/auth/register", { method: "POST", body: input, retry: false })),

  login: (input: LoginInput) =>
    startSession(request<AuthResponse>("/auth/login", { method: "POST", body: input, retry: false })),

  /** After a page reload: the cookie survived, the in-memory access token didn't. */
  restore: async (): Promise<User> => (await refreshSession()).user,

  logout: async () => {
    try {
      await request<void>("/auth/logout", { method: "POST", retry: false });
    } finally {
      setAccessToken(null);
    }
  },

  /** A protected call: needs a valid access token. */
  me: () => request<User>("/auth/me"),
};
