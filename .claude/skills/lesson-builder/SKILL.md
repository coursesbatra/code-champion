---
name: lesson-builder
description: Creates or updates a lesson (sub-project) on the learning website using the standard 7-section lesson structure. Use when the user wants to add a new language, a new project under a language (e.g. CRUD in React, Node.js, Java, Python), or change lesson content in the web app.
---

# Lesson Builder

The learning website (in the project root, code in `src/`) teaches programming through small, real projects.
Every lesson follows the **same 7-section structure** so learners always know what comes next.

## How the website is organised

```
Language (parent)          →  Project (sub-project)       →  Lesson (7 sections)
React / Node.js / Java / Python    CRUD, Auth, ...                What is it? ... Try it
```

- Home page: learner picks a **language** (parent).
- Language page: learner picks a **project** (sub-project) for that language.
- Lesson page: learner goes through the sections in order, with Back / Next buttons.

## The lesson sections (always in this order, from `LESSON_SECTIONS` in `src/types/lesson.ts`)

| # | Section               | What it must contain                                                                 |
|---|-----------------------|--------------------------------------------------------------------------------------|
| 1 | **What is it?**       | Plain-language summary, key terms, the **problem statement**, learning goals, image. |
| 2 | **Prerequisites**     | Tools and knowledge needed, why each is needed, and a command to check it.          |
| 3 | **Set-up**            | Tools, every dependency with its purpose, and the exact commands.                    |
| 4 | **Try it live**       | Screenshots of the finished app + the Claude Code skill that builds it (view and copy). |
| 5 | **Walkthrough**       | Step-by-step build: commands, folder structure, and the code for every file.         |
| 6 | **How it flows**      | Animated, step-by-step flow diagram (GIF-style) for each operation.                  |
| 7 | **HLD & scenarios**   | High-level design (layers and components) plus real scenarios from the problem.     |
| 8 | **LLD** (optional)  | Low-level design as UML, drawn with code: a class diagram (`lld.classDiagram`: classes with «stereotype», attributes, methods, grid `col`/`row`; relations `uses` / `has` / `realizes`), sequence diagrams (`lld.sequences`: participants + messages, `reply: true` for returns) and design decisions. Use the real function names from the demo code. Every current project has one; skip it only for a tiny project with nothing to design. The tab appears only when `lld` is set. For a project made of several separately running apps, also set `hld.serviceMap` and `lld.classDiagram.groups` (see `content/micro-frontend/react.tsx`). |

## Where things live in `src/`

| Path                                   | Purpose                                                        |
|----------------------------------------|----------------------------------------------------------------|
| `router.tsx`                           | All routes (react-router-dom `createBrowserRouter`).           |
| `layouts/RootLayout/`, `layouts/LessonLayout/` | Shared layouts that render pages in `<Outlet />`.      |
| `pages/<PageName>/`                    | One folder per page: `PageName.tsx`, `PageName.module.css`, `index.ts`. |
| `components/ui/<Name>/`                | Reusable building blocks: Button, Badge, Card, Note, DataTable… |
| `components/<Name>/`                   | Feature components: CodeBlock, FlowAnimation, LanguageCard…    |
| `components/lesson-sections/<Name>/`   | One component per lesson section (7 sections).                 |
| `styles/global.css`                    | Only theme tokens (light/dark variables), reset and base styles. |
| `data/languages.ts`                    | Languages (parents) shown on the home page.                    |
| `data/projects.ts`                     | Projects (children): one entry per language version, linked by `languageId`. |
| `content/<project>/<language>.tsx`     | The lesson content, typed as `Lesson` (e.g. `content/crud/react.tsx`). |
| `content/index.ts`                     | Registers each lesson under the key `"<languageId>/<projectId>"`. |
| `types/lesson.ts`                      | The `Lesson` type: the 7-section structure in code.            |
| `demos/<project>/<language>/`          | Real, working project code: shown in the walkthrough via `?raw` imports. |
| `assets/screenshots/<project>/<language>/` | Screenshots of the finished app for "Try it live". |
| `.claude/skills/<project>-<language>/SKILL.md` | **One skill file per project** that builds it; imported with `?raw` into "Try it live". |

## Routes

| URL                                        | Shows                                        |
|--------------------------------------------|----------------------------------------------|
| `/`                                        | Languages (nothing selected)                 |
| `/:languageId`                             | Languages + that language's projects         |
| `/status-code`                             | HTTP status codes reference (`modules/status-codes/`) |
| `/standards`, `/standards/:standardId`     | Coding standards per language/platform (`modules/standards/`) |
| `/skill-files`, `/skill-files/:skillId`    | Ready-made SKILL files, public list, each file members only (`modules/skill-files/`) |
| `/learn/:languageId/:projectId/:stepId`    | One lesson step (`what`, `prerequisites`, `flow`, `hld`, `lld` (if set), `setup`, `walkthrough`, `demo`) |

