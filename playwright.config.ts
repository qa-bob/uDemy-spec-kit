import { defineConfig, devices } from "@playwright/test";

// Load .env if present (Node 20.12+). .env is git-ignored; see .env.example.
try {
  process.loadEnvFile();
} catch {
  // no .env file — fall back to defaults / CI environment
}

const isCI = !!process.env.CI;
const AUTH_FILE = "test/e2e/.auth/user.json";

export default defineConfig({
  testDir: "test/e2e",
  testMatch: "**/*.spec.ts",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["junit", { outputFile: "test-results/junit-e2e.xml" }],
  ],

  use: {
    baseURL: process.env.BASE_URL ?? "https://playwright.dev",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    testIdAttribute: "data-testid",
  },

  projects: [
    // Logs in once and saves session state for the browser projects
    { name: "setup", testMatch: /.*\.setup\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], storageState: AUTH_FILE },
      dependencies: ["setup"],
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"], storageState: AUTH_FILE },
      dependencies: ["setup"],
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"], storageState: AUTH_FILE },
      dependencies: ["setup"],
    },
  ],
});
