import { expect, test } from "./fixtures";

test.describe("Create a task", () => {
  test("adds a task to the list", async ({ taskPage }) => {
    await taskPage.addTask("Buy milk");

    await expect(taskPage.task("Buy milk")).toBeVisible();
    await expect(taskPage.checkbox("Buy milk")).not.toBeChecked();
    await expect(taskPage.counter).toHaveText("0 of 1 done");
    await expect(taskPage.newTitleInput).toHaveValue(""); // ready for the next task
  });

  test("adds a task with the Enter key", async ({ taskPage }) => {
    await taskPage.newTitleInput.fill("Buy milk");
    await taskPage.newTitleInput.press("Enter");

    await expect(taskPage.task("Buy milk")).toBeVisible();
  });

  test("removes spaces around the title", async ({ taskPage }) => {
    await taskPage.addTask("   Buy milk   ");
    await taskPage.startEditing("Buy milk");

    // An input shows the exact saved text, including any spaces.
    await expect(taskPage.editInput).toHaveValue("Buy milk");
  });

  // The same test runs once for every invalid title.
  const invalidTitles = [
    { name: "an empty title", title: "", message: "Title is required." },
    { name: "a title with only spaces", title: "   ", message: "Title is required." },
    { name: "a title over 200 characters", title: "a".repeat(201), message: "Title must be 200 characters or less." },
  ];

  for (const { name, title, message } of invalidTitles) {
    test(`shows an error for ${name}`, async ({ taskPage }) => {
      await taskPage.addTask(title);

      await expect(taskPage.error).toHaveText(message);
      await expect(taskPage.tasks).toHaveCount(0);
    });
  }

  test("accepts a title of exactly 200 characters", async ({ taskPage }) => {
    const longTitle = "a".repeat(200);
    await taskPage.addTask(longTitle);

    await expect(taskPage.task(longTitle)).toBeVisible();
    await expect(taskPage.error).toBeHidden();
  });

  test("clears the error after a valid title", async ({ taskPage }) => {
    await taskPage.addTask("");
    await expect(taskPage.error).toBeVisible();

    await taskPage.addTask("Buy milk");
    await expect(taskPage.error).toBeHidden();
  });
});