## Code rules (must follow)

- **Every component in its own folder** with `Component.tsx`, `Component.module.css` and `index.ts`.
- **CSS Modules only.** Never add component styles to `styles/global.css`; use theme variables (`var(--primary)`, `var(--surface)`, …) so light and dark mode both work.
- **Reuse UI components** (`Button`, `ButtonLink`, `Badge`, `Card`, `Note`, `DataTable`, `Checklist`, `StepNumber`, `Lead`) instead of repeating markup and styles.
- **Navigation uses react-router-dom**: a route per page/step, `NavLink` for active states, `<Outlet />` for nested layouts. No query-string navigation.
- Demo (learner) code follows the same rules: component folders + CSS Modules.

## Adding a new lesson

1. Add the project to `data/projects.ts` with its `languageId` (set `status: "ready"`).
   A new language goes in `data/languages.ts`.
2. Write the real project code in `demos/<project>/<language>/` (e.g. `demos/crud/java/`).
   Then add screenshots of the finished app in `assets/screenshots/<project>/<language>/` and a skill
   in `.claude/skills/` that builds it: **exactly one file, `SKILL.md`**, with everything inside
   (see `.claude/skills/crud-python/SKILL.md` as the example). Follow "How to write a project skill" below.
3. Create `content/<project>/<language>.tsx` exporting a `Lesson`. Import demo files with
   `?raw` so the walkthrough always shows the exact code that runs.
   Add the overview image: describe the project in `scripts/overview-diagrams/projects.py`, run
   `python scripts/overview-diagrams/draw.py`, and set `whatIs.overview` to `assets/diagrams/<project>/<language>.svg`.
4. Register it in `content/index.ts`.
5. Run `npm run build` in the project root to type-check.

## Content rules

- Write for a learner who is nervous: short sentences, simple words, encourage them.
- Explain **why** before **how**.
- Every command must be copy-paste ready. Every code block must name its file.
- Use the same example (Task manager) across stacks so learners can compare.
- Professional standards: typed code, clear folder structure, validation, no secrets in code.
- Images: use reliable online sources (e.g. devicon via jsDelivr) and always set `alt` text.

## Learning path for CRUD

1. **React only** (no backend, data saved in `localStorage`). Lesson ready.
2. Then **one** backend at a time: React + Node.js, React + Java, or React + FastAPI.
   Set-up details: `.claude/skills/crud/set-up/`.

## How to write a project skill (SKILL.md)

Learners run the same file with Claude Code (`.claude/skills/`) or GitHub Copilot (`.github/skills/`); the site
shows the right path (`src/data/aiTools.ts`). So never name one AI tool inside a project skill.

A skill is **set-up and build instructions**, not a copy of the code. The AI tool reads it and builds the
project itself. Never paste whole source files into a skill.

Sections, in this order:
1. **Ask first:** the questions to ask before creating anything, asked together in one message, each with a default
   (folder name, database connection URL, build now or teach step by step...).
2. **Stack:** exact tools, versions and the only packages allowed.
3. **Specification:** data model, API contract (methods, URLs, bodies, status codes), validation rules
   and exact error messages, UI features.
4. **Structure:** the folder tree with a one-line job for every file, and the `.env` keys.
5. **Rules:** layering, security and coding conventions.
6. **Build steps:** scaffold commands, install, the order to write the files, how to run.
7. **Verify:** curl checks and a UI checklist with the expected result.
8. **Teaching mode:** the order to build it step by step and what to explain, plus the lesson URL as the reference design.

**Databases: ask, never install.** The skill asks for the connection URL and writes it to `.env`.
If the user has none, it writes a placeholder, finishes the build, and tells them which key to fill in.
The skill never runs Docker or database installers and never creates database users. Only if the user
asks how to get a database, it lists options (local install, a hosted service, Docker if they use it).

**Exception: two versions of a skill.** When the learner should choose how to run the database, write one skill per way
and pass both to `demo.skill` as an array, each with a `label` (see `crud-react-nodejs-postgressql-docker` and
`crud-react-nodejs-postgressql-pgadmin`). Only a `-docker` skill may start a container, and it never removes, stops or
renames an existing container or volume without asking. Sections 2 to 6 are the same in both files: change them together.
The same pattern is used for the build tool: `micro-frontend-react-webpack` and `micro-frontend-react-vite`. Their demo keeps one
`src/` per app, and only the set-up files are separate (`demos/micro-frontend/react/webpack/` and `vite/`).

**Python: always uv.** `uv init`, `uv add`, `uv run`, `uv sync`; `pyproject.toml` + `uv.lock`.
Never pip, `python -m venv`, `requirements.txt` or activating a virtual environment.
