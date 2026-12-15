import { test } from "../../src/fixtures/BaseTest";
import { ExpensesPage } from "../../src/pages/Expenses/expensesPage";

test.describe("Expenses", () => {
  test("[@P0 @Regression] Expenses: EXP-TC-001 creates an expense with just an amount (expense number is auto-filled)", async ({
    authedPage,
  }) => {
    const expenses = new ExpensesPage(authedPage);
    await expenses.goto();
    await expenses.clickCreateExpense();
    await expenses.expectDialogOpen();

    await expenses.fillAmount("499");
    await expenses.save();
    await expenses.expectCreated();
  });

  test("[@P1 @Regression] Expenses: EXP-TC-002 rejects a zero amount", async ({ authedPage }) => {
    const expenses = new ExpensesPage(authedPage);
    await expenses.goto();
    await expenses.clickCreateExpense();
    await expenses.expectDialogOpen();

    await expenses.fillAmount("0");
    await expenses.save();
    await expenses.expectAmountValidationError();
  });
});
