import { type Page, expect } from "@playwright/test";
import { PaymentInPageLocators } from "./locators/paymentInPageLocators";

export class PaymentInPage {
  page: Page;
  locators: PaymentInPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new PaymentInPageLocators(page);
  }

  async goto() {
    await this.page.goto("/sales/paymentin");
  }

  async clickCreatePaymentIn() {
    await this.locators.createPaymentInButton().click();
    await expect(this.page).toHaveURL(/\/sales\/paymentin\/create$/);
  }

  /** Records a payment-in for an existing party and waits for the
   * list-redirect + success toast (PaymentForm.tsx's handleSubmit). */
  async recordPayment(partyName: string, amount: number) {
    await expect(this.locators.partyOption(partyName)).toHaveCount(1);
    await this.locators.partySelect().selectOption({ label: partyName });
    await this.locators.amountInput().fill(String(amount));
    await this.locators.saveButton().click();
    await expect(this.locators.successToast()).toBeVisible();
    await expect(this.page).toHaveURL(/\/sales\/paymentin$/);
  }

  async expectPaymentListed(partyName: string, amount: number) {
    const amountText = `₹${amount.toLocaleString("en-IN")}`;
    const row = this.locators.paymentListRow(partyName);
    await expect(row).toBeVisible();
    await expect(row).toContainText(amountText);
  }

  /** Navigates to /parties, searches for the party by name and asserts its
   * running balance (PartiesTable.tsx's signed "+/- ₹N" format). */
  async expectPartyBalance(partyName: string, expectedBalance: number) {
    await this.page.goto("/parties");
    await this.locators.partiesSearchInput().fill(partyName);
    const sign = expectedBalance >= 0 ? "+" : "-";
    const expectedText = `${sign} ₹${Math.abs(expectedBalance).toLocaleString("en-IN")}`;
    await expect(this.locators.partyBalanceCell(partyName)).toHaveText(expectedText);
  }

  /** Reads the Dashboard's "To Collect" KPI tile as a number. */
  async getDashboardToCollect(): Promise<number> {
    await this.page.goto("/dashboard");
    const value = this.locators.dashboardToCollectValue();
    await expect(value).toBeVisible();
    const text = (await value.innerText()).trim();
    return Number(text.replace(/[^0-9.-]/g, ""));
  }

  async expectDashboardToCollectDecreasedBy(previousValue: number, amount: number) {
    const current = await this.getDashboardToCollect();
    expect(current).toBe(previousValue - amount);
  }
}
