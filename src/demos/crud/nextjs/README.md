# CRUD Task Manager: Next.js (frontend only)

The same Task Manager as the React lesson, built with **Next.js** and no backend. You can **create, read,
update and delete** tasks, and they are saved in the browser's `localStorage`, so they survive a refresh.

It's the first Next.js step. The full-stack version (route handlers + PostgreSQL) is in
[`../../crud-fullstack/nextjs`](../../crud-fullstack/nextjs).

## What's different from the React (Vite) version?

Next.js renders every page **on the server first**, and the server has no `localStorage`.
So the app can't read storage while it renders, like `useState(loadTasks)` does in the React lesson:
the server and the browser would render different HTML (a *hydration mismatch*).

The fix is small: the tasks live in `taskStore`, a tiny store read with React's `useSyncExternalStore`.
- **On the server**, it returns `null`, so the page says "Loading tasks…".
- **In the browser**, it returns the saved tasks, and the list appears.

Everything else (Button, TaskForm, TaskList, `taskStorage.ts`) is copied unchanged from the React lesson.

## Features

- Add a task (title required, max 200 characters)
- See all tasks, with an "X of Y done" counter
- Tick a task as done, edit its title inline (Save / Cancel), delete it
- Tasks are still there after a refresh

## Tech

| What        | Used here                                                          |
|-------------|--------------------------------------------------------------------|
| Framework   | Next.js (App Router), React, TypeScript                            |
| Components  | `page.tsx` (Server Component) → `TaskApp` (`"use client"`)         |
| State       | `useSyncExternalStore` + a small store (`taskStore.ts`)            |
| Styles      | CSS Modules, one file per component                                |
| Storage     | Browser `localStorage`, key `crud-tasks`                           |

No extra npm packages: only what `create-next-app` installs.

## Folder structure

```
src/
├── app/
│   ├── layout.tsx                 # HTML shell
│   ├── page.tsx                   # "/": places <TaskApp />
│   └── globals.css                # page background only
├── types/task.ts                  # Task and TaskInput
├── services/
│   ├── taskStorage.ts             # the only code that touches localStorage (same as React)
│   └── taskStore.ts               # holds the list; server snapshot = null
├── hooks/useTasks.ts              # CRUD functions, reads the store with useSyncExternalStore
└── components/
    ├── Button/  TaskForm/  TaskList/   # same as the React lesson
    └── TaskApp/                   # "use client": connects useTasks to the UI
```

## Run it

Requirements: **Node.js 20.9+** (22 LTS recommended).

```bash
# 1. Create the project (TypeScript, App Router, src/ folder, no Tailwind)
npx create-next-app@latest crud-nextjs-only --ts --app --src-dir --no-tailwind --eslint --import-alias "@/*" --use-npm --yes
cd crud-nextjs-only

# 2. Delete src/app/page.module.css (and the SVGs in public/ if you like),
#    then copy this folder's src/ over the project's src/

# 3. Start it
npm run dev
```

Open http://localhost:3000.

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

- Step-by-step lesson on the learning website: `/learn/nextjs/crud`
- Claude Code skill that rebuilds this project: `.claude/skills/crud-nextjs-only/SKILL.md`
- The same app in React (Vite): [`../react`](../react) and Angular: [`../angular`](../angular)
