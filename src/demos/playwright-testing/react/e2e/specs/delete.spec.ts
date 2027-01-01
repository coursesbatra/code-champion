import { expect, test } from "../utils/fixtures";

test.describe("Delete a task", () => {
  test.beforeEach(async ({ taskPage }) => {
    await taskPage.addTask("Buy milk");
    await taskPage.addTask("Walk the dog");
  });

  test("removes only the chosen task", async ({ taskPage }) => {
    await taskPage.deleteTask("Buy milk");

    await expect(taskPage.task("Buy milk")).toHaveCount(0);
    await expect(taskPage.task("Walk the dog")).toBeVisible();
    await expect(taskPage.counter).toHaveText("0 of 1 done");
  });

  test("shows the empty message after the last task is deleted", async ({ taskPage }) => {
    await taskPage.deleteTask("Buy milk");
    await taskPage.deleteTask("Walk the dog");

    await expect(taskPage.emptyMessage).toBeVisible();
  });

  test("stays deleted after a page refresh", async ({ taskPage, page }) => {
    await taskPage.deleteTask("Buy milk");
    await expect(taskPage.tasks).toHaveCount(1);

    await page.reload();

    await expect(taskPage.task("Walk the dog")).toBeVisible();
    await expect(taskPage.task("Buy milk")).toHaveCount(0);
  });
});
