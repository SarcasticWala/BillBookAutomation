import { type Page, type Locator } from "@playwright/test";

export class ExpensesPage {
  readonly page: Page;
  readonly createExpenseButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createExpenseButton = page.getByRole("button", { name: "Create Expense", exact: false });
  }

  async goto() {
    await this.page.goto("/expenses");
  }
}

/** CreateExpenseModal.tsx — expenseNumber is pre-filled (EXP-<timestamp>),
 * so Amount is the only field a happy-path create needs to fill. */
export class CreateExpenseDialog {
  readonly page: Page;
  readonly dialog: Locator;
  readonly amountInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole("dialog");
    this.amountInput = this.dialog.getByPlaceholder("0");
    this.saveButton = this.dialog.getByRole("button", { name: "Save Expense" });
  }

  async fillAmount(amount: string) {
    await this.amountInput.fill(amount);
  }

  async save() {
    await this.saveButton.click();
  }
}
