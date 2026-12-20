import { Injectable } from "@angular/core";
import type { Task } from "../models/task";

const STORAGE_KEY = "crud-tasks";

/** Reads and writes tasks in the browser. This is our "fake backend". */
@Injectable({ providedIn: "root" })
export class TaskStorage {
  /** Read all tasks saved in the browser. */
  load(): Task[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Task[]) : [];
    } catch {
      // Saved data is broken: start fresh instead of crashing the app.
      return [];
    }
  }

  /** Save all tasks so they survive a page refresh. */
  save(tasks: Task[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }
}
