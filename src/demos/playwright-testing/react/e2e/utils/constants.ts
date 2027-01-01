/** Values from the app that several tests need. If the app changes them, we change them here once. */

/** The localStorage key where the app saves its tasks. */
export const STORAGE_KEY = "crud-tasks";

export const MAX_TITLE_LENGTH = 200;

/** The messages the user must see on the screen. */
export const MESSAGES = {
  titleRequired: "Title is required.",
  titleTooLong: "Title must be 200 characters or less.",
  noTasks: "No tasks yet. Add your first one above!",
};
