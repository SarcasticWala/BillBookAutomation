import { type Page, type Locator } from "@playwright/test";

export class CreateItemModalLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  dialogHeading(): Locator {
    return this.page.getByRole("heading", { name: /^(Create New Item|Edit Item)$/ });
  }

  basicDetailsTab(): Locator {
    return this.page.getByText("Basic Details *", { exact: true });
  }

  stockDetailsTab(): Locator {
    return this.page.getByText("Stock Details*", { exact: true });
  }

  pricingDetailsTab(): Locator {
    return this.page.getByText("Pricing Details", { exact: true });
  }

  // None of CreateItemModal.tsx's raw <input>s pass an `id`/`name` that
  // Input.tsx would turn into a `for` association anyway — these are plain
  // <input name="..."> with no <label htmlFor>, so getByLabel can't resolve
  // them either. placeholder/name-attribute selectors are the reliable anchor.
  itemNameInput(): Locator {
    return this.page.getByPlaceholder("Please enter the item name");
  }

  itemCategorySelect(): Locator {
    return this.page.locator('select:has(option:text-is("+ Create New Category"))');
  }

  itemCodeInput(): Locator {
    return this.page.locator('input[name="itemCode"]');
  }

  hsnCodeInput(): Locator {
    return this.page.getByPlaceholder("ex: 4010");
  }

  openingStockInput(): Locator {
    return this.page.locator('input[name="openingStock"]');
  }

  salePriceInput(): Locator {
    return this.page.locator('input[name="salePrice"]');
  }

  purchasePriceInput(): Locator {
    return this.page.locator('input[name="purchasePrice"]');
  }

  cancelButton(): Locator {
    return this.page.getByRole("button", { name: "Cancel", exact: true });
  }

  saveButton(): Locator {
    return this.page.getByRole("button", { name: /^(Save|Saving\.\.\.)$/ });
  }

  updateButton(): Locator {
    return this.page.getByRole("button", { name: /^(Update Item|Saving\.\.\.)$/ });
  }

  errorToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: message });
  }

  successToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: message });
  }
}
