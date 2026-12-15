import { type Page, expect } from "@playwright/test";
import { ExpensesPageLocators } from "./locators/expensesPageLocators";

export class ExpensesPage {
  page: Page;
  locators: ExpensesPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new ExpensesPageLocators(page);
  }

  async goto() {
    await this.page.goto("/expenses");
  }

  async clickCreateExpense() {
    await this.locators.createExpenseButton().click();
  }

  async expectDialogOpen() {
    await expect(this.locators.dialogHeading()).toBeVisible();
  }

  async fillAmount(amount: string) {
    await this.locators.amountInput().fill(amount);
  }

  async save() {
    await this.locators.saveButton().click();
  }

  async expectCreated() {
    await expect(this.locators.successToast("Expense created")).toBeVisible();
    await expect(this.locators.dialog()).toHaveCount(0);
  }

  async expectAmountValidationError() {
    await expect(this.locators.errorToast("Enter an amount greater than zero")).toBeVisible();
    // Assert on a concrete element inside the dialog rather than the dialog's
    // own role=dialog container — Playwright's ARIA-visibility computation for
    // that container was observed to flicker transiently here even though the
    // modal is genuinely still on screen the whole time (confirmed via
    // screenshots taken on failure).
    await expect(this.locators.saveButton()).toBeVisible();
  }
}
