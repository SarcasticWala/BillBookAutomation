import { type Page, expect } from "@playwright/test";
import { InvoiceDetailPageLocators } from "./locators/invoiceDetailPageLocators";

export class InvoiceDetailPage {
  page: Page;
  locators: InvoiceDetailPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new InvoiceDetailPageLocators(page);
  }

  async expectLoaded(invoiceNo: string) {
    await expect(this.locators.heading(invoiceNo)).toBeVisible();
  }

  async readRow(label: string): Promise<string> {
    return (await this.locators.rowValue(label).innerText()).trim();
  }

  async expectStatus(status: string) {
    await expect(this.locators.statusBadge()).toHaveText(status);
  }
}
