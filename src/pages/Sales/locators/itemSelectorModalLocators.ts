import { type Page, type Locator } from "@playwright/test";

export class ItemSelectorModalLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  dialogHeading(): Locator {
    return this.page.getByRole("heading", { name: "Select Items", exact: true });
  }

  searchInput(): Locator {
    return this.page.getByPlaceholder("Search items...");
  }

  itemRow(name: string): Locator {
    return this.page.locator("li").filter({ hasText: name });
  }

  addButtonForItem(name: string): Locator {
    return this.itemRow(name).getByRole("button", { name: "Add", exact: true });
  }

  addItemsButton(): Locator {
    return this.page.getByRole("button", { name: "Add Items", exact: true });
  }

  noItemsFoundMessage(): Locator {
    return this.page.getByText("No items found", { exact: true });
  }
}
