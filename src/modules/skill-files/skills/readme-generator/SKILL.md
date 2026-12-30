---
name: readme-generator
description: Writes or updates a README for an existing project with a short description, set-up steps, commands, environment variables and folder structure, all checked against the real code. Use when the user wants a README or the current one is missing or out of date.
---

# README Generator

A new teammate should be able to start the project using only the README.

## 1. Collect facts

Read the package file and its scripts, the config files, `.env.example`, the entry point, the routes, the Docker files and
the current README. Everything you write must come from the code. If you cannot find something, ask.

If a README exists, keep what is still correct, and ask before removing a section someone wrote by hand.

## 2. Write, in this order

1. **Name and one sentence**: what it does and for whom
2. **Features**: 3 to 6 short points
3. **Tech stack**: with versions
4. **Before you start**: the tools needed and how to check their versions
5. **Set-up**: numbered steps from `git clone` to the running app, and the address to open
6. **Environment variables**: a table with name, meaning, example and required or not
7. **Commands**: a table of the scripts that really exist
8. **Folder structure**: only the important folders, one line each
9. **Common problems**: only real ones

Leave out sections that do not apply. Add a licence only if the project has a licence file.

## 3. Rules

- Simple words and short sentences. Commands are in code blocks and can be copied.
- Environment variables: names and fake examples only. **Never copy a value from `.env`.**
- No badges, screenshots or links that do not exist.

## 4. Verify

- Every command, path and link in the README exists.
- If the user agrees, follow the set-up steps in a fresh copy of the project and fix what does not work.

Finish by listing what you checked, and anything the user must fill in.
