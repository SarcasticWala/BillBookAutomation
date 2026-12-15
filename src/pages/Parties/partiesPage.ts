import { type Page, expect } from "@playwright/test";
import { PartiesPageLocators } from "./locators/partiesPageLocators";

export class PartiesPage {
  page: Page;
  locators: PartiesPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new PartiesPageLocators(page);
  }

  async goto() {
    await this.page.goto("/parties");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async clickCreateParty() {
    await this.locators.createPartyButton().click();
  }

  async search(term: string) {
    await this.locators.searchInput().fill(term);
  }

  async openParty(name: string) {
    await this.locators.rowByPartyName(name).click();
  }

  async readStats(): Promise<{ count: string; toCollect: string; toPay: string }> {
    return {
      count: (await this.locators.allPartiesCount().innerText()).trim(),
      toCollect: (await this.locators.toCollectTotal().innerText()).trim(),
      toPay: (await this.locators.toPayTotal().innerText()).trim(),
    };
  }

  async readBalanceFor(name: string): Promise<string> {
    const row = this.locators.rowByPartyName(name);
    return (await row.locator("td").nth(4).innerText()).trim();
  }

  // Deletes via the row's "..." menu, accepting the window.confirm() dialog
  // PartiesTable.tsx's handleDelete raises before calling the API.
  async deleteParty(name: string) {
    const row = this.locators.rowByPartyName(name);
    await this.locators.rowActionsMenuButton(row).click();
    this.page.once("dialog", (dialog) => dialog.accept());
    await this.locators.deleteMenuItem().click();
  }

  // PARTY-TC-010: dismissing the window.confirm() must leave the party intact.
  async dismissDeleteConfirmation(name: string) {
    const row = this.locators.rowByPartyName(name);
    await this.locators.rowActionsMenuButton(row).click();
    this.page.once("dialog", (dialog) => dialog.dismiss());
    await this.locators.deleteMenuItem().click();
  }

  async expectRowVisible(name: string) {
    await expect(this.locators.rowByPartyName(name)).toBeVisible();
  }

  async expectRowNotVisible(name: string) {
    await expect(this.locators.rowByPartyName(name)).toHaveCount(0);
  }

  async expectDeleted() {
    await expect(this.locators.successToast(/party deleted/i)).toBeVisible();
  }
}
