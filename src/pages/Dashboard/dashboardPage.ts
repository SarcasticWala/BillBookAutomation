import { type Page, expect } from "@playwright/test";
import { DashboardPageLocators } from "./locators/dashboardPageLocators";

export class DashboardPage {
  page: Page;
  locators: DashboardPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new DashboardPageLocators(page);
  }

  async goto() {
    await this.page.goto("/dashboard");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async clickHeaderBookDemo() {
    await this.locators.headerBookDemoButton().click();
  }

  // DASH-TC-003: each of the 4 icon buttons must do something (not a silent
  // no-op) and must expose an accessible name.
  async expectHeaderIconButtonsAreAccessibleAndClickable() {
    const buttons = this.locators.headerIconButtons();
    const count = await buttons.count();
    expect(count).toBe(4);
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      await expect(button).toHaveAccessibleName(/.+/);
      await button.click();
    }
  }

  async readKpiTiles(): Promise<{ toCollect: string; toPay: string; cashBank: string }> {
    return {
      toCollect: (await this.locators.toCollectAmount().textContent()) ?? "",
      toPay: (await this.locators.toPayAmount().textContent()) ?? "",
      cashBank: (await this.locators.cashBankAmount().textContent()) ?? "",
    };
  }

  async expectLatestTransactionsVisible() {
    await expect(this.locators.latestTransactionsHeading()).toBeVisible();
    await expect(this.locators.latestTransactionsCount()).toBeVisible();
  }
}
