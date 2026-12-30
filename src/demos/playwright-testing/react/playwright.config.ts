import { defineConfig, devices } from "@playwright/test";

// The tests start their own copy of the app on this port,
// so they never open another project that is already running on 5173.
const PORT = 5174;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e/specs",
  fullyParallel: true,
  // On a build server (CI): fail if someone left test.only in the code, and retry twice.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "html",

  use: {
    baseURL: BASE_URL, // page.goto("/") opens this address
    screenshot: "only-on-failure",
    trace: "retain-on-failure", // a step-by-step recording of every failed test
  },

  // Every test runs once in each browser.
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],

  // Playwright starts the app before the tests and stops it afterwards.
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
});
