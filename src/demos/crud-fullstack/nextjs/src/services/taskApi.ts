import type { Task, TaskInput } from "@/types/task";

// The API lives in the same Next.js app, so a relative URL is enough: no CORS, no API URL setting.
const API_URL = "/api";

/** Sends one request to our route handlers and returns the JSON response. */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("Cannot reach the server. Is the Next.js app running?");
  }

  if (!response.ok) {
    // Our API always sends errors as { message: "..." }
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed with status ${response.status}.`);
  }

  // 204 No Content (DELETE) has no body
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

/** The browser's only way to change tasks: every call goes to src/app/api/tasks. */
export const taskApi = {
  getAll: () => request<Task[]>("/tasks"),
  create: (input: TaskInput) => request<Task>("/tasks", { method: "POST", body: JSON.stringify(input) }),
  update: (id: number, input: TaskInput) =>
    request<Task>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/tasks/${id}`, { method: "DELETE" }),
};
