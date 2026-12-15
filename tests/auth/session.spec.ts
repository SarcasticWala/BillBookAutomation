import { test, expect } from "../../src/fixtures";
import { SidebarNav } from "../../src/pages/SidebarNav";

test("logging out clears the session and redirects to /login", async ({ authedPage }) => {
  const sidebar = new SidebarNav(authedPage);
  await sidebar.logout();

  await expect(authedPage).toHaveURL(/\/login$/);
});

test("logging out then opening a dashboard URL redirects back to /login", async ({ authedPage }) => {
  const sidebar = new SidebarNav(authedPage);
  await sidebar.logout();
  await expect(authedPage).toHaveURL(/\/login$/);

  await authedPage.goto("/parties");
  await expect(authedPage).toHaveURL(/\/login$/);
});

test("an unauthenticated visit to a protected route redirects to /login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});
