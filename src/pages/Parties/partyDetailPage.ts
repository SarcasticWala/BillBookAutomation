import { type Page, expect } from "@playwright/test";
import { PartyDetailPageLocators } from "./locators/partyDetailPageLocators";

export class PartyDetailPage {
  page: Page;
  locators: PartyDetailPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new PartyDetailPageLocators(page);
  }

  async expectLoaded(partyName: string) {
    await expect(this.locators.heading(partyName)).toBeVisible();
  }

  async readDetail(label: string): Promise<string> {
    return (await this.locators.detailValue(label).innerText()).trim();
  }

  async clickEditParty() {
    await this.locators.editPartyButton().click();
  }

  async deleteParty() {
    this.page.once("dialog", (dialog) => dialog.accept());
    await this.locators.deletePartyButton().click();
  }
}
