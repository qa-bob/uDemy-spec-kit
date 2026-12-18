import { expect, test } from "../fixtures";

test.describe("Docs tab", () => {
  test("opens the Installation page from the top navigation", async ({ docsPage, page }) => {
    await docsPage.openFromHome();
    await expect(page).toHaveURL(/\/docs\/intro$/);
    await expect(docsPage.heading("Installation")).toBeVisible();
  });

  test("Installation section loads with its content", async ({ docsPage, page }) => {
    await docsPage.goto();
    await expect(page).toHaveURL(/\/docs\/intro$/);
    await expect(page.getByRole("heading", { level: 1, name: "Installation" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Introduction" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Installing Playwright" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "System requirements" })).toBeVisible();
    await expect(docsPage.sidebarLink("Installation")).toHaveAttribute("aria-current", "page");
  });

  test("is marked as the active tab on a docs page", async ({ docsPage }) => {
    await docsPage.goto();
    await expect(docsPage.docsTab).toHaveAttribute("aria-current", "page");
  });

  test("shows the docs sidebar with the Getting Started section", async ({ docsPage }) => {
    await docsPage.goto();
    await expect(docsPage.sidebarLink("Installation")).toBeVisible();
    await expect(docsPage.sidebarLink("Writing tests")).toBeVisible();
  });

  test("sidebar navigation opens the Writing tests page", async ({ docsPage, page }) => {
    await docsPage.goto();
    await docsPage.sidebarLink("Writing tests").click();
    await expect(page).toHaveURL(/\/docs\/writing-tests$/);
    await expect(docsPage.heading("Writing tests")).toBeVisible();
  });

  test("exposes the search button", async ({ docsPage }) => {
    await docsPage.goto();
    await expect(docsPage.searchButton).toBeVisible();
  });
});
