import type { Locator, Page } from "@playwright/test";

/** Shared behavior for all page objects. */
export abstract class BasePage {
  protected constructor(
    readonly page: Page,
    readonly path: string = "/",
  ) {}

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  heading(name: string | RegExp): Locator {
    return this.page.getByRole("heading", { name });
  }
}
