import { type Page, type Locator } from "@playwright/test";

/** Locators for the Payment In list (components/Sales/PaymentIn.tsx, at
 * /sales/paymentin) and its create form (components/Documents/PaymentForm.tsx,
 * at /sales/paymentin/create), plus the handful of /parties and /dashboard
 * elements PAY-TC-001 needs to confirm a payment actually moved the party's
 * balance and the Dashboard's "To Collect" KPI. */
export class PaymentInPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ---- Payment In list (/sales/paymentin) ----
  createPaymentInButton(): Locator {
    return this.page.getByRole("button", { name: "Create Payment In", exact: true });
  }

  paymentListRow(partyName: string): Locator {
    return this.page.getByRole("row", { name: partyName });
  }

  // ---- Create Payment In form (/sales/paymentin/create) ----
  // PaymentForm.tsx's Input/Select components only render a <label htmlFor>
  // when an `id` or `name` prop is passed, and PaymentForm never passes
  // either — so these labels have no htmlFor/aria-* association, and
  // getByLabel()/getByRole(..., { name }) can't resolve them. Falling back to
  // each field's own wrapper <div className="w-full">  (the one element both
  // components always render), scoped by that field's label text.
  private fieldWrapper(labelText: string): Locator {
    return this.page.locator("div.w-full").filter({ hasText: labelText });
  }

  partySelect(): Locator {
    return this.fieldWrapper("Customer").locator("select");
  }

  partyOption(partyName: string): Locator {
    return this.partySelect().locator("option", { hasText: partyName });
  }

  amountInput(): Locator {
    // Same field-wrapper limitation as partySelect() above.
    return this.fieldWrapper("Amount").locator("input");
  }

  saveButton(): Locator {
    return this.page.getByRole("button", { name: "Save Payment In", exact: true });
  }

  successToast(): Locator {
    return this.page.getByText("Payment In recorded successfully", { exact: true });
  }

  // ---- /parties (balance check) ----
  partiesSearchInput(): Locator {
    return this.page.getByPlaceholder("Search parties by name or mobile…");
  }

  partyRow(partyName: string): Locator {
    return this.page.getByRole("row", { name: partyName });
  }

  partyBalanceCell(partyName: string): Locator {
    // The Balance cell has no role/label of its own beyond "cell" — pick it
    // out by position (Party Name, Category, Mobile Number, Party Type,
    // Balance — see PartiesTable.tsx's `columns` array).
    return this.partyRow(partyName).getByRole("cell").nth(4);
  }

  // ---- /dashboard ("To Collect" KPI) ----
  dashboardToCollectValue(): Locator {
    // The KPI amount <p> has no role/label of its own — it's a plain sibling
    // of the "To Collect" <p> label inside the same card (DashboardPage.tsx).
    // Scope to that card via its wrapping div, then pick the sibling that
    // actually holds a "₹" amount (not the label), so this also naturally
    // waits out the loading Shimmer rather than matching the label early.
    return this.page.locator("div.min-w-0").filter({ hasText: "To Collect" }).getByText("₹", { exact: false });
  }
}
