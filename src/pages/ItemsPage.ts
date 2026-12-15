import { type Page, type Locator } from "@playwright/test";

export class InventoryPage {
  readonly page: Page;
  readonly createItemButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createItemButton = page.getByRole("button", { name: "Create Item", exact: true });
  }

  async goto() {
    await this.page.goto("/items/inventory");
  }
}

/** The "Create New Item" modal (CreateItemModal.tsx) — a Headless UI Dialog,
 * so everything here is scoped to role=dialog to avoid matching the page
 * behind it. */
export class CreateItemDialog {
  readonly page: Page;
  readonly dialog: Locator;
  readonly itemNameInput: Locator;
  readonly stockDetailsTab: Locator;
  readonly itemCodeInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole("dialog");
    this.itemNameInput = this.dialog.getByPlaceholder("Please enter the item name");
    this.stockDetailsTab = this.dialog.getByText("Stock Details*", { exact: true });
    this.itemCodeInput = this.dialog.getByPlaceholder("Add prefix or enter item code");
    this.saveButton = this.dialog.getByRole("button", { name: "Save", exact: true });
  }

  async fillRequired(itemName: string, itemCode: string) {
    await this.itemNameInput.fill(itemName);
    await this.stockDetailsTab.click();
    await this.itemCodeInput.fill(itemCode);
  }

  async save() {
    await this.saveButton.click();
  }
}
