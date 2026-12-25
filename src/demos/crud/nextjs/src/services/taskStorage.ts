import type { Task } from "../types/task";

const STORAGE_KEY = "crud-tasks";

/** Read all tasks saved in the browser. This is our "fake backend". */
export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch {
    // Saved data is broken: start fresh instead of crashing the app.
    return [];
  }
}

/** Save all tasks in the browser so they survive a page refresh. */
export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
