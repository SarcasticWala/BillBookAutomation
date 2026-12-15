import { type Page, expect } from "@playwright/test";
import { AuthPageLocators } from "./locators/authPageLocators";
import { LOGIN_API_PATH } from "../../config";
import { CommonConstants } from "../../constants/CommonConstants";

export class AuthPage {
  page: Page;
  locators: AuthPageLocators;
  private loginRequestFired = false;

  constructor(page: Page) {
    this.page = page;
    this.locators = new AuthPageLocators(page);
  }

  // ---- Network watching/simulation, shared by AUTH-TC-002 and AUTH-TC-004 ----
  // Must be called before the action under test: the listener/route only
  // sees requests made after it is registered.
  watchForLoginRequest() {
    this.loginRequestFired = false;
    this.page.on("request", (req) => {
      if (req.url().endsWith(LOGIN_API_PATH)) this.loginRequestFired = true;
    });
  }

  expectNoLoginRequestWasSent() {
    expect(this.loginRequestFired).toBe(false);
  }

  async simulateLoginNetworkFailure() {
    await this.page.route(`**${LOGIN_API_PATH}`, (route) => route.abort());
  }

  async goto(mode?: "login" | "signup") {
    const qs = mode === "signup" ? "?mode=signup" : "";
    await this.page.goto(`/login${qs}`, { waitUntil: "domcontentloaded" });
  }

  // ---- Sign-in ----
  async fillLogin(email: string, password: string) {
    await this.locators.emailInput().fill(email);
    await this.locators.passwordInput().fill(password);
  }

  async submitLogin(email: string, password: string) {
    await this.fillLogin(email, password);
    await this.locators.signInSubmitButton().click();
  }

  async clickSignIn() {
    await this.locators.signInSubmitButton().click();
  }

  async fillPassword(password: string) {
    await this.locators.passwordInput().fill(password);
  }

  async expectLoggedInToDashboard() {
    await expect(this.page).toHaveURL(/\/dashboard$/);
  }

  async expectOnLoginPage() {
    await expect(this.locators.heading("Welcome back")).toBeVisible();
    await expect(this.page).toHaveURL(/\/login$/);
  }

  async expectWrongCredentialsError() {
    await expect(this.locators.errorToast(/invalid email or password/i)).toBeVisible();
  }

  async expectServerUnreachableError() {
    await expect(this.page.getByText(CommonConstants.SERVER_UNREACHABLE_MESSAGE)).toBeVisible();
  }

  async togglePasswordVisibility() {
    await this.locators.passwordToggle().click();
  }

  async expectPasswordMasked() {
    await expect(this.locators.passwordInput()).toHaveAttribute("type", "password");
  }

  async expectPasswordVisible() {
    await expect(this.locators.passwordInput()).toHaveAttribute("type", "text");
  }

  async clickForgotPassword() {
    await this.locators.forgotPasswordButton().click();
  }

  async clickCreateAccountTab() {
    await this.locators.createAccountTab().click();
  }

  async clickSignInTab() {
    await this.locators.signInTab().click();
  }

  // ---- Field validation ----
  async expectFieldError(message: string) {
    await expect(this.locators.fieldError(message)).toBeVisible();
  }

  // ---- Signup: details step ----
  async fillSignupDetails(opts: { name?: string; email?: string; password?: string; mobile?: string }) {
    if (opts.name !== undefined) await this.locators.nameInput().fill(opts.name);
    if (opts.email !== undefined) await this.locators.emailInput().fill(opts.email);
    if (opts.password !== undefined) await this.locators.passwordInput().fill(opts.password);
    if (opts.mobile !== undefined) await this.locators.mobileInput().fill(opts.mobile);
  }

  async submitSignupDetails() {
    await this.locators.continueButton().click();
  }

  async expectVerifyOtpStep() {
    await expect(this.locators.heading("Verify OTP")).toBeVisible();
  }

  // ---- OTP (shared by signup + forgot-password verify steps) ----
  async fillOtp(code: string) {
    await this.locators.otpDigit(0).click();
    await this.page.keyboard.type(code);
  }

  async submitOtp() {
    await this.locators.verifyAndContinueButton().click();
  }

  async expectAccountCreated() {
    await expect(this.locators.successToast(/account created/i)).toBeVisible();
  }

  // Full signup -> OTP -> dashboard flow in one call, for specs that just
  // need a throwaway logged-in account (Book a Demo / Settings dedupe and
  // save tests) rather than exercising signup itself.
  async signUpNewAccount(opts: { name: string; email: string; password: string; mobile: string }) {
    await this.goto("signup");
    await this.fillSignupDetails(opts);
    await this.submitSignupDetails();
    await this.expectVerifyOtpStep();
    await this.waitForDevOtpAutofill();
    await this.submitOtp();
    await this.expectAccountCreated();
    await this.expectLoggedInToDashboard();
  }

  // ---- Forgot password ----
  async expectResetPasswordStep() {
    await expect(this.locators.heading("Reset password")).toBeVisible();
  }

  async submitForgotEmail(email: string) {
    await this.locators.emailInput().fill(email);
    await this.locators.sendCodeButton().click();
  }

  async clickSendCode() {
    await this.locators.sendCodeButton().click();
  }

  async clickBackToSignIn() {
    await this.locators.backToSignInLink().click();
  }

  async setNewPassword(password: string, confirmPassword: string) {
    await this.locators.newPasswordInput(0).fill(password);
    await this.locators.newPasswordInput(1).fill(confirmPassword);
    await this.locators.resetPasswordButton().click();
  }

  async expectPasswordUpdated() {
    await expect(this.locators.passwordUpdatedHeading()).toBeVisible();
  }

  async clickContinueToLogin() {
    await this.locators.continueToLoginButton().click();
  }

  // In local dev with no real email provider configured, the backend returns
  // the OTP in the send-otp response and Login.tsx auto-fills it (see
  // showDevCode() in billbook_frontend/src/pages/Login.tsx) — so there is
  // nothing to read from a mailbox, just wait for the boxes to populate.
  // NOTE: if this environment's OTP provider is configured but broken (a
  // known local issue — an expired Gmail OAuth refresh token makes send-otp
  // throw instead of returning a dev code), this wait will time out for an
  // environment reason, not a product regression.
  async waitForDevOtpAutofill() {
    await expect(this.locators.otpDigit(5)).not.toHaveValue("");
  }

  // ---- A11Y-TC-001: label/input association ----
  async expectLabelAssociatedWithInput(labelText: string, input = this.locators.emailInput()) {
    const inputId = await input.getAttribute("id");
    expect(inputId, `${labelText} field has no id`).toBeTruthy();
    const label = this.page.locator(`label[for="${inputId}"]`).filter({ hasText: labelText });
    await expect(label).toHaveCount(1);
  }
}
