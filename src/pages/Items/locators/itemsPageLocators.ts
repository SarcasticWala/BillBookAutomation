import { type Page, type Locator } from "@playwright/test";

export class ItemsPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: "Items", exact: true });
  }

  stockValueCard(): Locator {
    return this.page.getByText("Stock Value", { exact: true }).locator("xpath=..").locator("p.text-2xl");
  }

  lowStockCard(): Locator {
    return this.page.getByText("Low Stock", { exact: true }).locator("xpath=..").locator("p.text-2xl");
  }

  searchInput(): Locator {
    return this.page.locator('input[name="inventory-search"]');
  }

  createItemButton(): Locator {
    return this.page.getByRole("button", { name: "Create Item", exact: true });
  }

  toggleLowStockOnlyButton(): Locator {
    return this.page.getByRole("button", { name: /Show (All Items|Low Stock)/ });
  }

  table(): Locator {
    return this.page.getByRole("table");
  }

  tableRows(): Locator {
    return this.table().locator("tbody tr");
  }

  rowByItemName(name: string): Locator {
    return this.tableRows().filter({ hasText: name });
  }

  // ItemsTable.tsx only passes its Table component emptyMessage="No items
  // found." when `items` is non-empty; a zero-length list (true empty state
  // *or* a search/filter with no matches) instead skips <Table> entirely and
  // renders this standalone block.
  emptyMessage(): Locator {
    return this.page.getByText("Add all your Items at once!", { exact: true });
  }

  errorToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: message });
  }
}
