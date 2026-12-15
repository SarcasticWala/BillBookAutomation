import { test as base, expect, type Page } from "@playwright/test";
import { apiLogin } from "../api/authApi";
import { SEED_EMAIL, SEED_PASSWORD, TOKEN_STORAGE_KEY } from "../config";

type TestFixtures = {
  /** A page that is already authenticated and sitting on /dashboard.
   * Starts from a fresh load each test, so sidebar/group UI state (which
   * groups are expanded) is always reset to its default-collapsed state. */
  authedPage: Page;
};

type WorkerFixtures = {
  /** Seeded account's JWT, fetched once per worker via the real API. */
  authToken: string;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  authToken: [
    async ({}, use) => {
      const token = await apiLogin(SEED_EMAIL, SEED_PASSWORD);
      await use(token);
    },
    { scope: "worker" },
  ],

  authedPage: async ({ page, authToken }, use) => {
    // The app keeps its JWT in sessionStorage (deliberately, see
    // billbook_frontend/src/config/api.ts), which Playwright's storageState
    // does not capture — so it's seeded directly instead. Deliberately NOT
    // page.addInitScript: that re-runs on every navigation in this page, so
    // a logout test's follow-up page.goto() would have it silently
    // re-inject the token and undo the logout. A plain evaluate() after one
    // real load sets it exactly once; sessionStorage then survives further
    // same-origin navigations on its own, same as a real browser tab.
    await page.goto("/login");
    await page.evaluate(
      ([key, token]) => window.sessionStorage.setItem(key, token),
      [TOKEN_STORAGE_KEY, authToken] as [string, string]
    );
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard$/);
    await use(page);
  },
});

export { expect };
