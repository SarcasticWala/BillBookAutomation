import { type Page, type Locator } from "@playwright/test";

export class PartySelectorModalLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  searchInput(): Locator {
    return this.page.getByPlaceholder("Search by name or mobile…");
  }

  createNewPartyOption(name: string): Locator {
    return this.page.getByRole("button", { name: `Create "${name}" as new party`, exact: true });
  }

  partyOption(name: string): Locator {
    return this.page.getByText(name, { exact: true }).first();
  }

  closeButton(): Locator {
    return this.page.getByRole("button", { name: "Close", exact: true });
  }
}
