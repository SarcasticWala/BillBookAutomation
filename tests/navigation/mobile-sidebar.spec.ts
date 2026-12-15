import { test, expect } from "../../src/fixtures";
import { SidebarNav } from "../../src/pages/SidebarNav";

test.use({ viewport: { width: 390, height: 844 } });

test("mobile: sidebar is hidden until the menu button opens it, and a link click closes it", async ({
  authedPage,
}) => {
  const sidebar = new SidebarNav(authedPage);

  // Tailwind's -translate-x-full keeps the panel in the DOM but off-screen —
  // assert via the link being non-interactable, not absence from the DOM.
  await expect(sidebar.link("Parties")).not.toBeInViewport();

  await sidebar.mobileMenuButton.click();
  await expect(sidebar.link("Parties")).toBeInViewport();

  await sidebar.click("Parties");
  await expect(authedPage).toHaveURL(/\/parties$/);
  await expect(sidebar.link("Parties")).not.toBeInViewport();
});
