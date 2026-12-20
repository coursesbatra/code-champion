export type Role = "user" | "manager" | "admin";

export type Permission = "profile:read" | "users:read" | "users:update-role" | "users:delete";

/** The user as the API sends it (password and tokenVersion are never sent). */
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Filled by the server from its role → permissions map. */
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

/** What register, login and refresh return. The refresh token is in an httpOnly cookie, not here. */
export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}
