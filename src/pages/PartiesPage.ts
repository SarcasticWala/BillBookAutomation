import { type Page, type Locator } from "@playwright/test";

export class PartiesPage {
  readonly page: Page;
  readonly createPartyButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createPartyButton = page.getByRole("button", { name: "Create Party", exact: true });
  }

  async goto() {
    await this.page.goto("/parties");
  }
}

export class CreatePartyPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly mobileInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.getByPlaceholder("Enter name");
    this.mobileInput = page.getByPlaceholder("Enter mobile number");
    this.saveButton = page.getByRole("button", { name: "Save Party" });
  }

  async fillRequired(name: string, mobile: string) {
    await this.nameInput.fill(name);
    await this.mobileInput.fill(mobile);
  }

  async save() {
    await this.saveButton.click();
  }
}
