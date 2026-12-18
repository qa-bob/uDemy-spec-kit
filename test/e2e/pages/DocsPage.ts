import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

/** The Docs tab (top navigation link) and the docs pages it opens. */
export class DocsPage extends BasePage {
  readonly docsTab: Locator;
  readonly sidebar: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    super(page, "/docs/intro");
    this.docsTab = page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Docs" });
    this.sidebar = page.getByRole("complementary").getByRole("navigation", { name: "Docs sidebar" });
    this.searchButton = page.getByRole("button", { name: "Search" });
  }

  async openFromHome(): Promise<void> {
    await this.page.goto("/");
    await this.docsTab.click();
  }

  sidebarLink(name: string | RegExp): Locator {
    return this.sidebar.getByRole("link", { name });
  }
}
