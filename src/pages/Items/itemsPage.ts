import { type Page, expect } from "@playwright/test";
import { ItemsPageLocators } from "./locators/itemsPageLocators";

export class ItemsPage {
  page: Page;
  locators: ItemsPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new ItemsPageLocators(page);
  }

  async goto() {
    await this.page.goto("/items/inventory");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async clickCreateItem() {
    await this.locators.createItemButton().click();
  }

  async search(term: string) {
    await this.locators.searchInput().fill(term);
  }

  async openItem(name: string) {
    await this.locators.rowByItemName(name).click();
  }

  async expectRowVisible(name: string) {
    await expect(this.locators.rowByItemName(name)).toBeVisible();
  }

  async readSalePriceFor(name: string): Promise<string> {
    const row = this.locators.rowByItemName(name);
    return (await row.locator("td").nth(3).innerText()).trim();
  }
}
