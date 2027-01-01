import { brokenSavedTasks } from "../stubs/tasks";
import { STORAGE_KEY } from "../utils/constants";
import { expect, test } from "../utils/fixtures";

test.describe("Read tasks", () => {
  test("shows a message when there are no tasks", async ({ taskPage }) => {
    await expect(taskPage.emptyMessage).toBeVisible();
    await expect(taskPage.counter).toHaveText("0 of 0 done");
  });

  test("shows tasks in the order they were added", async ({ taskPage }) => {
    await taskPage.addTask("Buy milk");
    await taskPage.addTask("Walk the dog");

    await expect(taskPage.tasks).toContainText(["Buy milk", "Walk the dog"]);
    await expect(taskPage.emptyMessage).toBeHidden();
  });

  test("keeps tasks after a page refresh", async ({ taskPage, page }) => {
    await taskPage.addTask("Buy milk");
    await taskPage.addTask("Walk the dog");
    await taskPage.checkbox("Buy milk").check();

    await page.reload();

    await expect(taskPage.tasks).toHaveCount(2);
    await expect(taskPage.checkbox("Buy milk")).toBeChecked();
    await expect(taskPage.checkbox("Walk the dog")).not.toBeChecked();
  });

  test("starts with an empty list when the saved data is broken", async ({ taskPage, page }) => {
    // This function runs in the browser, so we pass our values to it as an argument.
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, brokenSavedTasks]);

    await page.reload();

    await expect(taskPage.emptyMessage).toBeVisible();
  });
});
