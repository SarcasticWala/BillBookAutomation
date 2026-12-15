import { type Page, type Locator } from "@playwright/test";

export class PartiesPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: "Parties", exact: true });
  }

  allPartiesCount(): Locator {
    return this.page.getByText("All Parties", { exact: true }).locator("xpath=..").locator("p.text-2xl");
  }

  toCollectTotal(): Locator {
    return this.page.getByText("To Collect", { exact: true }).locator("xpath=..").locator("p.text-2xl");
  }

  toPayTotal(): Locator {
    return this.page.getByText("To Pay", { exact: true }).locator("xpath=..").locator("p.text-2xl");
  }

  searchInput(): Locator {
    return this.page.getByPlaceholder("Search parties by name or mobile…");
  }

  createPartyButton(): Locator {
    return this.page.getByRole("button", { name: "Create Party", exact: true });
  }

  bulkUploadButton(): Locator {
    return this.page.getByRole("button", { name: "Bulk Upload", exact: true });
  }

  table(): Locator {
    return this.page.getByRole("table");
  }

  tableRows(): Locator {
    return this.table().locator("tbody tr");
  }

  rowByPartyName(name: string): Locator {
    return this.tableRows().filter({ hasText: name });
  }

  emptyMessage(): Locator {
    return this.page.getByText("No parties available", { exact: true });
  }

  rowActionsMenuButton(row: Locator): Locator {
    return row.getByRole("button", { name: "Row actions" });
  }

  // The actions dropdown renders into a document.body portal, outside the
  // row/table DOM, so it is reached from the page root, not from `row`.
  deleteMenuItem(): Locator {
    return this.page.getByRole("button", { name: "Delete", exact: true });
  }

  errorToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: message });
  }

  successToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: message });
  }
}
