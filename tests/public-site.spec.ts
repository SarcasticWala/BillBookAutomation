import { test, expect } from "@playwright/test";
import { trackConsoleErrors } from "../src/consoleErrors";
import { PUBLIC_ROUTES } from "../src/navData";

for (const route of PUBLIC_ROUTES) {
  test(`public route ${route.path} loads without console errors`, async ({ page }) => {
    const errors = trackConsoleErrors(page);
    const response = await page.goto(route.path);
    expect(response?.ok()).toBeTruthy();
    await expect(page.getByText("Page not found")).toHaveCount(0);
    expect(errors, `console errors on ${route.path}:\n${errors.join("\n")}`).toEqual([]);
  });
}

test("navbar Login button navigates to /login on the sign-in tab", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Login", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator("form").getByRole("button", { name: /sign in/i })).toBeVisible();
});

test("unknown route shows the 404 page", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist");
  expect(response?.status()).toBe(200); // SPA fallback — React renders the 404 UI, not a server 404
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
