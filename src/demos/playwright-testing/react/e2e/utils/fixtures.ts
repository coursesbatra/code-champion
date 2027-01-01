import { test as base } from "@playwright/test";
import { TaskPage } from "../pages/TaskPage";

/**
 * Our own `test`: every test that asks for `taskPage` gets the app already open.
 * Each test runs in a new, empty browser profile, so localStorage always starts empty.
 */
export const test = base.extend<{ taskPage: TaskPage }>({
  taskPage: async ({ page }, provide) => {
    const taskPage = new TaskPage(page);
    await taskPage.open();
    await provide(taskPage); // the test runs here
  },
});

export { expect } from "@playwright/test";
