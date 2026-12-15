import { type Page, expect } from "@playwright/test";
import { ReportsPageLocators } from "./locators/reportsPageLocators";

export class ReportsPage {
  page: Page;
  locators: ReportsPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new ReportsPageLocators(page);
  }

  async goto() {
    await this.page.goto("/reports");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async openReport(name: string) {
    await this.locators.reportLink(name).click();
  }

  async expectDetailOpen(title: string) {
    await expect(this.locators.detailHeading(title)).toBeVisible();
  }

  async expectComingSoon(name: string) {
    await expect(this.locators.comingSoonToast(name)).toBeVisible();
    await this.expectLoaded();
  }

  async expectOnReportsList() {
    await expect(this.page).toHaveURL(/\/reports$/);
    await this.expectLoaded();
  }

  async readStatValue(label: string): Promise<string> {
    return (await this.locators.statCardValue(label).innerText()).trim();
  }

  async setRangeFilter(filter: string) {
    await this.locators.rangeFilterSelect().selectOption(filter);
  }

  async readOutstandingFor(partyName: string): Promise<string> {
    const row = this.locators.rowByText(partyName);
    const cells = row.locator("td");
    return (await cells.nth(2).innerText()).trim();
  }

  async reload() {
    await this.page.reload();
  }
}
