import { test, expect } from "../../src/fixtures";
import { SidebarNav } from "../../src/pages/SidebarNav";
import { trackConsoleErrors } from "../../src/consoleErrors";
import { ALL_DASHBOARD_LINKS } from "../../src/navData";

/** Complements sidebar-navigation.spec.ts: that one proves the click path
 * (handlers + highlight), this one proves the route itself — a direct URL
 * hit (refresh, bookmark, shared link) reaches the right page under auth,
 * independent of ever clicking the sidebar. */
for (const { label, path, heading } of ALL_DASHBOARD_LINKS) {
  test(`deep link to ${path} renders "${label}" directly, past the auth guard`, async ({ authedPage }) => {
    const sidebar = new SidebarNav(authedPage);
    const errors = trackConsoleErrors(authedPage);

    await authedPage.goto(path);

    await expect.poll(() => new URL(authedPage.url()).pathname).toBe(path);
    await sidebar.expectActive(label);
    if (heading) {
      await expect(authedPage.getByRole("heading", { name: heading, exact: true }).first()).toBeVisible();
    }
    expect(errors, `console errors loading ${path} directly:\n${errors.join("\n")}`).toEqual([]);
  });
}
