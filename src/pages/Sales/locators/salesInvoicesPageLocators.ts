import { type Page, type Locator } from "@playwright/test";

export class SalesInvoicesPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: "Sales Invoices", exact: true });
  }

  searchInput(): Locator {
    return this.page.getByPlaceholder("Search by invoice no. or party");
  }

  createInvoiceButton(): Locator {
    return this.page.getByRole("button", { name: "Create Sales Invoice", exact: true });
  }

  table(): Locator {
    return this.page.getByRole("table");
  }

  tableRows(): Locator {
    return this.table().locator("tbody tr");
  }

  rowByInvoiceNo(invoiceNo: string): Locator {
    return this.tableRows().filter({ hasText: invoiceNo });
  }

  rowActionsMenuButton(row: Locator): Locator {
    return row.getByRole("button", { name: "Row actions" });
  }

  // The actions dropdown renders into a document.body portal, outside the
  // row/table DOM, so these are reached from the page root, not from `row`.
  viewDetailsMenuItem(): Locator {
    return this.page.getByRole("button", { name: "View details", exact: true });
  }

  editMenuItem(): Locator {
    return this.page.getByRole("button", { name: "Edit", exact: true });
  }

  voidMenuItem(): Locator {
    return this.page.getByRole("button", { name: "Void", exact: true });
  }

  emptyMessage(): Locator {
    return this.page.getByText("No Transactions Matching the current filter", { exact: true });
  }

  successToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: message });
  }
}
