import { type Page, type Locator } from "@playwright/test";

export class PublicSitePageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  navbarLogo(): Locator {
    return this.page.getByRole("button", { name: /BillBook/ });
  }

  navbarLoginButton(): Locator {
    return this.page.locator("header").getByRole("button", { name: "Login", exact: true });
  }

  navbarBookDemoButton(): Locator {
    return this.page.locator("header").getByRole("button", { name: "Book a demo", exact: true });
  }

  navbarGoToDashboardButton(): Locator {
    return this.page.locator("header").getByRole("button", { name: "Go to Dashboard", exact: true });
  }

  heroHeading(): Locator {
    return this.page.getByRole("heading", { name: /GST billing software/i });
  }

  startFreeBillingLink(): Locator {
    return this.page.getByRole("link", { name: "Start Free Billing", exact: true });
  }

  pricingSection(): Locator {
    return this.page.locator("#pricing");
  }

  billingToggle(): Locator {
    return this.page.getByRole("switch");
  }

  tierPrice(tierName: string): Locator {
    return this.page
      .getByRole("heading", { name: tierName, exact: true, level: 3 })
      .locator("xpath=..")
      .locator('span[class*="text-4xl"]');
  }

  faqQuestionButton(question: string): Locator {
    return this.page.getByRole("button", { name: question, exact: true });
  }

  // The answer <div> is a sibling of the question <button>, not of its
  // parent — a plain xpath "following-sibling" from the button reaches it.
  faqAnswer(question: string): Locator {
    return this.faqQuestionButton(question).locator("xpath=following-sibling::div//p");
  }

  footerLink(label: string): Locator {
    return this.page.locator("footer").getByRole("link", { name: label, exact: true });
  }
}
