import { MAX_TITLE_LENGTH, MESSAGES } from "../utils/constants";

/** Stubs: ready-made test data, kept out of the spec files so the tests stay short. */

/** The longest title the app accepts. */
export const longestTitle = "a".repeat(MAX_TITLE_LENGTH);

/** Titles the app must refuse, with the error it must show. */
export const invalidTitles = [
  { name: "an empty title", title: "", message: MESSAGES.titleRequired },
  { name: "a title with only spaces", title: "   ", message: MESSAGES.titleRequired },
  { name: "a title over 200 characters", title: longestTitle + "a", message: MESSAGES.titleTooLong },
];

/** Broken saved data: the app must not crash when it reads this. */
export const brokenSavedTasks = "not valid JSON";
