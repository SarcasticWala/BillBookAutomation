import { type Page, type Locator } from "@playwright/test";

export class SettingsPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: "Settings", exact: true });
  }

  // Settings.tsx's Inputs pass neither `id` nor `name`, so Input.tsx never
  // associates a `for` attribute — getByLabel cannot resolve these. A plain
  // CSS adjacent-sibling combinator (label directly precedes its input in
  // the DOM) is a reliable, xpath-free fallback.
  businessNameInput(): Locator {
    return this.page.locator('label:has-text("Business Name") + input');
  }

  phoneInput(): Locator {
    return this.page.locator('label:has-text("Phone") + input');
  }

  gstinInput(): Locator {
    return this.page.getByPlaceholder("22AAAAA0000A1Z5");
  }

  cancelButton(): Locator {
    return this.page.getByRole("button", { name: "Cancel", exact: true });
  }

  saveChangesButton(): Locator {
    return this.page.getByRole("button", { name: /save changes/i });
  }

  fieldError(message: string): Locator {
    return this.page.getByText(message, { exact: true });
  }

  errorToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: message });
  }

  successToast(message: string | RegExp): Locator {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: message });
  }
}
