import type { Task, TaskInput } from "../types/task";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

/** Sends one request to the Express API and returns the JSON response. */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  if (!response.ok) {
    // Our API always sends errors as { message: "..." }
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed with status ${response.status}.`);
  }

  // 204 No Content (DELETE) has no body
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

/** Replaces taskStorage.ts from the React-only lesson: same idea, but talks to the server. */
export const taskApi = {
  getAll: () => request<Task[]>("/tasks"),
  create: (input: TaskInput) => request<Task>("/tasks", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, input: TaskInput) =>
    request<Task>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(input) }),
  remove: (id: string) => request<void>(`/tasks/${id}`, { method: "DELETE" }),
};
