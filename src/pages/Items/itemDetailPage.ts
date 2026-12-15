import { type Page, expect } from "@playwright/test";
import { ItemDetailPageLocators } from "./locators/itemDetailPageLocators";

export class ItemDetailPage {
  page: Page;
  locators: ItemDetailPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new ItemDetailPageLocators(page);
  }

  async expectLoaded(itemName: string) {
    await expect(this.locators.heading(itemName)).toBeVisible();
  }

  async readDetail(label: string): Promise<string> {
    return (await this.locators.detailValue(label).innerText()).trim();
  }

  async clickEdit() {
    await this.locators.editButton().click();
  }
}
