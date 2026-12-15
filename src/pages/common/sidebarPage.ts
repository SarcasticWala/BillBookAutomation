import { type Page, expect } from "@playwright/test";
import { SidebarLocators } from "./locators/sidebarLocators";
import type { NavGroup } from "../../constants/NavData";

export class SidebarPage {
  page: Page;
  locators: SidebarLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = new SidebarLocators(page);
  }

  // Expands a collapsible section. Each authedPage starts from a fresh load
  // (see BaseTest.ts), so every group is reliably collapsed beforehand —
  // this only ever needs to open, never toggle-closed.
  async openGroup(group: NavGroup) {
    await this.locators.groupHeader(group).click();
  }

  async click(label: string) {
    await this.locators.link(label).click();
  }

  async expectActive(label: string) {
    await expect(this.locators.link(label)).toHaveClass(/bg-primary/);
  }

  // NavData.ts's `path` entries are route suffixes (e.g. "/items/inventory"),
  // so this anchors them to the end of the URL rather than requiring an
  // exact match.
  async expectUrlEndsWith(path: string) {
    await expect(this.page).toHaveURL(new RegExp(`${path}$`));
  }

  async logout() {
    await this.locators.logoutButton().click();
  }

  async expectGroupHeadersAreNotButtons(group: NavGroup) {
    const tagName = await this.locators.groupHeader(group).evaluate((el) => el.tagName);
    expect(tagName.toLowerCase()).toBe("div");
  }
}
