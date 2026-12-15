import { type Page, type Locator } from "@playwright/test";

export class ItemDetailPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(name: string): Locator {
    return this.page.getByRole("heading", { name, exact: true });
  }

  editButton(): Locator {
    return this.page.getByRole("button", { name: /Edit/i });
  }

  // DetailRow renders `<span>{label}</span>` immediately followed by a
  // sibling value <span> (plain, or a Badge, itself a <span>) — a plain CSS
  // adjacent sibling combinator reaches either shape the same way.
  detailValue(label: string): Locator {
    return this.page.locator(`span:text-is("${label}") + span`);
  }

  salePriceMetric(): Locator {
    return this.page.getByText("Sale Price", { exact: true }).first().locator("xpath=..").locator("span").last();
  }

  inStockMetric(): Locator {
    return this.page.getByText("In Stock", { exact: true }).locator("xpath=..").locator("span").last();
  }
}
