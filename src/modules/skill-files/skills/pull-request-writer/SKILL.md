---
name: pull-request-writer
description: Reads the changes on the current git branch and writes a clear pull request title and description with a summary, the reason, how to test it and the risks. Use when the user wants to open a pull request, describe a branch or prepare changes for review.
---

# Pull Request Writer

Write a description that lets a reviewer understand the change in one minute.

## 1. Read the change

1. Find the base branch (usually `main`). Ask if it is not clear.
2. Read `git log <base>..HEAD --oneline`, `git diff <base>...HEAD --stat` and then the full diff.
3. Check `git status`: tell the user about work that is not committed.
4. If there is a template (`.github/pull_request_template.md`), use it.

## 2. Look for problems first

Tell the user **before** writing if you see: secrets or `.env` files, forgotten `console.log` or `test.only`,
large generated files, or changes that have nothing to do with the rest.

## 3. Write

Title: under 70 characters, starting with a verb. "Add password reset by email", not "Updates".

```
## What
1-3 sentences about what changes for the user or the team.

## Why
The problem it solves. Link the issue if there is one.

## How
Only the decisions a reviewer needs to know. Not a list of files.

## How to test
1. Exact steps
2. What you should see

## Risks
Database changes, new environment variables, breaking changes. "None" if there are none.
```

## 4. Rules

- Describe what the diff does, not what the commit messages promise.
- If you do not know why the change was made, ask. Do not invent a reason.
- Write "tests pass" only if you ran them and they passed.
- For a change on the screen, remind the user to add before and after screenshots.
- If the change is very big, suggest how to split it.

Show the text to the user first. Push the branch or open the pull request **only after they say yes**.
