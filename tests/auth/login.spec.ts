import { test, expect } from "@playwright/test";
import { LoginPage } from "../../src/pages/LoginPage";
import { SEED_EMAIL, SEED_PASSWORD } from "../../src/config";

test.describe("Login", () => {
  test("valid seeded credentials sign in and land on the dashboard", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(SEED_EMAIL, SEED_PASSWORD);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
  });

  test("wrong password shows an error and stays on /login", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(SEED_EMAIL, "definitely-wrong-password");

    await expect(page.getByText(/login failed|invalid/i)).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("empty fields are rejected client-side, no request sent", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();

    let loginRequestFired = false;
    page.on("request", (req) => {
      if (req.url().endsWith("/api/auth/login")) loginRequestFired = true;
    });

    await login.submitButton.click();

    await expect(page.getByText("Enter your email")).toBeVisible();
    await expect(page.getByText("Enter your password")).toBeVisible();
    expect(loginRequestFired).toBe(false);
  });

  // Needs a working (or absent) OTP email provider on the backend — with
  // none configured it falls back to a dev code and this just works; with
  // one configured but broken (e.g. an expired Gmail OAuth refresh token)
  // send-otp throws instead, and this test fails for that environment
  // reason rather than a real regression. See GMAIL_OTP_SETUP_GUIDE.md.
  test("Forgot password sends a code and advances to the verify step", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.forgotPasswordButton.click();

    await expect(page.getByRole("heading", { name: "Reset password" })).toBeVisible();
    await page.getByPlaceholder("you@company.com").fill(SEED_EMAIL);
    await page.getByRole("button", { name: /send code/i }).click();

    await expect(page.getByRole("heading", { name: "Verify OTP" })).toBeVisible();
  });
});
