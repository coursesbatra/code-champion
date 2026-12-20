---
name: crud-angular-only
description: Sets up and builds a standalone Angular CRUD Task Manager (standalone components, signals, input()/output(), @if/@for, no backend, tasks saved in localStorage), following the design of the website lesson /learn/angular/crud. Use when the user wants to create, scaffold or rebuild the Angular-only CRUD project, or follow the Angular CRUD lesson in a real project.
---

# CRUD Task Manager: Angular only (no backend)

Build the same Task Manager as the React-only lesson in **modern Angular**: Create, Read, Update and
Delete tasks, saved in the browser's `localStorage`.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `crud-angular` (stop if it already exists) |
| Build it all now, or teach step by step? | build |

No database, server or Docker is needed.

## 2. Stack

- Latest Angular CLI, Node.js 22+, plain CSS, and no extra packages.
- **Modern Angular only:**
  - standalone components
  - `signal`, `computed`, `effect` and `linkedSignal`
  - `input()` and `output()`
  - `inject()`
  - the `@if` and `@for` control-flow blocks
  - the new file naming (`task-form.ts`, not `task-form.component.ts`)
- **Never** use NgModules, `*ngIf`/`*ngFor`, `@Input`/`@Output` decorators, or constructor injection.

## 3. Specification

**Task** has the same fields as the React lesson:
- `id`: a string from `crypto.randomUUID()`
- `title`: required after trimming, at most 200 characters
- `completed`: a boolean, `false` when created
- `createdAt`: an ISO string

**Features**
- Add a task, with the messages "Title is required." and "Title must be 200 characters or less.".
- List all tasks with an "X of Y done" counter and the empty message "No tasks yet. Add your first one above!".
- Toggle done (crossed out), edit inline with Save and Cancel, and delete.
- Save to `localStorage` under the key `crud-tasks` on every change. If the saved data is broken, start with an empty list.

## 4. Structure

```
src/
├── styles.css                         # page background only
└── app/
    ├── app.ts                         # root component, renders <app-task-app />
    ├── models/task.ts                 # Task, TaskInput
    ├── services/
    │   ├── task-storage.ts            # load()/save(): the ONLY code touching localStorage
    │   └── task-store.ts              # tasks signal, doneCount computed, create/update/remove, effect() saves
    └── components/
        ├── button/                    # attribute component: <button appButton variant="danger">
        ├── task-form/                 # create AND edit: initialTitle input, submitted/cancelled outputs
        ├── task-list/                 # rows with checkbox, Edit, Delete; inline task-form
        └── task-app/                  # the only component that injects TaskStore; holds editingId
```
Each component gets its own `.ts`, `.html` (when it has a template) and `.css`.

## 5. Rules

- `TaskStore` is `providedIn: 'root'` and exposes read-only signals. Components never write to it directly.
- `task-form` uses a `linkedSignal` from `initialTitle` so the edit form starts pre-filled, and validates before emitting.
- Output names are plain verbs (`submitted`, `cancelled`, `toggled`, `deleted`). Don't use an `on` prefix.
- Strict TypeScript, no `any`, and an accessible label on every input.

## 6. Build steps

1. `node -v` must be 22 or newer.
2. Create the project. If the CLI asks more questions (for example about AI tools), accept the defaults:
   ```bash
   npx @angular/cli@latest new <folder> --style=css --routing=false --ssr=false --skip-tests
   ```
3. Delete `app.html`, `app.css` and `app.spec.ts` if they exist. Keep `main.ts`, `index.html` and `app.config.ts`.
4. Create the files in this order: model → TaskStorage → TaskStore → button → task-form → task-list → task-app → app.
5. `npm run build` must finish with no errors, then run `npm start` and open http://localhost:4200.

## 7. Verify

Use the same checklist as the React lesson:
1. Add a task.
2. Submit an empty title: the error message appears.
3. Toggle a task: it's crossed out and the counter updates.
4. Edit, then Save; edit, then Cancel.
5. Refresh: the tasks are still there.
6. Delete a task.

## 8. Teaching mode

Build one file at a time in the order from step 6. Explain each idea when it first appears:
- signals
- dependency injection
- `input()` and `output()`
- template syntax: `{{ }}`, `[property]`, `(event)`, `@if`, `@for`

Compare each step with React (useTasks ↔ TaskStore, props ↔ inputs, callbacks ↔ outputs).
The lesson at `/learn/angular/crud` is the reference design.
