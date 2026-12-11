import { test as base } from "@playwright/test";
import { HomePage } from "../pages/HomePage";

type PageFixtures = {
  homePage: HomePage;
};

/** Import `test` and `expect` from here so specs get page objects injected. */
export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});

export { expect } from "@playwright/test";
