import { MESSAGES } from "../utils/constants";
import { expect, test } from "../utils/fixtures";

test.describe("Update a task", () => {
  // Every test in this file starts with one task.
  test.beforeEach(async ({ taskPage }) => {
    await taskPage.addTask("Finish homwork");
  });

  test("saves a new title", async ({ taskPage }) => {
    await taskPage.startEditing("Finish homwork");
    await expect(taskPage.editInput).toHaveValue("Finish homwork");

    await taskPage.editInput.fill("Finish homework");
    await taskPage.saveButton.click();

    await expect(taskPage.task("Finish homework")).toBeVisible();
    await expect(taskPage.tasks).toHaveCount(1); // changed, not added
  });

  test("keeps the old title when editing is cancelled", async ({ taskPage }) => {
    await taskPage.startEditing("Finish homwork");
    await taskPage.editInput.fill("Something else");
    await taskPage.cancelButton.click();

    await expect(taskPage.task("Finish homwork")).toBeVisible();
    await expect(taskPage.editInput).toBeHidden();
  });

  test("does not save an empty title", async ({ taskPage }) => {
    await taskPage.startEditing("Finish homwork");
    await taskPage.editInput.fill("");
    await taskPage.saveButton.click();

    await expect(taskPage.error).toHaveText(MESSAGES.titleRequired);
    await expect(taskPage.editInput).toBeVisible(); // still in edit mode
  });

  test("marks a task as done and not done", async ({ taskPage }) => {
    await taskPage.checkbox("Finish homwork").check();
    await expect(taskPage.title("Finish homwork")).toHaveCSS("text-decoration-line", "line-through");
    await expect(taskPage.counter).toHaveText("1 of 1 done");

    await taskPage.checkbox("Finish homwork").uncheck();
    await expect(taskPage.title("Finish homwork")).toHaveCSS("text-decoration-line", "none");
    await expect(taskPage.counter).toHaveText("0 of 1 done");
  });
});
