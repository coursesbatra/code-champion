import { Injectable, computed, effect, inject, signal } from "@angular/core";
import type { Task, TaskInput } from "../models/task";
import { TaskStorage } from "./task-storage";

/**
 * All CRUD logic in one place (the Angular version of React's useTasks hook).
 * Components only call these methods and read the signals.
 */
@Injectable({ providedIn: "root" })
export class TaskStore {
  private readonly storage = inject(TaskStorage);

  // READ: load saved tasks once, when the store is created.
  private readonly state = signal<Task[]>(this.storage.load());

  /** Read-only for components: only the methods below can change the list. */
  readonly tasks = this.state.asReadonly();
  readonly doneCount = computed(() => this.state().filter((task) => task.completed).length);

  constructor() {
    // Save every time the list changes.
    effect(() => this.storage.save(this.state()));
  }

  // CREATE
  create(input: TaskInput): void {
    const task: Task = {
      id: crypto.randomUUID(),
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.state.update((tasks) => [...tasks, task]);
  }

  // UPDATE
  update(id: string, input: TaskInput): void {
    this.state.update((tasks) => tasks.map((task) => (task.id === id ? { ...task, ...input } : task)));
  }

  // DELETE
  remove(id: string): void {
    this.state.update((tasks) => tasks.filter((task) => task.id !== id));
  }
}
