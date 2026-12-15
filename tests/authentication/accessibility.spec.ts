import { test } from "../../src/fixtures/BaseTest";
import { AuthPage } from "../../src/pages/Authentication/authPage";

test.describe("Authentication accessibility", () => {
  test("[@P3 @Regression] Authentication: A11Y-TC-001 Form labels are programmatically tied to inputs", async ({
    page,
  }) => {
    const auth = new AuthPage(page);
    await auth.goto();

    await auth.expectLabelAssociatedWithInput("Email", auth.locators.emailInput());
    await auth.expectLabelAssociatedWithInput("Password", auth.locators.passwordInput());
  });
});
