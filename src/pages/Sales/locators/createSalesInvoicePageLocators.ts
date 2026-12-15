import { type Page, type Locator } from "@playwright/test";

export class CreateSalesInvoicePageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: /^(Create|Edit) Sales Invoice$/ });
  }

  addPartyButton(): Locator {
    return this.page.getByRole("button", { name: "Add Party", exact: true });
  }

  billToCard(): Locator {
    return this.page.getByText("Bill To", { exact: true }).locator("xpath=..");
  }

  shipToCard(): Locator {
    return this.page.getByText("Ship To", { exact: true }).locator("xpath=..");
  }

  // "Invoice No"/"Invoice Date"/"Payment Terms (days)"/"Due Date" use the
  // shared Input component with `name=`, which Input.tsx turns into a real
  // `for`-associated label — getByLabel is reliable here.
  invoiceNoInput(): Locator {
    return this.page.getByLabel("Invoice No", { exact: true });
  }

  invoiceDateInput(): Locator {
    return this.page.getByLabel("Invoice Date", { exact: true });
  }

  dueDateInput(): Locator {
    return this.page.getByLabel("Due Date", { exact: true });
  }

  addItemButton(): Locator {
    return this.page.getByRole("button", { name: "Add Item", exact: true });
  }

  itemsTable(): Locator {
    return this.page.getByRole("table");
  }

  itemRowByName(name: string): Locator {
    return this.itemsTable().locator("tbody tr").filter({ hasText: name });
  }

  removeItemRowButton(row: Locator): Locator {
    return row.getByRole("button").last();
  }

  // These raw <label>s (not the Input component) have no `for`; the input
  // directly follows its label in the DOM, so a plain CSS adjacent sibling
  // combinator reaches it without xpath.
  additionalChargesInput(): Locator {
    return this.page.locator('input[name="additionalCharges"]');
  }

  discountAfterTaxInput(): Locator {
    return this.page.locator('input[name="discountAfterTax"]');
  }

  fullyPaidCheckbox(): Locator {
    return this.page.locator('input[name="isFullyPaid"]');
  }

  receivedAmountInput(): Locator {
    return this.page.locator('input[name="receivedAmount"]');
  }

  cashInput(): Locator {
    return this.page.locator('input[name="cash"]');
  }

  onlineInput(): Locator {
    return this.page.locator('input[name="online"]');
  }

  totalAmountText(): Locator {
    return this.page.getByText("Total Amount", { exact: true }).locator("xpath=..").locator("span").last();
  }

  balanceAmountText(): Locator {
    return this.page.getByText("Balance Amount", { exact: true }).locator("xpath=..").locator("span").last();
  }

  warningMessage(message: string | RegExp): Locator {
    return this.page.getByText(message);
  }

  cancelButton(): Locator {
    return this.page.getByRole("button", { name: "Cancel", exact: true });
  }

  saveButton(): Locator {
    return this.page.getByRole("button", { name: "Save Sales Invoice", exact: true });
  }

  updateButton(): Locator {
    return this.page.getByRole("button", { name: "Update Sales Invoice", exact: true });
  }

  errorToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: message });
  }

  successToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: message });
  }
}
