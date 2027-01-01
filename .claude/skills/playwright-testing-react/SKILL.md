---
name: playwright-testing-react
description: Sets up and builds a standalone React + TypeScript + Vite CRUD Task Manager (no backend, tasks saved in localStorage) and tests it end to end with Playwright (page object, fixture, one spec file per CRUD operation, Chromium + Firefox + WebKit), following the design of the website lesson /learn/react/playwright-testing. Use when the user wants to create, scaffold or rebuild the React Playwright testing project, or add Playwright tests to the React CRUD Task Manager.
---

# Playwright Testing: React CRUD Task Manager

Build a Task Manager that can **Create, Read, Update and Delete** tasks, then test every feature in
real browsers with **Playwright**. Playwright tests only: no unit or component tests.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `crud-playwright` (in the current directory; stop if it already exists) |
| Do you already have the React CRUD Task Manager and want only the tests added? | no, build the app too |
| Which browsers? (Playwright downloads them) | Chromium, Firefox and WebKit |
| Build it all now, or teach step by step? | build |

If the user has the app already, skip the app steps, and never change its behaviour to make a test pass
without asking.

## 2. Stack

- React 19 + TypeScript + Vite (`react-ts` template), Node.js 22+. Styling with CSS Modules only.
- `@playwright/test` (dev dependency). **No other extra packages.**

## 3. Specification

### The app

`Task` = `id` (`crypto.randomUUID()`), `title`, `completed` (`false` when created), `createdAt` (ISO date).
`TaskInput` = `title` + `completed`.

- Heading "My Tasks". Input with `aria-label="Task title"` and an "Add task" button; Enter also adds.
- The title is trimmed. Empty: "Title is required.". Over 200 characters: "Title must be 200 characters or less.".
  Errors are shown in an element with `role="alert"`; nothing is added. A valid title clears the error and the input.
- The list is a `<ul>`. Each row has a checkbox inside a `<label>` with the title, and Edit and Delete buttons.
- A done task is crossed out. Counter: "X of Y done". Empty list: "No tasks yet. Add your first one above!".
- Edit is inline with the same form (Save, Cancel).
- Tasks are saved in `localStorage` under `crud-tasks`. Broken saved data means an empty list, not a crash.

### The tests (19, each run in every browser)

| File | Tests |
|------|-------|
| `create.spec.ts` | adds a task (visible, not ticked, counter, empty input) · Enter key · spaces trimmed · errors for empty, only spaces and 201 characters (one loop, 3 tests) · exactly 200 characters accepted · error cleared after a valid title |
| `read.spec.ts` | empty message and "0 of 0 done" · order of tasks · tasks and ticks kept after reload · broken `localStorage` data |
| `update.spec.ts` | save a new title (count stays 1) · cancel keeps the old title · empty title refused, still in edit mode · tick and untick (crossed out + counter) |
| `delete.spec.ts` | removes only the chosen task · empty message after the last one · still deleted after reload |

## 4. Structure

```
├── playwright.config.ts           # browsers, baseURL, webServer, screenshot and trace on failure
├── e2e/
│   ├── pages/TaskPage.ts          # page object: all locators and actions
│   ├── specs/                     # create.spec.ts, read.spec.ts, update.spec.ts, delete.spec.ts (testDir)
│   ├── stubs/tasks.ts             # test data: longestTitle, invalidTitles, brokenSavedTasks
│   └── utils/
│       ├── constants.ts           # STORAGE_KEY, MAX_TITLE_LENGTH, MESSAGES
│       └── fixtures.ts            # test with a `taskPage` fixture that has the app open; re-exports expect
└── src/
    ├── main.tsx, App.tsx, index.css
    ├── types/task.ts              # Task, TaskInput
    ├── services/taskStorage.ts    # loadTasks(), saveTasks(): the ONLY file that touches localStorage
    ├── hooks/useTasks.ts          # state + createTask, updateTask, deleteTask
    └── components/                # Button, TaskForm, TaskList, TaskApp: Name.tsx + Name.module.css
```

Scripts: `test:e2e` = `playwright test`, `test:e2e:ui` = `playwright test --ui`,
`test:e2e:report` = `playwright show-report`. No `.env` file is needed.

## 5. Rules

- App data flows one way: components → `useTasks` → `taskStorage`. State updates are immutable. No `any`.
- Locators: `getByRole`, `getByLabel`, `getByText`. Never CSS classes or XPath.
- Find a row by its checkbox name with `exact: true`, so "Buy milk" never matches "Buy milk and eggs".
- In edit mode there are two "Task title" inputs: look for the edit input inside the list item.
- Only `TaskPage.ts` contains locators. Spec files read like a user's steps.
- Shared messages, limits and keys are in `utils/constants.ts`, and test data is in `stubs/`. Never import them from `src`:
  the tests must notice when the app changes.
- Every test is independent: it adds its own tasks and never relies on another test.
- Use auto-retrying assertions (`await expect(locator)...`). Never `waitForTimeout`.
- `webServer` runs `npm run dev -- --port 5174 --strictPort`, and `baseURL` uses the same port, so the tests never
  open another app that is already running on 5173. `reuseExistingServer: !process.env.CI`.
- `trace: "retain-on-failure"`, `screenshot: "only-on-failure"`, `forbidOnly` and 2 retries only on CI.

## 6. Build steps

1. `node -v` must be 22 or newer.
2. `npm create vite@latest <folder> -- --template react-ts`, then `cd <folder>` and `npm install`.
3. Delete `src/App.css` and `src/assets/`. Replace `index.css` with base styles only.
4. App files in this order: types → taskStorage → useTasks → Button → TaskForm → TaskList → TaskApp → App.
5. `npm run build` must finish with no errors.
6. `npm install -D @playwright/test`, then `npx playwright install` (only the chosen browsers, e.g. `npx playwright install chromium`).
   On Linux, missing system libraries need `--with-deps`, which uses sudo: ask first.
7. Add the scripts to `package.json`, and `test-results` and `playwright-report` to `.gitignore`.
8. Test files in this order: `playwright.config.ts` → `constants.ts` → `stubs/tasks.ts` → `TaskPage.ts` → `fixtures.ts` → create → read → update → delete.

## 7. Verify

| # | Do this | Expect |
|---|---------|--------|
| 1 | `npx playwright test --project=chromium` | 19 passed |
| 2 | `npm run test:e2e` | 57 passed with all three browsers |
| 3 | Change "Title is required." in `TaskForm.tsx` and run again | The empty, only-spaces and edit-mode validation tests fail. Change it back. |
| 4 | `npm run test:e2e:report` | The HTML report opens; failed tests have a screenshot and a trace |

If a test fails, find out whether the app or the test is wrong. Never delete a test or weaken a check just to make it pass.

## 8. Teaching mode

First build the app and let the learner use it by hand. Then add Playwright: config → constants and stubs → page object → fixture → one
spec file at a time, running each one before the next. Explain locator, action, assertion and auto-waiting when they
first appear. Let the learner write the delete tests alone, with hints before full solutions.
The lesson at `/learn/react/playwright-testing` is the reference design.
