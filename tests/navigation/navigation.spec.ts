import { test, expect } from "../../src/fixtures/BaseTest";
import { SidebarPage } from "../../src/pages/common/sidebarPage";
import {
  GENERAL_LINKS,
  GROUPED_LINKS,
  type NavGroup,
} from "../../src/constants/NavData";

test.describe("Navigation", () => {
  test("[@P1 @Regression] Navigation: NAV-TC-001 every sidebar link navigates to its page and highlights as active", async ({
    authedPage,
  }) => {
    const sidebar = new SidebarPage(authedPage);

    for (const link of GENERAL_LINKS) {
      await sidebar.click(link.label);
      await sidebar.expectUrlEndsWith(link.path);
      await sidebar.expectActive(link.label);
      if (link.heading) {
        await expect(
          authedPage.getByRole("heading", { name: link.heading, exact: true })
        ).toBeVisible();
      }
    }

    for (const group of Object.keys(GROUPED_LINKS) as NavGroup[]) {
      await sidebar.openGroup(group);
      for (const link of GROUPED_LINKS[group]) {
        await sidebar.click(link.label);
        await sidebar.expectUrlEndsWith(link.path);
        await sidebar.expectActive(link.label);
        if (link.heading) {
          await expect(
            authedPage.getByRole("heading", { name: link.heading, exact: true })
          ).toBeVisible();
        }
      }
    }
  });

  test("[@P2 @Regression] Navigation: NAV-TC-002 collapsible group headers are plain divs, not keyboard-operable buttons", async ({
    authedPage,
  }) => {
    const sidebar = new SidebarPage(authedPage);
    for (const group of Object.keys(GROUPED_LINKS) as NavGroup[]) {
      await sidebar.expectGroupHeadersAreNotButtons(group);
    }
  });
});
