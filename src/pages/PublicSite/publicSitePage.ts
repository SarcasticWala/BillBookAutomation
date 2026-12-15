import { type Page, expect } from "@playwright/test";
import { PublicSitePageLocators } from "./locators/publicSitePageLocators";

export class PublicSitePage {
  page: Page;
  locators: PublicSitePageLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new PublicSitePageLocators(page);
  }

  async goto() {
    await this.page.goto("/");
  }

  async expectLoaded() {
    await expect(this.locators.heroHeading()).toBeVisible();
  }

  async clickStartFreeBilling() {
    await this.locators.startFreeBillingLink().click();
  }

  async clickNavbarLogin() {
    await this.locators.navbarLoginButton().click();
  }

  async clickNavbarGoToDashboard() {
    await this.locators.navbarGoToDashboardButton().click();
  }

  async toggleBilling() {
    // The Pricing section briefly shows a shimmer skeleton before the real
    // toggle/prices mount (Pricing.tsx's own 900ms setTimeout).
    await expect(this.locators.billingToggle()).toBeVisible();
    await this.locators.billingToggle().click();
  }

  async readTierPrice(tierName: string): Promise<string> {
    return (await this.locators.tierPrice(tierName).innerText()).trim();
  }

  async toggleFaq(question: string) {
    await this.locators.faqQuestionButton(question).click();
  }

  async expectFaqExpanded(question: string) {
    await expect(this.locators.faqQuestionButton(question)).toHaveAttribute("aria-expanded", "true");
    await expect(this.locators.faqAnswer(question)).toBeVisible();
  }

  async expectFaqCollapsed(question: string) {
    await expect(this.locators.faqQuestionButton(question)).toHaveAttribute("aria-expanded", "false");
  }

  async clickFooterLink(label: string) {
    await this.locators.footerLink(label).click();
  }
}
