import { test, expect } from "../../src/fixtures/BaseTest";
import { AuthPage } from "../../src/pages/Authentication/authPage";
import { SidebarPage } from "../../src/pages/common/sidebarPage";
import { CommonConstants } from "../../src/constants/CommonConstants";
import { SEED_EMAIL, SEED_PASSWORD, TOKEN_STORAGE_KEY } from "../../src/config";
import { DashboardPage } from "../../src/pages/Dashboard/dashboardPage";

test.describe("Authentication", () => {
  test("[@P0 @Regression] Authentication: AUTH-TC-001 Valid login lands on dashboard and stores the token in sessionStorage", async ({
    page,
  }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.submitLogin(SEED_EMAIL, SEED_PASSWORD);
    await auth.expectLoggedInToDashboard();

    const token = await page.evaluate(
      (key) => window.sessionStorage.getItem(key),
      TOKEN_STORAGE_KEY
    );
    expect(token).toBeTruthy();
  });

  test("[@P0 @Regression] Authentication: AUTH-TC-002 Empty and malformed inputs are blocked client-side with no login request", async ({
    page,
  }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    auth.watchForLoginRequest();

    await auth.clickSignIn();
    await auth.expectFieldError("Enter your email");
    await auth.expectFieldError("Enter your password");

    await auth.submitLogin(CommonConstants.INVALID_EMAIL, CommonConstants.ANY_PASSWORD);
    auth.expectNoLoginRequestWasSent();
  });

  test("[@P0 @Regression] Authentication: AUTH-TC-003 Wrong password shows a generic error that does not reveal whether the email exists", async ({
    page,
  }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.submitLogin(SEED_EMAIL, CommonConstants.WRONG_PASSWORD);
    await auth.expectWrongCredentialsError();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("[@P1 @Regression] Authentication: AUTH-TC-004 Network failure on login shows a recoverable error", async ({
    page,
  }) => {
    const auth = new AuthPage(page);
    await auth.simulateLoginNetworkFailure();
    await auth.goto();
    await auth.submitLogin(SEED_EMAIL, SEED_PASSWORD);

    await auth.expectServerUnreachableError();
    await expect(page).toHaveURL(/\/login$/);
    await expect(auth.locators.emailInput()).toHaveValue(SEED_EMAIL);
  });

  test("[@P2 @Regression] Authentication: AUTH-TC-005 Eye button toggles password masking", async ({ page }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.fillPassword(CommonConstants.ANY_PASSWORD);

    await auth.expectPasswordMasked();
    await auth.togglePasswordVisibility();
    await auth.expectPasswordVisible();
    await auth.togglePasswordVisibility();
    await auth.expectPasswordMasked();
  });

  test("[@P1 @Regression] Authentication: AUTH-TC-006 A new tab does not inherit the session (token in sessionStorage)", async ({
    authedPage,
  }) => {
    await expect(authedPage).toHaveURL(/\/dashboard$/);
    const token = await authedPage.evaluate(
      (key) => window.sessionStorage.getItem(key),
      TOKEN_STORAGE_KEY
    );
    expect(token).toBeTruthy();

    const newPage = await authedPage.context().newPage();
    await newPage.goto("/dashboard");
    await expect(newPage).toHaveURL(/\/login$/);
    const newPageToken = await newPage.evaluate(
      (key) => window.sessionStorage.getItem(key),
      TOKEN_STORAGE_KEY
    );
    expect(newPageToken).toBeNull();
    await newPage.close();
  });

  test("[@P1 @Regression] Authentication: AUTH-TC-007 Refresh keeps the user logged in on a deep link", async ({
    authedPage,
  }) => {
    await expect(authedPage).toHaveURL(/\/dashboard$/);
    await authedPage.reload();
    await expect(authedPage).toHaveURL(/\/dashboard$/);
    await new DashboardPage(authedPage).expectLoaded();
  });

  test("[@P0 @Regression] Authentication: AUTH-TC-008 Logout clears the session and protected routes redirect to login", async ({
    authedPage,
  }) => {
    const sidebar = new SidebarPage(authedPage);
    await sidebar.logout();
    await expect(authedPage).toHaveURL(/\/login$/);
    const token = await authedPage.evaluate(
      (key) => window.sessionStorage.getItem(key),
      TOKEN_STORAGE_KEY
    );
    expect(token).toBeNull();

    await authedPage.goBack();
    await expect(authedPage).toHaveURL(/\/login$/);

    await authedPage.goto("/sales/invoices");
    await expect(authedPage).toHaveURL(/\/login$/);
  });

  test("[@P1 @Regression] Authentication: AUTH-TC-009 Create-account form validates every mandatory field inline", async ({
    page,
  }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.clickCreateAccountTab();
    await auth.submitSignupDetails();

    await auth.expectFieldError("Enter your name");
    await auth.expectFieldError("Enter your email");
    await auth.expectFieldError("Enter a password");
    await auth.expectFieldError("Enter a valid 10-digit mobile number");
  });

  test("[@P0 @Regression] Authentication: AUTH-TC-010 Signup needs email OTP verification before the account is created", async ({
    page,
  }) => {
    const ts = CommonConstants.uniqueSuffix();
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.clickCreateAccountTab();
    await auth.fillSignupDetails({
      name: `QA User ${ts}`,
      email: `qa+${ts}@example.test`,
      password: CommonConstants.VALID_NEW_PASSWORD,
      mobile: CommonConstants.mobileFromSuffix(ts),
    });
    await auth.submitSignupDetails();
    await auth.expectVerifyOtpStep();

    // See AuthPage.waitForDevOtpAutofill()'s comment: this needs a working (or
    // absent) OTP email provider locally — a broken-but-configured one makes
    // send-otp throw and this times out for an environment reason.
    await auth.waitForDevOtpAutofill();
    await auth.submitOtp();
    await auth.expectAccountCreated();
    await auth.expectLoggedInToDashboard();
  });

  test("[@P1 @Regression] Authentication: AUTH-TC-011 Reset view validates email and can return to sign-in", async ({
    page,
  }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.clickForgotPassword();
    await auth.expectResetPasswordStep();

    await auth.clickSendCode();
    await auth.expectFieldError("Enter your email");

    await auth.clickBackToSignIn();
    await auth.expectOnLoginPage();
  });

  test("[@P1 @Regression] Authentication: AUTH-TC-012 Reset via OTP invalidates the old password immediately", async ({
    page,
  }) => {
    // Resetting the password is destructive, so this must never target the
    // shared seeded account (every other test, and the authToken worker
    // fixture, depend on SEED_PASSWORD staying valid). The CSV's own
    // precondition calls for "a dedicated reset test account" — this test
    // creates its own, throwaway, via signup, exactly for that reason.
    const ts = CommonConstants.uniqueSuffix();
    const email = `qa.reset+${ts}@example.test`;
    const originalPassword = CommonConstants.VALID_NEW_PASSWORD;
    const newPassword = `${CommonConstants.VALID_NEW_PASSWORD}New`;

    const auth = new AuthPage(page);
    await auth.goto();
    await auth.clickCreateAccountTab();
    await auth.fillSignupDetails({
      name: `QA Reset ${ts}`,
      email,
      password: originalPassword,
      mobile: CommonConstants.mobileFromSuffix(ts),
    });
    await auth.submitSignupDetails();
    await auth.waitForDevOtpAutofill();
    await auth.submitOtp();
    await auth.expectLoggedInToDashboard();

    const sidebar = new SidebarPage(page);
    await sidebar.logout();

    await auth.goto();
    await auth.clickForgotPassword();
    await auth.submitForgotEmail(email);
    await auth.waitForDevOtpAutofill();
    await auth.setNewPassword(newPassword, newPassword);
    await auth.expectPasswordUpdated();

    await auth.clickContinueToLogin();
    await auth.submitLogin(email, originalPassword);
    await auth.expectWrongCredentialsError();

    await auth.goto();
    await auth.submitLogin(email, newPassword);
    await auth.expectLoggedInToDashboard();
  });
});
