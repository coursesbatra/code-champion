---
name: playwright-test-generator
description: Writes Playwright end-to-end tests for an existing web app, with page objects, fixtures and test data in separate folders, and runs them until they are reliable. Use when the user wants to add Playwright tests to a page, feature or user flow.
---

# Playwright Test Generator

Write tests that use the app like a real person does.

## 1. Plan first

1. Read the feature's code and open the page if you can. Note the real button names, labels and messages.
2. Read the existing tests and `playwright.config.ts`. If the project has a style, follow it.
3. Show the user a short list of scenarios and wait for their OK:
   - the main flow
   - invalid input and error messages
   - empty state and limits
   - page refresh, and permissions if there is a login

## 2. Set up (only if Playwright is missing)

Ask before installing. Then:

```
npm install -D @playwright/test
npx playwright install chromium
```

In `playwright.config.ts` set `testDir`, `baseURL`, `trace: "retain-on-failure"` and a `webServer` that starts the app.
Add `test-results` and `playwright-report` to `.gitignore`.

## 3. Structure

```
e2e/
├── pages/        # Page objects: the only place with locators
├── specs/        # One file per feature
├── stubs/        # Test data and fake API answers
└── utils/
    ├── constants.ts
    └── fixtures.ts
```

## 4. Rules

- Locators: `getByRole`, `getByLabel`, `getByText`. Use `getByTestId` only if nothing else works.
- Assertions retry by themselves: `await expect(locator).toBeVisible()`. Never `waitForTimeout()`.
- Each test creates its own data and can run alone.
- The test name says what the user gets: "shows an error for a wrong password".
- Mock only services you do not own, with `page.route()`.
- Passwords for test users come from environment variables.
- Use a local or test server, **never production**.

## 5. Verify

1. Run the new tests in one browser.
2. Run them with `--repeat-each=5` to find flaky ones.
3. Prove that they can fail: break one expected value, see the test fail, then change it back.
4. Run the full suite.

If a test fails because the **app** has a bug, do not change the test to make it pass. Show the bug to the user.

Finish with: the files created, the scenarios covered, the real test result, and what is still not tested.
