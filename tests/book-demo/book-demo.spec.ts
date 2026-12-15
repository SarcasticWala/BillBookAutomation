import { test, expect } from "../../src/fixtures/BaseTest";
import { AuthPage } from "../../src/pages/Authentication/authPage";
import { BookDemoPage } from "../../src/pages/BookDemo/bookDemoPage";
import { CommonConstants } from "../../src/constants/CommonConstants";

test.describe("Book a Demo", () => {
  test("[@P1 @Regression] Book a Demo: DEMO-TC-001 submitting valid details books a demo", async ({
    page,
  }) => {
    // DEMO-TC-001/002 book a real demo request, and the backend blocks a
    // second one while the first is still PENDING/SCHEDULED — booking
    // against the shared seeded account would leak a pending demo into
    // every other test run and permanently block future bookings there.
    // A disposable account avoids that, exactly as AUTH-TC-012 does for
    // password reset.
    const signupSuffix = CommonConstants.uniqueSuffix();
    const auth = new AuthPage(page);
    await auth.signUpNewAccount({
      name: `QA Demo User ${signupSuffix}`,
      email: `qa.demo.${signupSuffix}@example.test`,
      password: CommonConstants.VALID_NEW_PASSWORD,
      mobile: CommonConstants.mobileFromSuffix(signupSuffix),
    });

    const bookDemo = new BookDemoPage(page);
    const suffix = CommonConstants.uniqueSuffix();
    await bookDemo.goto();
    await bookDemo.expectLoaded();
    await bookDemo.fillAndSubmit({
      name: `QA Demo ${suffix}`,
      mobile: CommonConstants.mobileFromSuffix(suffix),
      email: `qa.booking.${suffix}@example.test`,
    });
    await bookDemo.expectBookedSuccessfully();
    await expect(bookDemo.locators.requestsTable()).toBeVisible();
  });

  test("[@P2 @Regression] Book a Demo: DEMO-TC-002 a second booking while one is pending is deduped", async ({
    page,
  }) => {
    const signupSuffix = CommonConstants.uniqueSuffix();
    const auth = new AuthPage(page);
    await auth.signUpNewAccount({
      name: `QA Demo User ${signupSuffix}`,
      email: `qa.demo.${signupSuffix}@example.test`,
      password: CommonConstants.VALID_NEW_PASSWORD,
      mobile: CommonConstants.mobileFromSuffix(signupSuffix),
    });

    const bookDemo = new BookDemoPage(page);
    const suffix = CommonConstants.uniqueSuffix();
    await bookDemo.goto();
    await bookDemo.expectLoaded();
    await bookDemo.fillAndSubmit({
      name: `QA Demo ${suffix}`,
      mobile: CommonConstants.mobileFromSuffix(suffix),
    });
    await bookDemo.expectBookedSuccessfully();

    await bookDemo.fillAndSubmit({ name: `QA Demo Again ${suffix}` });
    await bookDemo.expectDeduped();
  });

  test("[@P1 @Regression] Book a Demo: DEMO-TC-003 mandatory field validation blocks submit", async ({
    authedPage,
  }) => {
    const bookDemo = new BookDemoPage(authedPage);
    await bookDemo.goto();
    await bookDemo.expectLoaded();

    await bookDemo.clearName();
    await bookDemo.clearMobile();
    await bookDemo.submit();
    await bookDemo.expectFieldError("Please enter your name");
    await bookDemo.expectFieldError("Enter a valid 10-digit mobile number");
  });
});
