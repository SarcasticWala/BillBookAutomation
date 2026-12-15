import { type Page, type Locator } from "@playwright/test";

/** Locators for the POS Billing screen
 * (pages/dashboard/PosBilling/PosBillingPage.tsx, at /pos-billing) and the
 * item-picker dialog it opens via "Scan / Add Item"
 * (pages/.../SalesInvoice/CreateSalesInvoice/ItemSelectorModal.tsx). */
export class PosBillingPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ---- Cart ----
  scanAddItemButton(): Locator {
    return this.page.getByRole("button", { name: "Scan / Add Item" });
  }

  cartRow(itemName: string): Locator {
    return this.page.getByRole("row", { name: itemName });
  }

  cartEmptyMessage(): Locator {
    return this.page.getByText("Scan a barcode or search to add items");
  }

  totalValue(): Locator {
    // The grand-total <span> has no role/label of its own — it's a plain
    // sibling of the "Total" <span> label in the Summary card
    // (PosBillingPage.tsx), so anchor off that label text instead of a role
    // lookup.
    return this.page.getByText("Total", { exact: true }).locator("xpath=following-sibling::span[1]");
  }

  // ---- Item picker dialog (ItemSelectorModal.tsx) ----
  itemDialog(): Locator {
    return this.page.getByRole("dialog");
  }

  itemSearchInput(): Locator {
    return this.itemDialog().getByPlaceholder("Search items...");
  }

  itemListRow(itemName: string): Locator {
    return this.itemDialog().locator("li").filter({ hasText: itemName });
  }

  addItemButton(itemName: string): Locator {
    return this.itemListRow(itemName).getByRole("button", { name: "Add" });
  }

  addItemsButton(): Locator {
    return this.itemDialog().getByRole("button", { name: "Add Items" });
  }

  // ---- Payment split ----
  addSplitButton(): Locator {
    return this.page.getByRole("button", { name: "Split" });
  }

  splitAmountInput(): Locator {
    return this.page.getByPlaceholder("Amount");
  }

  splitAccountSelect(): Locator {
    // The split row's account <select> has no label/aria-name at all
    // (PosBillingPage.tsx renders it with no surrounding <label>) — it's the
    // amount input's immediate preceding sibling in the same split row, so
    // anchor off that instead of a role/name lookup.
    return this.splitAmountInput().locator("xpath=preceding-sibling::select[1]");
  }

  completeSaleButton(): Locator {
    return this.page.getByRole("button", { name: /^Complete Sale/ });
  }

  // ---- Toasts / receipt ----
  underpaidToast(): Locator {
    return this.page.getByText(/still due — POS sales must be paid in full/);
  }

  saleCompletedToast(): Locator {
    return this.page.getByText(/^Sale completed — POS-/);
  }

  receiptHeading(): Locator {
    return this.page.getByRole("heading", { name: /^Receipt #POS-/ });
  }
}
