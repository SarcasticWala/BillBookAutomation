import { test, expect } from "../../src/fixtures";
import { SidebarNav } from "../../src/pages/SidebarNav";
import { trackConsoleErrors } from "../../src/consoleErrors";
import { GENERAL_LINKS, GROUPED_LINKS, type NavGroup } from "../../src/navData";

async function assertLanded(
  page: import("@playwright/test").Page,
  sidebar: SidebarNav,
  label: string,
  path: string,
  heading?: string
) {
  await expect.poll(() => new URL(page.url()).pathname).toBe(path);
  await sidebar.expectActive(label);
  if (heading) {
    await expect(page.getByRole("heading", { name: heading, exact: true }).first()).toBeVisible();
  }
}

test.describe("Sidebar — General section", () => {
  for (const { label, path, heading } of GENERAL_LINKS) {
    test(`clicking "${label}" navigates to ${path} and highlights it`, async ({ authedPage }) => {
      const sidebar = new SidebarNav(authedPage);
      const errors = trackConsoleErrors(authedPage);

      await sidebar.click(label);
      await assertLanded(authedPage, sidebar, label, path, heading);

      expect(errors, `console errors after clicking "${label}":\n${errors.join("\n")}`).toEqual([]);
    });
  }
});

for (const group of Object.keys(GROUPED_LINKS) as NavGroup[]) {
  test.describe(`Sidebar — ${group} section`, () => {
    test(`expanding "${group}" and visiting each of its links`, async ({ authedPage }) => {
      const sidebar = new SidebarNav(authedPage);
      await sidebar.openGroup(group);

      for (const { label, path, heading } of GROUPED_LINKS[group]) {
        const errors = trackConsoleErrors(authedPage);

        await sidebar.click(label);
        await assertLanded(authedPage, sidebar, label, path, heading);

        expect(errors, `console errors after clicking "${label}":\n${errors.join("\n")}`).toEqual([]);
      }
    });
  });
}

test("Business settings link opens /settings", async ({ authedPage }) => {
  const sidebar = new SidebarNav(authedPage);
  await sidebar.businessSettingsLink.click();

  await expect(authedPage).toHaveURL(/\/settings$/);
  await expect(authedPage.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
});

test('"Create Sales Invoice" shortcut opens the new-invoice form', async ({ authedPage }) => {
  const sidebar = new SidebarNav(authedPage);
  await sidebar.createSalesInvoiceShortcut.click();

  await expect(authedPage).toHaveURL(/\/sales\/create-invoice$/);
});

test("Demo Requests admin link is not shown to the seeded (non-admin) account", async ({ authedPage }) => {
  const sidebar = new SidebarNav(authedPage);
  await expect(sidebar.link("Demo Requests")).toHaveCount(0);
});
