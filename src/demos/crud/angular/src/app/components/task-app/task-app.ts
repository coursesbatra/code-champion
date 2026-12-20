import { Component, inject, signal } from "@angular/core";
import type { Task } from "../../models/task";
import { TaskStore } from "../../services/task-store";
import { TaskForm } from "../task-form/task-form";
import { TaskList } from "../task-list/task-list";

/** Connects the CRUD logic (TaskStore) to the UI (TaskForm + TaskList). */
@Component({
  selector: "app-task-app",
  imports: [TaskForm, TaskList],
  templateUrl: "./task-app.html",
  styleUrl: "./task-app.css",
})
export class TaskApp {
  protected readonly store = inject(TaskStore);
  protected readonly editingId = signal<string | null>(null);

  protected add(title: string): void {
    this.store.create({ title, completed: false });
  }

  protected save({ task, title }: { task: Task; title: string }): void {
    this.store.update(task.id, { title, completed: task.completed });
    this.editingId.set(null);
  }

  protected toggle(task: Task): void {
    this.store.update(task.id, { title: task.title, completed: !task.completed });
  }
}
