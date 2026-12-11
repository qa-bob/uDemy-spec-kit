import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

/** Example page object for the default BASE_URL (playwright.dev). */
export class HomePage extends BasePage {
  readonly getStartedLink: Locator;

  constructor(page: Page) {
    super(page, "/");
    this.getStartedLink = page.getByRole("link", { name: "Get started" });
  }

  async getStarted(): Promise<void> {
    await this.getStartedLink.click();
  }
}
