import type { Locator, Page } from "@playwright/test";
import { MESSAGES } from "../utils/constants";

/**
 * Page object: the only file that knows how to find things on the Task Manager page.
 * If the UI changes, we fix this file and not every test.
 */
export class TaskPage {
  readonly page: Page;
  readonly newTitleInput: Locator;
  readonly addButton: Locator;
  readonly tasks: Locator;
  readonly editInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly error: Locator;
  readonly emptyMessage: Locator;
  readonly counter: Locator;

  constructor(page: Page) {
    this.page = page;
    this.tasks = page.getByRole("listitem");
    // The "add" form comes first on the page. The edit form is inside a list item.
    this.newTitleInput = page.getByLabel("Task title").first();
    this.addButton = page.getByRole("button", { name: "Add task" });
    this.editInput = this.tasks.getByLabel("Task title");
    this.saveButton = page.getByRole("button", { name: "Save" });
    this.cancelButton = page.getByRole("button", { name: "Cancel" });
    this.error = page.getByRole("alert");
    this.emptyMessage = page.getByText(MESSAGES.noTasks);
    this.counter = page.getByText(/^\d+ of \d+ done$/);
  }

  async open() {
    await this.page.goto("/");
  }

  /** The row of one task, found by the name of its checkbox. */
  task(title: string): Locator {
    return this.tasks.filter({ has: this.checkbox(title) });
  }

  checkbox(title: string): Locator {
    return this.page.getByRole("checkbox", { name: title, exact: true });
  }

  /** The title text inside the row. */
  title(title: string): Locator {
    return this.task(title).getByText(title, { exact: true });
  }

  async addTask(title: string) {
    await this.newTitleInput.fill(title);
    await this.addButton.click();
  }

  async startEditing(title: string) {
    await this.task(title).getByRole("button", { name: "Edit" }).click();
  }

  async deleteTask(title: string) {
    await this.task(title).getByRole("button", { name: "Delete" }).click();
  }
}
