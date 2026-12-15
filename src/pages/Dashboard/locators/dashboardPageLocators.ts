import { type Page, type Locator } from "@playwright/test";

export class DashboardPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: "Dashboard", exact: true });
  }

  headerBookDemoButton(): Locator {
    return this.page.getByRole("button", { name: "Book Demo", exact: true });
  }

  // DEF-009: these 4 icon buttons now carry an aria-label (Notifications /
  // Announcements / Referral rewards / Team).
  headerIconButton(label: string): Locator {
    return this.page.getByRole("button", { name: label, exact: true });
  }

  headerIconButtons(): Locator {
    return this.page.locator('button[aria-label]').filter({
      has: this.page.locator("svg"),
    });
  }

  // CSS has no parent-axis selector, so the KPI label's own wrapping <div>
  // (which also holds the amount) is reached via an xpath "go to parent".
  private tileFor(label: string): Locator {
    return this.page.getByText(label, { exact: true }).locator("xpath=..");
  }

  toCollectAmount(): Locator {
    return this.tileFor("To Collect").locator("p.text-2xl");
  }

  toPayAmount(): Locator {
    return this.tileFor("To Pay").locator("p.text-2xl");
  }

  cashBankAmount(): Locator {
    return this.tileFor("Cash + Bank Balance").locator("p.text-2xl");
  }

  latestTransactionsHeading(): Locator {
    return this.page.getByRole("heading", { name: "Latest Transactions" });
  }

  latestTransactionsCount(): Locator {
    return this.page.getByText(/^\d+ recent$/);
  }

  transactionRows(): Locator {
    return this.page.locator(".grid-cols-5").filter({ hasText: /\d{2} \w{3} \d{4}/ });
  }
}
