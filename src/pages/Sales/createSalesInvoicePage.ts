import { type Page, expect } from "@playwright/test";
import { CreateSalesInvoicePageLocators } from "./locators/createSalesInvoicePageLocators";
import { PartySelectorModalPage } from "./partySelectorModalPage";
import { ItemSelectorModalPage } from "./itemSelectorModalPage";

export class CreateSalesInvoicePage {
  page: Page;
  locators: CreateSalesInvoicePageLocators;
  partySelector: PartySelectorModalPage;
  itemSelector: ItemSelectorModalPage;

  constructor(page: Page) {
    this.page = page;
    this.locators = new CreateSalesInvoicePageLocators(page);
    this.partySelector = new PartySelectorModalPage(page);
    this.itemSelector = new ItemSelectorModalPage(page);
  }

  async goto() {
    await this.page.goto("/sales/create-invoice");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async pickExistingParty(name: string) {
    await this.locators.addPartyButton().click();
    await this.partySelector.selectExisting(name);
  }

  async addExistingItem(name: string) {
    await this.locators.addItemButton().click();
    await this.itemSelector.expectOpen();
    await this.itemSelector.addItem(name);
    await this.itemSelector.confirmSelection();
  }

  async fillInvoiceDetails(opts: { invoiceNo?: string; invoiceDate?: string; dueDate?: string }) {
    if (opts.invoiceNo !== undefined) await this.locators.invoiceNoInput().fill(opts.invoiceNo);
    if (opts.invoiceDate !== undefined) await this.locators.invoiceDateInput().fill(opts.invoiceDate);
    if (opts.dueDate !== undefined) await this.locators.dueDateInput().fill(opts.dueDate);
  }

  async setReceivedAmount(amount: number) {
    await this.locators.receivedAmountInput().fill(String(amount));
  }

  async setCashOnlineSplit(cash: number, online: number) {
    await this.locators.cashInput().fill(String(cash));
    await this.locators.onlineInput().fill(String(online));
  }

  async checkFullyPaid() {
    await this.locators.fullyPaidCheckbox().check();
  }

  async submit() {
    await this.locators.saveButton().click();
  }

  async clickCancel() {
    await this.locators.cancelButton().click();
  }

  async expectSaved() {
    await expect(this.locators.successToast(/sales invoice created successfully/i)).toBeVisible();
    await expect(this.page).toHaveURL(/\/sales\/invoices$/);
  }

  async expectValidationError(message: string | RegExp) {
    await expect(this.locators.errorToast(message)).toBeVisible();
    await this.expectLoaded();
  }

  async readTotalAmount(): Promise<string> {
    return (await this.locators.totalAmountText().innerText()).trim();
  }

  async readBalanceAmount(): Promise<string> {
    return (await this.locators.balanceAmountText().innerText()).trim();
  }
}
