import { type Page, type Locator } from "@playwright/test";

export class BookDemoPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  heading(): Locator {
    return this.page.getByRole("heading", { name: "Book a Demo" });
  }

  nameInput(): Locator {
    return this.page.getByLabel("Full Name");
  }

  mobileInput(): Locator {
    return this.page.getByLabel("Mobile Number");
  }

  emailInput(): Locator {
    return this.page.getByLabel("Email", { exact: true });
  }

  businessNameInput(): Locator {
    return this.page.getByLabel("Business Name");
  }

  interestSelect(): Locator {
    return this.page.getByLabel("Area of Interest");
  }

  attendeesInput(): Locator {
    return this.page.getByLabel("Attendees");
  }

  preferredDateInput(): Locator {
    return this.page.getByLabel("Preferred Date");
  }

  preferredTimeSelect(): Locator {
    return this.page.getByLabel("Preferred Time Slot");
  }

  fieldError(message: string): Locator {
    return this.page.getByText(message, { exact: true });
  }

  bookDemoSubmitButton(): Locator {
    return this.page.getByRole("button", { name: "Book Demo", exact: true });
  }

  successToast(): Locator {
    return this.page.getByText(/demo booked/i);
  }

  dedupeToast(): Locator {
    return this.page.getByText(/already have a demo request in progress/i);
  }

  requestsTable(): Locator {
    return this.page.getByRole("table");
  }
}
