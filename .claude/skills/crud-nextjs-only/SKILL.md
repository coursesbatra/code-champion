---
name: crud-nextjs-only
description: Sets up and builds a frontend-only Next.js (App Router) + TypeScript CRUD Task Manager with no backend, where tasks are saved in localStorage and read safely during server rendering with useSyncExternalStore, following the design of the website lesson /learn/nextjs/crud. Use when the user wants to create, scaffold or rebuild the Next.js CRUD project without a backend or database, or follow the Next.js frontend-only CRUD lesson in a real project.
---

# CRUD Task Manager: Next.js only (no backend)

Build a Task Manager that can **Create, Read, Update and Delete** tasks, saved in the browser's
`localStorage`, as a Next.js app. It looks and works exactly like the React-only lesson. The one new idea:
Next.js renders on the server first, where `localStorage` does not exist, so storage is read through
`useSyncExternalStore` with a server snapshot. The next lesson (`crud-nextjs`) swaps `localStorage` for
route handlers + PostgreSQL.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `crud-nextjs-only` (in the current directory; stop if it already exists) |
| Build it all now, or teach step by step? | build |

No database, server code or Docker is needed.

## 2. Stack

- Node.js 20.9+ (22 LTS recommended), Next.js latest with the **App Router**, React, TypeScript, `src/` folder, `@/*` alias.
- **No extra npm packages.** No Tailwind, no state library. CSS Modules only; `globals.css` holds only the page background.

## 3. Specification

**Task**

| Field | Type | Rules |
|-------|------|-------|
| `id` | string | `crypto.randomUUID()` |
| `title` | string | required after trimming, at most 200 characters |
| `completed` | boolean | `false` when created |
| `createdAt` | string | ISO date, set when created |

`TaskInput` = `title` + `completed`.

**Storage:** `localStorage` key `crud-tasks`, a JSON array. Broken JSON → start with `[]`, never crash.

**UI** (same as the React-only lesson):
- Title "My Tasks"; an add form (input "What needs to be done?" + "Add task").
- Errors under the input: "Title is required." / "Title must be 200 characters or less."
- List: checkbox (done = crossed out), Edit (inline form with Save / Cancel), Delete.
- Empty list: "No tasks yet. Add your first one above!". Footer: "X of Y done".
- Before the browser has read storage (server render): "Loading tasks…" in place of the list.

## 4. Structure

```
crud-nextjs-only/src/
├── app/
│   ├── layout.tsx            # <html><body>, metadata, imports globals.css
│   ├── page.tsx              # Server Component: <main><TaskApp /></main>, nothing else
│   └── globals.css           # body background only
├── types/task.ts             # Task, TaskInput
├── services/
│   ├── taskStorage.ts        # loadTasks(), saveTasks(): the only code touching localStorage
│   └── taskStore.ts          # subscribe, getSnapshot (lazy loadTasks), getServerSnapshot → null, setTasks (save + notify)
├── hooks/useTasks.ts         # useSyncExternalStore(taskStore...) → { tasks, loading, createTask, updateTask, deleteTask }
└── components/
    ├── Button/               # variant primary | secondary | danger
    ├── TaskForm/             # add + edit, validation
    ├── TaskList/             # list, checkbox, Edit, Delete
    └── TaskApp/              # "use client"; connects useTasks to the UI, shows "Loading tasks…"
```
Each component folder has `Name.tsx` + `Name.module.css`.

## 5. Rules

- Only `TaskApp.tsx` has `"use client"`; `page.tsx` and `layout.tsx` stay Server Components.
- **Never touch `localStorage` during render or at module load.** Don't use `useState(loadTasks)`
  (hydration mismatch), and don't use `typeof window` checks or `dynamic(..., { ssr: false })` for this.
  Read storage only through `taskStore.getSnapshot()` via `useSyncExternalStore`, with
  `getServerSnapshot` returning `null`.
- `getSnapshot` must return the same array until the list changes (cache it in the module), or React re-renders forever.
- All changes go through `taskStore.setTasks(next)` with new arrays (spread, `map`, `filter`); never mutate.
- Components only call `useTasks` functions; `TaskForm` and `TaskList` get data and callbacks through props.

## 6. Build steps

1. Check `node -v` (20.9 or newer).
2. Scaffold (if it still asks questions, the defaults are fine):
   ```bash
   npx create-next-app@latest crud-nextjs-only --ts --app --src-dir --no-tailwind --eslint --import-alias "@/*" --use-npm --yes
   cd crud-nextjs-only
   ```
3. Delete `src/app/page.module.css` and the SVGs in `public/`.
4. Write the files in order: types → taskStorage → taskStore → useTasks → Button → TaskForm → TaskList → TaskApp → globals.css → layout → page.
5. Run `npm run build` and `npm run lint`: both must pass. Then `npm run dev`.

## 7. Verify

Open http://localhost:3000:
1. Add "Buy milk" → it appears, "0 of 1 done".
2. Add with an empty input → "Title is required.", nothing added.
3. Tick it → crossed out, "1 of 1 done". Edit → Save renames, Cancel keeps it. Delete removes it.
4. Add tasks, press F5 → they are still there.
5. DevTools console: **no hydration warnings**. View page source: it contains "Loading tasks…", not the tasks.

## 8. Teaching mode

1. Start from the React-only lesson: most files are the same. Show the folder-based routing (`app/page.tsx` = "/").
2. Explain Server vs. Client Components and why only `TaskApp` needs `"use client"`.
3. Show the problem first: `useState(loadTasks)` → hydration warning. Then build `taskStore` + `useSyncExternalStore` as the fix.
4. Build CRUD in order (Create → Read → Update → Delete), testing each in the browser.

The lesson at `/learn/nextjs/crud` is the reference design.
