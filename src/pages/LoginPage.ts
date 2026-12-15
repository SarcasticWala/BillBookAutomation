import { type Page, type Locator } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  // Scoped to <form> — the mode tabs above it ("Sign in" / "Create account")
  // render the same "Sign in" text, so an unscoped role lookup is ambiguous.
  readonly submitButton: Locator;
  readonly forgotPasswordButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByPlaceholder("you@company.com");
    this.passwordInput = page.getByPlaceholder("••••••••");
    this.submitButton = page.locator("form").getByRole("button", { name: /sign in/i });
    this.forgotPasswordButton = page.getByRole("button", { name: "Forgot password?" });
  }

  async goto() {
    await this.page.goto("/login");
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
