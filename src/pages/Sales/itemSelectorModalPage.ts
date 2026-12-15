import { type Page, expect } from "@playwright/test";
import { ItemSelectorModalLocators } from "./locators/itemSelectorModalLocators";

export class ItemSelectorModalPage {
  page: Page;
  locators: ItemSelectorModalLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new ItemSelectorModalLocators(page);
  }

  async expectOpen() {
    await expect(this.locators.dialogHeading()).toBeVisible();
  }

  async addItem(name: string) {
    await this.locators.searchInput().fill(name);
    await expect(this.locators.addButtonForItem(name)).toBeVisible();
    await this.locators.addButtonForItem(name).click();
  }

  async confirmSelection() {
    await this.locators.addItemsButton().click();
  }
}
