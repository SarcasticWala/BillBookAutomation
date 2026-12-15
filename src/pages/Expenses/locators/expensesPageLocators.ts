import { type Page } from "@playwright/test";

export class ExpensesPageLocators {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  createExpenseButton() {
    return this.page.getByRole("button", { name: "Create Expense", exact: false });
  }

  dialog() {
    return this.page.getByRole("dialog");
  }

  dialogHeading() {
    return this.dialog().getByText("Create Expense");
  }

  // CreateExpenseModal.tsx — expenseNumber is pre-filled (EXP-<timestamp>),
  // so Amount is the only field a happy-path create needs to fill.
  amountInput() {
    return this.dialog().getByPlaceholder("0");
  }

  saveButton() {
    return this.dialog().getByRole("button", { name: "Save Expense" });
  }

  successToast(text: string | RegExp) {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: text });
  }

  errorToast(text: string | RegExp) {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: text });
  }
}
