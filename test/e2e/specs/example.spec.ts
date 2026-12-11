import { expect, test } from "../fixtures";

test.describe("Home page", () => {
  test("has the expected title", async ({ homePage, page }) => {
    await homePage.goto();
    await expect(page).toHaveTitle(/Playwright/);
  });

  test("Get started link opens the installation docs", async ({ homePage }) => {
    await homePage.goto();
    await homePage.getStarted();
    await expect(homePage.heading("Installation")).toBeVisible();
  });
});
