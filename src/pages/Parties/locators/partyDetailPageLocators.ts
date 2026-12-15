import { type Page, type Locator } from "@playwright/test";

export class PartyDetailPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(name: string): Locator {
    return this.page.getByRole("heading", { name, exact: true });
  }

  editPartyButton(): Locator {
    return this.page.getByRole("button", { name: /Edit party/i });
  }

  deletePartyButton(): Locator {
    return this.page.getByRole("button", { name: /Delete party/i });
  }

  // DetailRow renders `<span class="text-gray-500">{label}</span>` followed
  // by a sibling value <span> (plain, or a Badge — which is also a <span>,
  // e.g. for the Party Type row) — a plain CSS adjacent sibling combinator
  // (expressible in CSS, so no xpath needed) reaches either shape the same way.
  detailValue(label: string): Locator {
    return this.page.locator(`span:text-is("${label}") + span`);
  }
}
