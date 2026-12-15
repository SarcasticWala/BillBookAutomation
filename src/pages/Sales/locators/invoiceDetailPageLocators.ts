import { type Page, type Locator } from "@playwright/test";

export class InvoiceDetailPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(invoiceNo: string): Locator {
    return this.page.getByRole("heading", { name: `Invoice #${invoiceNo}`, exact: true });
  }

  statusBadge(): Locator {
    return this.page.locator(".rounded-full").filter({ hasText: /^(PAID|PARTIAL|UNPAID|VOID)$/ });
  }

  // Row renders `<span>{label}</span>` followed by a sibling value span (a
  // plain CSS adjacent sibling combinator reaches it, no xpath needed).
  rowValue(label: string): Locator {
    return this.page.locator(`span:text-is("${label}") + span`);
  }
}
