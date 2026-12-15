import { test, expect } from "../../src/fixtures/BaseTest";
import { PublicSitePage } from "../../src/pages/PublicSite/publicSitePage";

test.describe("Public Site", () => {
  test("[@P1 @Regression] Public Site: LAND-TC-001 the landing page loads and Start Free Billing leads to login", async ({
    page,
  }) => {
    const site = new PublicSitePage(page);
    await site.goto();
    await site.expectLoaded();
    await site.clickStartFreeBilling();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("[@P1 @Regression] Public Site: LAND-TC-002 a logged-out visitor sees Login in the navbar", async ({
    page,
  }) => {
    const site = new PublicSitePage(page);
    await site.goto();
    await expect(site.locators.navbarLoginButton()).toBeVisible();
    await expect(site.locators.navbarGoToDashboardButton()).toHaveCount(0);

    await site.clickNavbarLogin();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("[@P1 @Regression] Public Site: LAND-TC-003 a logged-in visitor sees Go to Dashboard instead of Login", async ({
    authedPage,
  }) => {
    const site = new PublicSitePage(authedPage);
    await site.goto();
    await expect(site.locators.navbarGoToDashboardButton()).toBeVisible();
    await expect(site.locators.navbarLoginButton()).toHaveCount(0);

    await site.clickNavbarGoToDashboard();
    await expect(authedPage).toHaveURL(/\/dashboard$/);
  });

  test("[@P2 @Regression] Public Site: LAND-TC-004 the billing toggle switches tier prices between monthly and yearly", async ({
    page,
  }) => {
    const site = new PublicSitePage(page);
    await site.goto();
    await site.locators.pricingSection().scrollIntoViewIfNeeded();

    const monthlyPrice = await site.readTierPrice("Growth");
    expect(monthlyPrice).toBe("99");

    await site.toggleBilling();
    const yearlyPrice = await site.readTierPrice("Growth");
    expect(yearlyPrice).toBe("83");
  });

  test("[@P2 @Regression] Public Site: LAND-TC-005 an FAQ item expands and collapses", async ({ page }) => {
    const question = "Does it handle e-way bills?";
    const site = new PublicSitePage(page);
    await site.goto();
    await site.locators.faqQuestionButton(question).scrollIntoViewIfNeeded();

    await site.expectFaqCollapsed(question);
    await site.toggleFaq(question);
    await site.expectFaqExpanded(question);
    await site.toggleFaq(question);
    await site.expectFaqCollapsed(question);
  });

  test("[@P2 @Regression] Public Site: LAND-TC-006 footer legal links navigate to the right pages", async ({
    page,
  }) => {
    const site = new PublicSitePage(page);
    await site.goto();

    await site.clickFooterLink("Privacy Policy");
    await expect(page).toHaveURL(/\/privacy-policy$/);

    await site.goto();
    await site.clickFooterLink("Terms of Service");
    await expect(page).toHaveURL(/\/terms-conditions$/);
  });
});
