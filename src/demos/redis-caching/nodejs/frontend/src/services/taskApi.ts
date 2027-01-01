import type { CacheStatus, ReadInfo, Task, TaskInput } from "../types/task";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

/** Sends one request to the Express API. Throws an Error with a friendly message if it fails. */
async function send(path: string, options: RequestInit = {}): Promise<Response> {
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
  return response;
}

/** The only file that knows the API URLs. */
export const taskApi = {
  /** Also returns the X-Cache header and the time the request took. */
  async getAll(): Promise<{ tasks: Task[]; readInfo: ReadInfo }> {
    const start = performance.now();
    // no-store: skip the browser's own cache, so we only see what Redis does
    const response = await send("/tasks", { cache: "no-store" });
    const tasks = (await response.json()) as Task[];
    const ms = Math.round(performance.now() - start);
    const cache = (response.headers.get("X-Cache") ?? "BYPASS") as CacheStatus;
    return { tasks, readInfo: { cache, ms } };
  },

  async create(input: TaskInput): Promise<Task> {
    const response = await send("/tasks", { method: "POST", body: JSON.stringify(input) });
    return response.json();
  },

  async update(id: string, input: TaskInput): Promise<Task> {
    const response = await send(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(input) });
    return response.json();
  },

  async remove(id: string): Promise<void> {
    await send(`/tasks/${id}`, { method: "DELETE" });
  },
};
