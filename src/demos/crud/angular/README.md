# CRUD Task Manager: Angular

A small Task Manager built with modern Angular. You can **create, read, update and delete** tasks,
and they are saved in the browser's `localStorage`, so they survive a page refresh. There is no backend.

It looks and behaves exactly like the React version in [`../react`](../react). The two are built side by side
so learners can compare the frameworks.

## Features

- Add a task (the title is required, max 200 characters)
- See all tasks, with an "X of Y done" counter
- Tick a task as done (it gets crossed out)
- Edit a task's title inline (Save / Cancel)
- Delete a task
- Tasks are still there after a refresh

## Tech

| What        | Used here                                                             |
|-------------|-----------------------------------------------------------------------|
| Framework   | Angular (standalone components, no NgModules)                         |
| State       | Signals: `signal`, `computed`, `effect`, `linkedSignal`               |
| Components  | `input()` / `output()`, `inject()`, `@if` / `@for` template blocks    |
| Styles      | Plain CSS, one file per component (scoped by Angular)                 |
| Storage     | Browser `localStorage`, key `crud-tasks`                              |

No extra npm packages: only what the Angular CLI installs.

## Folder structure

```
src/
├── app/
│   ├── models/task.ts               # Task and TaskInput types
│   ├── services/
│   │   ├── task-storage.ts          # the only code that touches localStorage
│   │   └── task-store.ts            # all CRUD logic, tasks kept in a signal
│   ├── components/
│   │   ├── button/                  # <button appButton variant="...">
│   │   ├── task-form/               # add and edit form, with validation
│   │   ├── task-list/               # the list, with Edit / Delete / checkbox
│   │   └── task-app/                # connects TaskStore to the form and the list
│   └── app.ts                       # root component
└── styles.css                       # page background only
```

## How it works

```
TaskForm / TaskList  ──(outputs)──▶  TaskApp  ──▶  TaskStore  ──(effect)──▶  TaskStorage  ──▶  localStorage
        ▲                                              │
        └──────────────(inputs: tasks, editingId)──────┘
```

- **Components show data and report clicks.** `TaskForm` and `TaskList` get data through `input()` and send
  events up through `output()`. They never change tasks themselves.
- **`TaskApp`** is the only component that injects `TaskStore`. It turns the list's events into store calls.
- **`TaskStore`** keeps the tasks in a private signal and exposes a read-only copy, plus `create`, `update`
  and `remove`. An `effect` saves the list every time it changes.
- **`TaskStorage`** reads and writes `localStorage`. To use a real API later, only this service changes.

## Run it

This folder holds the app's source files, not a full Angular workspace. Create a project with the
Angular CLI, then copy these files in.

Requirements: **Node.js 22+**.

```bash
# 1. Create an empty Angular project
npx @angular/cli@latest new crud-angular --style=css --routing=false --ssr=false --skip-tests
cd crud-angular

# 2. Delete the CLI's src/app/app.html, src/app/app.css and src/app/app.spec.ts (if they exist).
#    Keep src/main.ts, src/index.html and src/app/app.config.ts.

# 3. Copy this folder's src/ over the project's src/

# 4. Start it
npm start
```

Open http://localhost:4200.

If the CLI asks extra questions (for example about AI tools), the default answers are fine.

## Try these

| Do this                               | You should see                                  |
|---------------------------------------|-------------------------------------------------|
| Add "Buy milk"                        | The task appears; "0 of 1 done"                 |
| Click Add task with an empty input    | "Title is required."                            |
| Tick the task                         | It's crossed out; "1 of 1 done"                 |
| Edit → change the title → Save        | The new title shows; Cancel keeps the old one   |
| Delete the task                       | It's removed from the list                      |
| Add tasks, then press F5              | The tasks are still there                       |

Tip: DevTools (F12) → Application → Local Storage shows the `crud-tasks` key change as you click.

## Learn more

- Step-by-step lesson on the learning website: `/learn/angular/crud`
- Claude Code skill that rebuilds this project: `.claude/skills/crud-angular-only/SKILL.md`
- The same app in React: [`../react`](../react)
