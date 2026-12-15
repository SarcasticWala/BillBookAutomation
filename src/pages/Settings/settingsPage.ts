import { type Page, expect } from "@playwright/test";
import { SettingsPageLocators } from "./locators/settingsPageLocators";

export class SettingsPage {
  page: Page;
  locators: SettingsPageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new SettingsPageLocators(page);
  }

  async goto() {
    await this.page.goto("/settings");
  }

  async expectLoaded() {
    await expect(this.locators.heading()).toBeVisible();
  }

  async clearBusinessName() {
    await this.locators.businessNameInput().fill("");
  }

  async setBusinessName(name: string) {
    await this.locators.businessNameInput().fill(name);
  }

  async clickSaveChanges() {
    await this.locators.saveChangesButton().click();
  }

  async clickCancel() {
    await this.locators.cancelButton().click();
  }

  async expectBusinessNameRequiredError() {
    await expect(this.locators.fieldError("Business name is required")).toBeVisible();
    await expect(this.locators.errorToast(/please fix the highlighted fields/i)).toBeVisible();
  }

  async expectPhoneLocked() {
    await expect(this.locators.phoneInput()).toBeDisabled();
  }

  async expectBusinessName(name: string) {
    await expect(this.locators.businessNameInput()).toHaveValue(name);
  }

  async setGstin(gstin: string) {
    await this.locators.gstinInput().fill(gstin);
  }

  async expectGstinError(message: string | RegExp) {
    await expect(this.page.getByText(message)).toBeVisible();
  }

  async expectSaved() {
    await expect(this.locators.successToast(/profile updated successfully/i)).toBeVisible();
    await expect(this.page).toHaveURL(/\/dashboard$/);
  }
}
