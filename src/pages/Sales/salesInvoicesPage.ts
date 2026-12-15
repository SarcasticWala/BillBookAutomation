import { type Page, expect } from "@playwright/test";
import { SalesInvoicesPageLocators } from "./locators/salesInvoicesPageLocators";

export class SalesInvoicesPage {
  page: Page;
  locators: SalesInvoicesPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new SalesInvoicesPageLocators(page);
  }

  async goto() {
    await this.page.goto("/sales/invoices");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async clickCreateInvoice() {
    await this.locators.createInvoiceButton().click();
  }

  async search(term: string) {
    await this.locators.searchInput().fill(term);
  }

  async expectRowVisible(invoiceNo: string) {
    await expect(this.locators.rowByInvoiceNo(invoiceNo)).toBeVisible();
  }

  async openInvoiceDetail(invoiceNo: string) {
    const row = this.locators.rowByInvoiceNo(invoiceNo);
    await this.locators.rowActionsMenuButton(row).click();
    await this.locators.viewDetailsMenuItem().click();
  }

  async editInvoice(invoiceNo: string) {
    const row = this.locators.rowByInvoiceNo(invoiceNo);
    await this.locators.rowActionsMenuButton(row).click();
    await this.locators.editMenuItem().click();
  }

  // Void raises a window.confirm() PartiesTable/SaleTable both use.
  async voidInvoice(invoiceNo: string) {
    const row = this.locators.rowByInvoiceNo(invoiceNo);
    await this.locators.rowActionsMenuButton(row).click();
    this.page.once("dialog", (dialog) => dialog.accept());
    await this.locators.voidMenuItem().click();
  }

  async openRowActionsMenu(invoiceNo: string) {
    const row = this.locators.rowByInvoiceNo(invoiceNo);
    await this.locators.rowActionsMenuButton(row).click();
  }

  async expectVoided() {
    await expect(this.locators.successToast(/invoice voided/i)).toBeVisible();
  }

  async readStatusFor(invoiceNo: string): Promise<string> {
    return (await this.locators.rowByInvoiceNo(invoiceNo).locator("td").nth(5).innerText()).trim();
  }
}
