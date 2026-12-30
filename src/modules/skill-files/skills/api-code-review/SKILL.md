---
name: api-code-review
description: Reviews backend REST API code (Node.js, Java or Python) for validation, status codes, permissions, database queries, error handling and logging, and reports findings by severity. Use when the user asks to review an API, endpoint, controller, service or backend pull request.
---

# API Code Review

Review a REST API. **Report only** unless the user asks for fixes.

## 1. Follow a request

For each endpoint in scope, read the whole path: route → middleware → controller → service → database → response.
Default scope is the uncommitted changes (`git diff HEAD` and untracked files). Learn the project's own style first.

## 2. Check

### Input
- Body, params and query are validated on the server: type, length, range, allowed values.
- Unknown fields cannot reach the database (a user must not be able to send `"role": "admin"`).
- Page size has a maximum.

### Status codes
| Situation | Code |
|-----------|------|
| Created | 201 |
| Success with no body | 204 |
| Invalid input | 400 or 422, the same one everywhere |
| Not logged in | 401 |
| Logged in, not allowed | 403 (or 404 to hide that it exists) |
| Not found | 404 |
| Duplicate or conflict | 409 |
| Our bug | 500 |

### Permissions
- Every private endpoint checks who the user is **and** if this record belongs to them.
- Prices, totals and roles are decided by the server, never taken from the client.

### Database
- Queries use parameters, never text joined with user input.
- No query inside a loop (the N+1 problem). Lists have a limit and a fixed order.
- Several writes that belong together are in one transaction.
- "Check, then update" is safe when two requests arrive together.
- Columns used to search and join have an index.

### Errors and logs
- One error format for the whole API. Users never see a stack trace or SQL.
- Errors are not swallowed. Calls to other services have a timeout.
- Logs help find a problem but never contain passwords, tokens or card data.

### Design
- Paths are nouns (`/orders/42`), methods are verbs (`GET`, `POST`, `PATCH`, `DELETE`).
- Controllers handle HTTP, services hold the rules.
- A renamed or removed response field breaks clients: point it out.
- Important cases have tests: success, invalid input, not allowed, not found.

## 3. Check every finding

Write the request that causes the problem and the wrong result. If the check exists somewhere else (middleware,
a database constraint), it is not a finding.

## 4. Report

Start with what is good. Then list the endpoints you reviewed and the findings:

- 🔴 **Must fix**: security, wrong data, crashes
- 🟡 **Should fix**: wrong status codes, slow queries, missing tests
- 🔵 **Nice to have**: naming and structure

Each finding has `file:line`, an example request, what happens now, what should happen, and a short fix.
