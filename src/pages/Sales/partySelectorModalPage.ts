import { type Page, expect } from "@playwright/test";
import { PartySelectorModalLocators } from "./locators/partySelectorModalLocators";

export class PartySelectorModalPage {
  page: Page;
  locators: PartySelectorModalLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new PartySelectorModalLocators(page);
  }

  async selectExisting(name: string) {
    await this.locators.searchInput().fill(name);
    await expect(this.locators.partyOption(name)).toBeVisible();
    await this.locators.partyOption(name).click();
  }

  async createAndSelect(name: string) {
    await this.locators.searchInput().fill(name);
    await this.locators.createNewPartyOption(name).click();
  }
}
