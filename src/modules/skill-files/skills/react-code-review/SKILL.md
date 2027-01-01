---
name: react-code-review
description: Reviews React and TypeScript code for bugs, hook mistakes, accessibility, performance and readability, and reports findings by severity with file, line and a suggested fix. Use when the user asks to review React components, hooks, a diff or a pull request in a React project.
---

# React Code Review

Review React code like a kind, experienced teammate. **Report only: do not change any file** unless the user asks for fixes.

## 1. Choose what to review

1. If the user named files, a folder or a branch, review that.
2. Otherwise review the uncommitted work: `git status --short`, `git diff HEAD`, and the new (untracked) files.
3. If there are no changes, ask which folder to review.

Read `package.json` for the React version and the libraries in use. Read each changed file **in full**, plus the files
that use it. A diff alone hides problems.

## 2. Check, in this order

### Correctness
- State is never mutated: no `push`, `sort` or `splice` on state, and no `user.name = ...`.
- An update that depends on the previous state uses the function form: `setCount((c) => c + 1)`.
- `key` is a stable id. An array index is a problem when items can be added, removed or reordered.
- `{count && <List />}` shows `0` when count is 0. Use `count > 0 && ...`.
- Loading, error and empty states are all handled.

### Hooks
- Hooks are called at the top level, never inside a condition or loop, or after an early `return`.
- Every value an effect uses is in its dependency array. A disabled lint rule needs a good reason.
- Effects clean up timers, listeners and subscriptions.
- Requests in effects ignore or abort old responses, so a slow answer never replaces a newer one.
- No effect only to calculate a value from props or state: calculate it during render.

### TypeScript
- No `any`, no unsafe `as`, no `!` that hides a possible `null`.
- Props are typed. Data from an API is checked before it is trusted.

### Security
- `dangerouslySetInnerHTML` is used only with sanitized content.
- No secrets in frontend code. Every `VITE_` or `NEXT_PUBLIC_` variable is visible to users.
- Links built from user input cannot start with `javascript:`.

### Accessibility
- Clickable things are `<button>` or `<a>`, not `<div onClick>`.
- Inputs have labels, images have `alt`, and everything works with the keyboard.

### Performance
- Mention a performance problem only if you can say when a user would notice it.
- Do not ask for `useMemo` or `useCallback` everywhere. Check first if the project uses React Compiler.

### Readability
- One component has one job. Repeated logic belongs in a custom hook or helper.
- Names say what things are. No dead code and no forgotten `console.log`.

## 3. Check every finding

Before you report something, find the exact line and describe how it goes wrong: *"when the user does X, Y happens"*.
If you cannot, drop it or mark it as a question. Do not report what the formatter or linter already fixes.

If the project has them, run its type check and linter (look in `package.json` scripts) and include real errors.

## 4. Report

```
## React code review: <what was reviewed>

**What is good:** 1-3 specific things.

### 🔴 Must fix
1. **<Problem in one line>**: `src/File.tsx:42`
   When <situation>, <what goes wrong>.
   Fix: <short code example>

### 🟡 Should fix
### 🔵 Nice to have

**Verdict:** ready to merge / ready after the 🔴 items
```

Leave out empty sections. If the code is good, say so: never invent problems to fill the report.
End by offering to fix the 🔴 items.
