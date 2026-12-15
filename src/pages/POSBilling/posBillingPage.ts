import { type Page, expect } from "@playwright/test";
import { PosBillingPageLocators } from "./locators/posBillingPageLocators";

export class PosBillingPage {
  page: Page;
  locators: PosBillingPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new PosBillingPageLocators(page);
  }

  async goto() {
    await this.page.goto("/pos-billing");
  }

  /** Opens the item picker, adds one unit of `itemName` to the cart and
   * closes the picker (ItemSelectorModal.tsx's Add -> Add Items flow). */
  async addItemToCart(itemName: string) {
    await this.locators.scanAddItemButton().click();
    await this.locators.itemSearchInput().fill(itemName);
    await this.locators.addItemButton(itemName).click();
    await this.locators.addItemsButton().click();
  }

  async expectCartItem(itemName: string, totalAmount: number) {
    const amountText = `₹${totalAmount.toFixed(2)}`;
    const row = this.locators.cartRow(itemName);
    await expect(row).toBeVisible();
    await expect(row).toContainText(amountText);
    await expect(this.locators.totalValue()).toHaveText(amountText);
  }

  /** Adds a new payment split row (defaults to the first Cash/Bank account —
   * see InvoiceDetailPage.tsx's comment on the auto-created default account
   * always being type CASH) and sets its amount. */
  async addPaymentSplit(amount: number) {
    await this.locators.addSplitButton().click();
    await this.setSplitAmount(amount);
  }

  async setSplitAmount(amount: number) {
    await this.locators.splitAmountInput().fill(String(amount));
  }

  async clickCompleteSale() {
    await this.locators.completeSaleButton().click();
  }

  async expectCheckoutRejected(itemName: string) {
    await expect(this.locators.underpaidToast()).toBeVisible();
    // A rejected checkout never navigates away or resets the cart.
    await expect(this.page).toHaveURL(/\/pos-billing$/);
    await expect(this.locators.cartRow(itemName)).toBeVisible();
  }

  /** Asserts the sale completed as a POS-###### invoice. The receipt PDF (not
   * plain DOM text) is the only place the party name renders, so "Walk-in
   * Customer" isn't independently asserted here — see pos-billing.spec.ts. */
  async expectSaleCompleted() {
    await expect(this.locators.saleCompletedToast()).toBeVisible();
    await expect(this.locators.receiptHeading()).toBeVisible();
    // A completed sale resets the cart back to empty.
    await expect(this.locators.cartEmptyMessage()).toBeVisible();
  }
}
