import { test as base } from "@playwright/test";
import { DocsPage } from "../pages/DocsPage";
import { HomePage } from "../pages/HomePage";

type PageFixtures = {
  homePage: HomePage;
  docsPage: DocsPage;
};

/** Import `test` and `expect` from here so specs get page objects injected. */
export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  docsPage: async ({ page }, use) => {
    await use(new DocsPage(page));
  },
});

export { expect } from "@playwright/test";
