import { type Page, type Locator } from "@playwright/test";
import type { NavGroup } from "../../../constants/NavData";

// Sidebar.tsx has no landmark/testid, so this pins to its distinctive,
// unlikely-to-collide width classes rather than matching by text (several
// sidebar labels, e.g. "Dashboard", also appear as page headings in the
// main content area).
const SIDEBAR_SELECTOR = 'div[class*="sm:w-60"]';

export class SidebarLocators {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  root(): Locator {
    return this.page.locator(SIDEBAR_SELECTOR);
  }

  logoutButton(): Locator {
    return this.root().getByRole("button", { name: "Log out" });
  }

  businessSettingsLink(): Locator {
    return this.root().getByTitle("Business settings");
  }

  createSalesInvoiceShortcut(): Locator {
    return this.root().getByRole("link", { name: "Create Sales Invoice" });
  }

  // Group headers are <div>s, not <button>s (NAV-TC-002 observed they are
  // not keyboard-operable) — matched by text, not role.
  groupHeader(group: NavGroup): Locator {
    return this.root().getByText(group, { exact: true });
  }

  link(label: string): Locator {
    return this.root().getByRole("link", { name: label, exact: true });
  }

  // No aria-label/testid on the mobile hamburger button — pinned to its
  // fixed-position classes instead.
  mobileMenuButton(): Locator {
    return this.page.locator("button.fixed.top-3.right-3");
  }
}
