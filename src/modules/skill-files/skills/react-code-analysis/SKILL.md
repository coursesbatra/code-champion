---
name: react-code-analysis
description: Analyses a whole React project and writes a health report covering structure, component sizes, data flow, dependencies, type safety, bundle size and tests, with a short list of what to improve first. Use when the user wants to understand a React codebase, measure its quality or plan a refactor.
---

# React Code Analysis

Give the big picture of a React project: how it is built, how healthy it is, and what to improve first.
A code review looks at a change. This looks at the **whole project**. Do not change source files.

## 1. Learn the project

- `package.json`: React version, build tool, router, state, styling and test libraries.
- The folder structure (skip `node_modules`, `dist`, `build`, `.next`, `coverage`).
- Start from the entry file and follow it: entry → router → pages → components → hooks → API calls.
- `README.md`, `CLAUDE.md` and ESLint config: the project's own rules come first.

## 2. Measure

Use real numbers from commands, never guesses. Use tools the project already has, and **ask before installing** anything.

| Topic | What to collect |
|-------|-----------------|
| Size | Number of components, hooks and pages. The 10 longest source files. |
| Complexity | Components over 250 lines, with many `useState` calls, or doing several jobs |
| Data flow | Where state lives, props passed through 3 or more levels, where API calls are made |
| Effects | Number of `useEffect` calls, and which ones are not needed |
| Type safety | `strict` in `tsconfig.json`, count of `any`, `as any`, `@ts-ignore`, `@ts-expect-error` |
| Duplication | Components or functions that do almost the same thing |
| Dependencies | `npm outdated`, `npm audit`, packages never imported, two packages for the same job |
| Bundle | Run the build script if there is one. List the largest files and the pages that could load lazily. |
| Tests | Which important flows have tests and which have none |

If a command fails, write that in the report. Do not hide it.

## 3. Understand the numbers

A long file is not always a bad file. Open the worst results and look before you judge.
For each problem write: what it is, where it is, what it costs the team, and how to fix it.

## 4. Report

Show the report in the chat. Save it as `docs/react-analysis.md` only if the user wants a file.

```
# React analysis: <project>

## Summary
3-5 sentences a new teammate can understand.

## How the app is built
Stack, folder map, and a small Mermaid diagram: pages → hooks → services → API.

## Health
| Area | Status 🟢 🟡 🔴 | Evidence |

## Strengths

## Improve first
| # | Problem | Where | Why it matters | Effort (S / M / L) |

## Later
```

"Improve first" has **at most 5 items**: big benefit and small effort first. Every status needs evidence.
End by asking which item to start with.
