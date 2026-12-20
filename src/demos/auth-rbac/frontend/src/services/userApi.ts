import type { Role, User } from "../types/auth";
import { request } from "./apiClient";

/** User management. The server returns 403 if the role lacks the permission. */
export const userApi = {
  list: () => request<User[]>("/users"),
  updateRole: (id: string, role: Role) => request<User>(`/users/${id}/role`, { method: "PATCH", body: { role } }),
  remove: (id: string) => request<void>(`/users/${id}`, { method: "DELETE" }),
};
