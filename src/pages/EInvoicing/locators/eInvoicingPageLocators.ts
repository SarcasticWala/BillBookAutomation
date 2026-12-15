import { type Page, type Locator } from "@playwright/test";

/** Locators for GST e-Invoicing eligibility (pages/dashboard/EInvoicing/EInvoicing.tsx,
 * at /e-invoicing), the sale-invoice detail page's "GST e-Invoice" section
 * (components/invoices/InvoiceDetailPage.tsx) and the Settings GSTIN field
 * (pages/dashboard/Settings/Settings.tsx) that EINV-TC-001 clears to prove
 * enabling e-invoicing is refused without a business GSTIN. */
export class EInvoicingPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ---- /e-invoicing ----
  toggleEInvoicingButton(): Locator {
    return this.page.getByRole("button", { name: /^(Enable|Disable) e-Invoicing$/ });
  }

  missingGstinWarning(): Locator {
    return this.page.getByText("No business GSTIN on file — add one in Settings before enabling.");
  }

  // ---- Sale invoice detail (/sales/invoice/:id) ----
  eInvoiceStatusBadge(): Locator {
    return this.page.getByText("NOT APPLICABLE", { exact: true });
  }

  irnText(): Locator {
    return this.page.getByText(/^IRN:/);
  }

  generateEInvoiceButton(): Locator {
    return this.page.getByRole("button", { name: "Generate e-Invoice" });
  }

  // ---- /settings ----
  gstinInput(): Locator {
    return this.page.getByPlaceholder("22AAAAA0000A1Z5");
  }

  saveChangesButton(): Locator {
    return this.page.getByRole("button", { name: "Save Changes", exact: true });
  }

  profileSavedToast(): Locator {
    return this.page.getByText("Profile updated successfully", { exact: true });
  }
}
