import { type Page, type Locator } from "@playwright/test";

export class ReportsPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: "Reports", exact: true });
  }

  reportLink(name: string): Locator {
    return this.page.getByText(name, { exact: true });
  }

  detailHeading(title: string): Locator {
    return this.page.getByRole("heading", { name: title, exact: true });
  }

  statCardLabel(label: string): Locator {
    return this.page.getByText(label, { exact: true });
  }

  /** StatCard renders label and value as sibling <p>s with no shared test
   * hook; CSS has no "next sibling" combinator for exact text, so xpath is
   * used to climb from the label to its value. */
  statCardValue(label: string): Locator {
    return this.statCardLabel(label).locator("xpath=following-sibling::p[1]");
  }

  comingSoonToast(name: string): Locator {
    return this.page.getByText(`${name} is coming soon`);
  }

  table(): Locator {
    return this.page.getByRole("table");
  }

  tableRows(): Locator {
    return this.table().locator("tbody tr");
  }

  rowByText(text: string): Locator {
    return this.tableRows().filter({ hasText: text });
  }

  rangeFilterSelect(): Locator {
    return this.page.getByRole("combobox").first();
  }
}
