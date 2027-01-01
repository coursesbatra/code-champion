---
name: playwright-test-review
description: Reviews Playwright end-to-end tests for flaky waits, weak locators, missing awaits, tests that depend on each other and missing scenarios, then reports findings with fixes. Use when the user asks to review Playwright tests or spec files, or wants to know why their tests are flaky.
---

# Playwright Test Code Review

Good tests fail when the app is broken, and **only** then. Look for tests that fail for no reason, and for tests that
can never fail. Report first: change files only when the user asks.

## 1. Read

- `playwright.config.ts`: `testDir`, `baseURL`, `retries`, `trace`, `projects`, `webServer`.
- The spec files to review (named by the user, or changed in git, or all of them).
- The page objects, fixtures and test data they use, and the app code for the tested feature.

## 2. Check

### Waiting (the most common cause of flaky tests)
- Every action and every `expect(locator)` has `await`.
- No `waitForTimeout()`. Wait for something the user sees.
- Use assertions that retry:

```ts
// ❌ Checks once, maybe too early
expect(await page.getByRole("alert").isVisible()).toBe(true);

// ✅ Tries again until it is true or the time is up
await expect(page.getByRole("alert")).toBeVisible();
```

- `waitForResponse()` is started **before** the click that sends the request.

### Locators
- Best first: `getByRole`, `getByLabel`, `getByText`, then `getByTestId`. Avoid CSS classes and XPath.
- `.first()` or `.nth()` often hides a locator that matches too much. Make it more exact.

### Independent tests
- A test passes alone, in any order and in parallel. No shared variables that one test fills for the next one.
- Each test creates its own data. Data on a shared server has unique names.
- Logins are reused with `storageState`, not repeated through the page in every test.

### Value
- Every test has an assertion that would fail if the feature broke.
- The name describes behaviour: "shows an error for an empty title", not "test 3".
- Tests check what users see, not React state or internal functions.
- Services you do not own (payments, email) are mocked with `page.route()`. Your own main flow is not mocked away.

### Structure
- Locators are in page objects, set-up is in fixtures, test data is not copied between files.
- No `test.only`, no `test.skip` without a reason, no real passwords in the code.

### Missing scenarios
Compare the tests with the feature: errors, empty states, limits, page refresh, permissions.

## 3. Prove it

If the app can run here, run the tests. For a test that looks flaky:

```
npx playwright test path/to/file.spec.ts --repeat-each=10
```

Check first that the tests point to a local or test server. **Never run them against production.**
Say clearly what you ran, and what you only read.

## 4. Report

```
## Playwright review: <files>

**Result:** <passed / failed / not run, and why>
**What is good:** ...

### 🔴 Flaky or false tests
1. **<Problem>**: `specs/login.spec.ts:18`
   Why it fails (or can never fail): ...
   Fix: <code>

### 🟡 Hard to maintain
### 🧪 Missing scenarios
```

Never suggest more retries, a longer timeout or a deleted test as the fix. Find the cause.
