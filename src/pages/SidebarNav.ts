import { type Page, type Locator, expect } from "@playwright/test";
import type { NavGroup } from "../navData";

/** The sidebar's own slide-in panel. Sidebar.tsx has no landmark/testid, so
 * this pins to its distinctive, unlikely-to-collide width classes rather
 * than matching by text (several sidebar labels, e.g. "Dashboard", also
 * appear as page headings in the main content area). */
const SIDEBAR_SELECTOR = 'div[class*="sm:w-60"]';

export class SidebarNav {
  readonly page: Page;
  readonly root: Locator;
  readonly logoutButton: Locator;
  readonly businessSettingsLink: Locator;
  readonly createSalesInvoiceShortcut: Locator;
  readonly mobileMenuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator(SIDEBAR_SELECTOR);
    this.logoutButton = this.root.getByRole("button", { name: "Log out" });
    this.businessSettingsLink = this.root.getByTitle("Business settings");
    this.createSalesInvoiceShortcut = this.root.getByRole("link", { name: "Create Sales Invoice" });
    this.mobileMenuButton = page.locator("button.fixed.top-3.right-3");
  }

  link(label: string): Locator {
    return this.root.getByRole("link", { name: label, exact: true });
  }

  /** Expands a collapsible section. Each authedPage starts from a fresh load
   * (see fixtures.ts), so every group is reliably collapsed beforehand —
   * this only ever needs to open, never toggle-closed. */
  async openGroup(group: NavGroup) {
    await this.root.getByText(group, { exact: true }).click();
  }

  async click(label: string) {
    await this.link(label).click();
  }

  async expectActive(label: string) {
    await expect(this.link(label)).toHaveClass(/bg-primary/);
  }

  async logout() {
    await this.logoutButton.click();
  }
}
