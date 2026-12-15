import { type Page, type Locator } from "@playwright/test";

/**
 * Login.tsx is a single component covering sign-in, signup and forgot-password
 * as three "modes" — only one mode's <form> is in the DOM at a time, each with
 * its own Header (plain <h1>) and its own Field/PasswordField instances (which
 * carry a stable id of "email" / "password" / "mobile" regardless of mode —
 * see billbook_frontend/src/pages/Login.tsx's slugify()-based Field/PasswordField).
 */
export class AuthPageLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ---- Mode tabs (only rendered on the first step of each mode) ----
  // Pinned to the tab strip's container, not just role+name, because the
  // active form's own submit/switch buttons can also read "Sign in".
  private tabStrip(): Locator {
    return this.page.locator("div.grid.grid-cols-2.border-b");
  }

  signInTab(): Locator {
    return this.tabStrip().getByRole("button", { name: "Sign in", exact: true });
  }

  createAccountTab(): Locator {
    return this.tabStrip().getByRole("button", { name: "Create account", exact: true });
  }

  // ---- Shared form fields (one active <form> at a time) ----
  activeForm(): Locator {
    return this.page.locator("form");
  }

  heading(text: string): Locator {
    return this.page.getByRole("heading", { name: text });
  }

  emailInput(): Locator {
    return this.page.getByPlaceholder("you@company.com");
  }

  passwordInput(): Locator {
    return this.page.getByPlaceholder("••••••••");
  }

  // The eye/visibility toggle is an icon-only button with no label — the
  // only such button inside the active form (same trick as Strike's own
  // passwordToggle(), which hunts a role=button with empty text content).
  passwordToggle(): Locator {
    return this.activeForm().getByRole("button").filter({ hasText: /^$/ }).first();
  }

  // The field's own inline error text (red, below the input).
  fieldError(message: string): Locator {
    return this.page.getByText(message, { exact: true });
  }

  // react-toastify toasts carry no accessible name of their own, so this is
  // the one place a CSS class (not role/text) is the right anchor.
  errorToast(textPattern: RegExp | string): Locator {
    return this.page.locator(".Toastify__toast--error").filter({ hasText: textPattern });
  }

  successToast(textPattern: RegExp | string): Locator {
    return this.page.locator(".Toastify__toast--success").filter({ hasText: textPattern });
  }

  // ---- Login ----
  signInSubmitButton(): Locator {
    return this.activeForm().getByRole("button", { name: /sign in/i });
  }

  forgotPasswordButton(): Locator {
    return this.page.getByRole("button", { name: "Forgot password?" });
  }

  switchToSignUpLink(): Locator {
    return this.activeForm().getByRole("button", { name: "Create one" });
  }

  // ---- Signup: details step ----
  nameInput(): Locator {
    return this.page.getByPlaceholder("Ayan Das");
  }

  mobileInput(): Locator {
    return this.page.getByPlaceholder("Mobile number");
  }

  continueButton(): Locator {
    return this.activeForm().getByRole("button", { name: /continue|sending code/i });
  }

  switchToLoginLink(): Locator {
    return this.activeForm().getByRole("button", { name: "Sign in", exact: true });
  }

  // ---- OTP verify step (shared by signup and forgot-password) ----
  otpDigit(index: number): Locator {
    return this.page.getByLabel(`Digit ${index + 1}`);
  }

  verifyAndContinueButton(): Locator {
    return this.activeForm().getByRole("button", { name: /verify/i });
  }

  resendOtpButton(): Locator {
    return this.page.getByRole("button", { name: "Resend OTP" });
  }

  changeEmailButton(): Locator {
    return this.page.getByRole("button", { name: /change/i });
  }

  // ---- Forgot password ----
  sendCodeButton(): Locator {
    return this.activeForm().getByRole("button", { name: /send code/i });
  }

  backToSignInLink(): Locator {
    return this.activeForm().getByRole("button", { name: "Back to sign in" });
  }

  newPasswordInput(index: 0 | 1 = 0): Locator {
    // "New Password" and "Confirm Password" both render via PasswordField,
    // so there are two masked inputs on the reset step.
    return this.page.getByPlaceholder("••••••••").nth(index);
  }

  resetPasswordButton(): Locator {
    return this.activeForm().getByRole("button", { name: /reset password|continue/i });
  }

  passwordUpdatedHeading(): Locator {
    return this.heading("Password updated");
  }

  continueToLoginButton(): Locator {
    return this.page.getByRole("button", { name: /continue to login/i });
  }
}
