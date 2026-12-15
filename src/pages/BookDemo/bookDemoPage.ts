import { type Page, expect } from "@playwright/test";
import { BookDemoPageLocators } from "./locators/bookDemoPageLocators";

export class BookDemoPage {
  page: Page;
  locators: BookDemoPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new BookDemoPageLocators(page);
  }

  async goto() {
    await this.page.goto("/book-demo");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async clearName() {
    await this.locators.nameInput().fill("");
  }

  async clearMobile() {
    await this.locators.mobileInput().fill("");
  }

  async submit() {
    await this.locators.bookDemoSubmitButton().click();
  }

  async expectFieldError(message: string) {
    await expect(this.locators.fieldError(message)).toBeVisible();
  }

  async fillAndSubmit(opts: {
    name?: string;
    mobile?: string;
    email?: string;
    preferredDate?: string;
  }) {
    if (opts.name !== undefined) await this.locators.nameInput().fill(opts.name);
    if (opts.mobile !== undefined) await this.locators.mobileInput().fill(opts.mobile);
    if (opts.email !== undefined) await this.locators.emailInput().fill(opts.email);
    if (opts.preferredDate !== undefined) {
      await this.locators.preferredDateInput().fill(opts.preferredDate);
    }
    await this.submit();
  }

  async expectBookedSuccessfully() {
    await expect(this.locators.successToast()).toBeVisible();
  }

  async expectDeduped() {
    await expect(this.locators.dedupeToast()).toBeVisible();
  }
}
