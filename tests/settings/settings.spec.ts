import { test, expect } from "../../src/fixtures/BaseTest";
import { AuthPage } from "../../src/pages/Authentication/authPage";
import { SettingsPage } from "../../src/pages/Settings/settingsPage";
import { CommonConstants } from "../../src/constants/CommonConstants";

test.describe("Settings", () => {
  test("[@P1 @Regression] Settings: SET-TC-001 Business Name is required to save", async ({
    authedPage,
  }) => {
    const settings = new SettingsPage(authedPage);
    await settings.goto();
    await settings.expectLoaded();

    await settings.clearBusinessName();
    await settings.clickSaveChanges();
    await settings.expectBusinessNameRequiredError();
  });

  test("[@P1 @Regression] Settings: SET-TC-002 Cancel discards edits and returns to the dashboard (DEF-010)", async ({
    authedPage,
  }) => {
    const settings = new SettingsPage(authedPage);
    await settings.goto();
    await settings.expectLoaded();

    const originalName = await settings.locators.businessNameInput().inputValue();
    await settings.setBusinessName(`${originalName} Unsaved Edit`);
    await settings.clickCancel();

    await expect(authedPage).toHaveURL(/\/dashboard$/);
    await settings.goto();
    await settings.expectBusinessName(originalName);
  });

  test("[@P2 @Regression] Settings: SET-TC-003 saving a valid GSTIN persists the change", async ({
    page,
  }) => {
    // A real, persisted save — and the suite runs fullyParallel across both
    // tests and browser projects, with the seeded account's GSTIN also
    // touched by the E-Invoicing spec (EINV-TC-001). A disposable signed-up
    // account removes that shared-state race entirely, the same way
    // AUTH-TC-012 and Book a Demo avoid mutating the seeded account.
    const suffix = CommonConstants.uniqueSuffix();
    const auth = new AuthPage(page);
    await auth.signUpNewAccount({
      name: `QA Settings User ${suffix}`,
      email: `qa.settings.${suffix}@example.test`,
      password: CommonConstants.VALID_NEW_PASSWORD,
      mobile: CommonConstants.mobileFromSuffix(suffix),
    });

    const settings = new SettingsPage(page);
    await settings.goto();
    await settings.expectLoaded();
    await settings.setGstin(CommonConstants.GSTIN_VALID);
    await settings.clickSaveChanges();
    await settings.expectSaved();

    await settings.goto();
    await expect(settings.locators.gstinInput()).toHaveValue(CommonConstants.GSTIN_VALID);
  });

  test("[@P2 @Regression] Settings: SET-TC-004 an invalid GSTIN is rejected", async ({
    authedPage,
  }) => {
    const settings = new SettingsPage(authedPage);
    await settings.goto();
    await settings.expectLoaded();

    await settings.setGstin(CommonConstants.GSTIN_MALFORMED);
    await settings.clickSaveChanges();
    await settings.expectGstinError(/enter a valid 15-character gstin/i);
    await expect(authedPage).toHaveURL(/\/settings$/);
  });

  test("[@P2 @Regression] Settings: SET-TC-005 Phone is read-only", async ({ authedPage }) => {
    const settings = new SettingsPage(authedPage);
    await settings.goto();
    await settings.expectLoaded();
    await settings.expectPhoneLocked();
  });
});
