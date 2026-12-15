import { type Page, type Locator } from "@playwright/test";

export class CreatePartyPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: /^(Create|Edit) Party$/ });
  }

  // CreateParty.tsx's Inputs pass only `label`/`placeholder`, never `id`/
  // `name`, so the Input component never associates a `for` attribute —
  // getByLabel would not find these. getByPlaceholder is the reliable anchor.
  nameInput(): Locator {
    return this.page.getByPlaceholder("Enter name");
  }

  mobileInput(): Locator {
    return this.page.getByPlaceholder("Enter mobile number");
  }

  emailInput(): Locator {
    return this.page.getByPlaceholder("Enter email");
  }

  gstinInput(): Locator {
    return this.page.getByPlaceholder("ex: 29XXXXX9438X1XX");
  }

  panInput(): Locator {
    return this.page.getByPlaceholder("Enter party PAN Number");
  }

  // Opening Balance and Credit Limit are the only two placeholder="0" number
  // inputs on this form, in that DOM order — first() picks Opening Balance.
  openingBalanceInput(): Locator {
    return this.page.locator('input[type="number"][placeholder="0"]').first();
  }

  // No label/name on this native <select>; it's the only one with a
  // "To Collect"/"To Pay" option, which CSS :has() can match directly.
  openingBalanceTypeSelect(): Locator {
    return this.page.locator('select:has(option:text-is("To Collect"))');
  }

  // These <label>s have no `for`; the adjacent <select> is reached by a
  // plain CSS sibling combinator, not xpath, since the label text precedes
  // it directly in the DOM.
  partyTypeSelect(): Locator {
    return this.page.locator('label:has-text("Party Type") + select');
  }

  partyCategorySelect(): Locator {
    return this.page.locator('label:has-text("Party Category") + select');
  }

  duplicateMobileWarning(): Locator {
    return this.page.getByText(/already uses this mobile number/);
  }

  creditPeriodInput(): Locator {
    return this.page.getByPlaceholder("ex: 30 (in days)");
  }

  // Last of the two placeholder="0" inputs on the form (Credit Limit comes
  // after Opening Balance) — see openingBalanceInput().
  creditLimitInput(): Locator {
    return this.page.getByPlaceholder("0").last();
  }

  cancelButton(): Locator {
    return this.page.getByRole("button", { name: "Cancel", exact: true });
  }

  saveButton(): Locator {
    return this.page.getByRole("button", { name: /^(Save Party|Saving\.\.\.)$/ });
  }

  updateButton(): Locator {
    return this.page.getByRole("button", { name: /^(Update Party|Saving\.\.\.)$/ });
  }

  errorToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: message });
  }

  successToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: message });
  }
}
