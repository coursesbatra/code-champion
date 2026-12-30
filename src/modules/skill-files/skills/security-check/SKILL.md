---
name: security-check
description: Checks your own web application's code for common security problems such as leaked secrets, injection, broken access control, unsafe login and vulnerable packages, and explains how to fix each one. Use when the user wants a security check of their project before a release or a pull request.
---

# Security Check

Find common security problems in the user's own project by **reading the code**. Do not attack running systems, do not
test other people's sites, and do not change files unless asked.

## 1. Understand the app

What data does it store? Who can log in, and with which roles? Where does outside data come in (forms, URLs, uploads,
webhooks)? Start with the code that handles logins, money and personal data.

## 2. Check

| Area | Look for |
|------|----------|
| Secrets | Keys, passwords or tokens in code or in git. `.env` missing from `.gitignore`. Secrets in frontend code. |
| Access control | Endpoints without a login check. A user who can open another user's record by changing the id. Admin rules only in the frontend. |
| Injection | SQL, shell commands or file paths built from user input |
| XSS | `dangerouslySetInnerHTML`, `innerHTML`, `v-html` or `bypassSecurityTrust...` with user content |
| Login | Passwords not hashed with bcrypt, scrypt or Argon2. No rate limit. Tokens that never expire. |
| Cookies | Session cookies without `httpOnly`, `secure` and `sameSite`. No CSRF protection when cookies are used. |
| CORS | Any origin allowed together with credentials |
| Uploads | No limit on type or size. The user's file name used as the path. |
| Server requests | The server opens a URL given by the user (SSRF) |
| Errors and logs | Stack traces shown to users. Passwords or tokens in logs. |
| Packages | Known problems: `npm audit`, `pip-audit`, or the project's own tool |

To look for secrets in git history, use `git log -S` with a known pattern. **Never print a full secret**: show the
first 4 characters and the file only.

## 3. Check every finding

Follow the data from where it enters to where it is dangerous. If something on the way already makes it safe, drop the
finding. A problem in a package matters more if the app really uses the affected part: say so.

## 4. Report

```
## Security check: <project>

| # | Severity | Problem | Where |
|---|----------|---------|-------|

### 1. <Problem> (Critical / High / Medium / Low)
Where: `file:line`
What could happen: <one or two simple sentences>
Fix: <code>
How to check the fix: ...

### What I did not check
```

If a secret was committed, tell the user to **replace it at the provider first**. Deleting the line is not enough,
because it stays in the git history.

A clean report does not prove that the app is secure. Say this at the end.
