import { type Page, expect } from "@playwright/test";
import { EInvoicingPageLocators } from "./locators/eInvoicingPageLocators";

export class EInvoicingPage {
  page: Page;
  locators: EInvoicingPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new EInvoicingPageLocators(page);
  }

  async goto() {
    await this.page.goto("/e-invoicing");
  }

  async gotoInvoiceDetail(invoiceId: string) {
    await this.page.goto(`/sales/invoice/${invoiceId}`);
  }

  /** PAY/EINV-TC-001 validation 1: a B2C invoice (its party has no GSTIN) is
   * never e-invoiced — its status stays NOT_APPLICABLE and no IRN exists. */
  async expectInvoiceNotApplicableForEInvoicing() {
    await expect(this.locators.eInvoiceStatusBadge()).toBeVisible();
    await expect(this.locators.irnText()).toHaveCount(0);
  }

  async gotoSettings() {
    await this.page.goto("/settings");
  }

  async getCurrentGstin(): Promise<string> {
    await this.gotoSettings();
    return this.locators.gstinInput().inputValue();
  }

  /** Sets (or clears, with "") the business GSTIN from /settings and waits
   * for the save to land back on /dashboard (Settings.tsx's handleSubmit). */
  async setBusinessGstin(gstin: string) {
    await this.locators.gstinInput().fill(gstin);
    await this.locators.saveChangesButton().click();
    await expect(this.locators.profileSavedToast()).toBeVisible();
    await expect(this.page).toHaveURL(/\/dashboard$/);
  }

  /** EINV-TC-001 validation 2: with no business GSTIN on file, enabling
   * e-invoicing is refused — the toggle is disabled and a message tells the
   * user to add one in Settings first. */
  async expectEnablingRefusedWithoutGstin() {
    await expect(this.locators.missingGstinWarning()).toBeVisible();
    await expect(this.locators.toggleEInvoicingButton()).toBeDisabled();
  }
}
