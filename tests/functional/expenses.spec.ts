import { test, expect } from "../../src/fixtures";
import { ExpensesPage, CreateExpenseDialog } from "../../src/pages/ExpensesPage";

test("creates an expense with just an amount (expense number is auto-filled)", async ({ authedPage }) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.createExpenseButton.click();

  const dialog = new CreateExpenseDialog(authedPage);
  await expect(dialog.dialog.getByText("Create Expense")).toBeVisible();

  await dialog.fillAmount("499");
  await dialog.save();

  await expect(authedPage.getByText("Expense created")).toBeVisible();
  await expect(dialog.dialog).toHaveCount(0);
});

test("rejects a zero amount", async ({ authedPage }) => {
  const expenses = new ExpensesPage(authedPage);
  await expenses.goto();
  await expenses.createExpenseButton.click();

  const dialog = new CreateExpenseDialog(authedPage);
  await dialog.fillAmount("0");
  await dialog.save();

  await expect(authedPage.getByText("Enter an amount greater than zero")).toBeVisible();
  // Assert on a concrete element inside the dialog rather than the dialog's
  // own role=dialog container — Playwright's ARIA-visibility computation for
  // that container was observed to flicker transiently here even though the
  // modal is genuinely still on screen the whole time (confirmed via
  // screenshots taken on failure).
  await expect(dialog.saveButton).toBeVisible();
});
