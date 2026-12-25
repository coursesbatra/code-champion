import type { Task } from "@/types/task";
import { loadTasks, saveTasks } from "./taskStorage";

type Listener = () => void;

const listeners = new Set<Listener>();
let tasks: Task[] | null = null; // null until we read localStorage for the first time

/**
 * Keeps the task list outside React, so React can read it with useSyncExternalStore.
 * Why not useState(loadTasks) like the React lesson? Next.js renders every page on the server first,
 * and the server has no localStorage. This store tells React exactly what the server should show
 * (null = "not loaded yet") and what the browser shows (the saved tasks).
 */
export const taskStore = {
  /** React calls this to be told when the list changes. Returns the "stop listening" function. */
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** In the browser: the current list, read from localStorage the first time. */
  getSnapshot(): Task[] {
    tasks ??= loadTasks();
    return tasks;
  },

  /** On the server (and the browser's first render): there is no localStorage yet. */
  getServerSnapshot(): Task[] | null {
    return null;
  },

  /** Replaces the list, saves it, and tells every subscribed component to re-render. */
  setTasks(next: Task[]) {
    tasks = next;
    saveTasks(next);
    listeners.forEach((listener) => listener());
  },
};
