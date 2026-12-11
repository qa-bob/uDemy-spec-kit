import { test as setup } from "@playwright/test";

const AUTH_FILE = "test/e2e/.auth/user.json";

/**
 * Runs once before the browser projects and saves the logged-in session to
 * test/e2e/.auth/user.json (git-ignored). If no credentials are set in .env,
 * it saves an anonymous session so tests still run.
 */
setup("authenticate", async ({ page }) => {
  const username = process.env.E2E_USERNAME;
  const password = process.env.E2E_PASSWORD;

  if (username && password) {
    // TODO: replace with the real login flow for the app under test
    await page.goto(process.env.LOGIN_PATH ?? "/login");
    await page.getByLabel(/email|username/i).fill(username);
    await page.getByLabel(/password/i).fill(password);
    await page.getByRole("button", { name: /sign in|log in/i }).click();
    await page.waitForLoadState("networkidle");
  }

  await page.context().storageState({ path: AUTH_FILE });
});
