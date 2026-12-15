import { test, expect } from "../../src/fixtures";
import { InventoryPage, CreateItemDialog } from "../../src/pages/ItemsPage";

test("creates a product item with the minimum required fields", async ({ authedPage }) => {
  const inventory = new InventoryPage(authedPage);
  const itemName = `Playwright Item ${Date.now()}`;
  const itemCode = `PW${Date.now().toString().slice(-8)}`;

  await inventory.goto();
  await inventory.createItemButton.click();

  const dialog = new CreateItemDialog(authedPage);
  await expect(dialog.dialog.getByRole("heading", { name: "Create New Item" })).toBeVisible();

  await dialog.fillRequired(itemName, itemCode);
  await dialog.save();

  await expect(authedPage.getByText("Item created successfully")).toBeVisible();
  await expect(dialog.dialog).toHaveCount(0);
  await expect(authedPage.getByText(itemName, { exact: true })).toBeVisible();
});

test("rejects an empty item name", async ({ authedPage }) => {
  const inventory = new InventoryPage(authedPage);
  await inventory.goto();
  await inventory.createItemButton.click();

  const dialog = new CreateItemDialog(authedPage);
  await dialog.save();

  await expect(authedPage.getByText(/item name is required/i)).toBeVisible();
  // See expenses.spec.ts for why this checks a concrete element rather than
  // the dialog's own role=dialog container.
  await expect(dialog.saveButton).toBeVisible();
});
