import { type Page, expect } from "@playwright/test";
import { CreateItemModalLocators } from "./locators/createItemModalLocators";

interface ItemFormData {
  itemName?: string;
  itemCode?: string;
  hsnCode?: string;
  openingStock?: string;
  salePrice?: string;
  purchasePrice?: string;
}

export class CreateItemModalPage {
  page: Page;
  locators: CreateItemModalLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new CreateItemModalLocators(page);
  }

  async expectOpen() {
    await expect(this.locators.dialogHeading()).toBeVisible();
  }

  // Form state is kept in one object that survives switching tabs, so filling
  // fields from more than one tab in sequence (Basic -> Stock -> Pricing) is
  // safe and matches how a user would actually move through the modal.
  async fill(data: ItemFormData) {
    if (data.itemName !== undefined) await this.locators.itemNameInput().fill(data.itemName);

    if (data.itemCode !== undefined || data.hsnCode !== undefined || data.openingStock !== undefined) {
      await this.locators.stockDetailsTab().click();
      if (data.itemCode !== undefined) await this.locators.itemCodeInput().fill(data.itemCode);
      if (data.hsnCode !== undefined) await this.locators.hsnCodeInput().fill(data.hsnCode);
      if (data.openingStock !== undefined) await this.locators.openingStockInput().fill(data.openingStock);
    }

    if (data.salePrice !== undefined || data.purchasePrice !== undefined) {
      await this.locators.pricingDetailsTab().click();
      if (data.salePrice !== undefined) await this.locators.salePriceInput().fill(data.salePrice);
      if (data.purchasePrice !== undefined) await this.locators.purchasePriceInput().fill(data.purchasePrice);
    }
  }

  async submit() {
    await this.locators.saveButton().click();
  }

  async clickCancel() {
    await this.locators.cancelButton().click();
  }

  async expectSaved() {
    await expect(this.locators.successToast(/item created successfully/i)).toBeVisible();
  }

  async submitUpdate() {
    await this.locators.updateButton().click();
  }

  async expectUpdated() {
    await expect(this.locators.successToast(/item updated successfully/i)).toBeVisible();
  }

  async expectValidationError(message: string | RegExp) {
    await expect(this.locators.errorToast(message)).toBeVisible();
    await this.expectOpen();
  }
}
