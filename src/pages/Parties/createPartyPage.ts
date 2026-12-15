import { type Page, expect } from "@playwright/test";
import { CreatePartyPageLocators } from "./locators/createPartyPageLocators";

interface PartyFormData {
  name?: string;
  mobile?: string;
  email?: string;
  gstin?: string;
  pan?: string;
  partyType?: "Customer" | "Supplier";
}

export class CreatePartyPage {
  page: Page;
  locators: CreatePartyPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new CreatePartyPageLocators(page);
  }

  async goto() {
    await this.page.goto("/parties/create-party");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async fill(data: PartyFormData) {
    if (data.name !== undefined) await this.locators.nameInput().fill(data.name);
    if (data.mobile !== undefined) await this.locators.mobileInput().fill(data.mobile);
    if (data.email !== undefined) await this.locators.emailInput().fill(data.email);
    if (data.gstin !== undefined) await this.locators.gstinInput().fill(data.gstin);
    if (data.pan !== undefined) await this.locators.panInput().fill(data.pan);
    if (data.partyType !== undefined) {
      await this.locators.partyTypeSelect().selectOption(data.partyType);
    }
  }

  async submit() {
    await this.locators.saveButton().click();
  }

  async clickCancel() {
    await this.locators.cancelButton().click();
  }

  async expectSaved() {
    await expect(this.locators.successToast(/party created successfully/i)).toBeVisible();
  }

  async submitUpdate() {
    await this.locators.updateButton().click();
  }

  async expectUpdated() {
    await expect(this.locators.successToast(/party updated successfully/i)).toBeVisible();
  }

  async expectDuplicateBlocked(existingName: string) {
    await expect(
      this.locators.errorToast(new RegExp(`${existingName}.*mobile number already exists`, "i"))
    ).toBeVisible();
    await this.expectLoaded();
  }

  async expectDuplicateMobileWarning() {
    await expect(this.locators.duplicateMobileWarning()).toBeVisible();
  }

  async expectValidationError(message: string | RegExp) {
    await expect(this.locators.errorToast(message)).toBeVisible();
  }
}
