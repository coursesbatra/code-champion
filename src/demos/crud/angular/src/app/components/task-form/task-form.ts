import { Component, input, linkedSignal, output, signal } from "@angular/core";
import { Button } from "../button/button";

const MAX_TITLE_LENGTH = 200;

/** Used for both CREATE (empty) and UPDATE (pre-filled). */
@Component({
  selector: "app-task-form",
  imports: [Button],
  templateUrl: "./task-form.html",
  styleUrl: "./task-form.css",
})
export class TaskForm {
  readonly initialTitle = input("");
  readonly submitLabel = input.required<string>();
  /** true in edit mode: shows the Cancel button. */
  readonly showCancel = input(false);

  readonly submitted = output<string>();
  readonly cancelled = output<void>();

  /** Starts as initialTitle, then follows what the user types. */
  protected readonly title = linkedSignal(() => this.initialTitle());
  protected readonly error = signal("");

  protected onInput(event: Event): void {
    this.title.set((event.target as HTMLInputElement).value);
  }

  protected handleSubmit(event: Event): void {
    event.preventDefault(); // stop the browser from reloading the page

    const trimmed = this.title().trim();
    if (!trimmed) {
      this.error.set("Title is required.");
      return;
    }
    if (trimmed.length > MAX_TITLE_LENGTH) {
      this.error.set("Title must be 200 characters or less.");
      return;
    }

    this.submitted.emit(trimmed);
    this.title.set("");
    this.error.set("");
  }
}
