import { Component, input, output } from "@angular/core";
import type { Task } from "../../models/task";
import { Button } from "../button/button";
import { TaskForm } from "../task-form/task-form";

/** READ: shows every task, with buttons for UPDATE and DELETE. It only reports clicks (outputs). */
@Component({
  selector: "app-task-list",
  imports: [Button, TaskForm],
  templateUrl: "./task-list.html",
  styleUrl: "./task-list.css",
})
export class TaskList {
  readonly tasks = input.required<Task[]>();
  readonly editingId = input<string | null>(null);

  readonly edit = output<string>();
  readonly cancelEdit = output<void>();
  readonly save = output<{ task: Task; title: string }>();
  readonly toggle = output<Task>();
  readonly remove = output<string>();
}
