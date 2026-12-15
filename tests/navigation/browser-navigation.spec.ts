import { test, expect } from "../../src/fixtures";
import { SidebarNav } from "../../src/pages/SidebarNav";

test("browser back/forward move between dashboard pages and the sidebar stays in sync", async ({
  authedPage,
}) => {
  const sidebar = new SidebarNav(authedPage);

  await sidebar.click("Parties");
  await expect(authedPage).toHaveURL(/\/parties$/);

  await sidebar.click("Reports");
  await expect(authedPage).toHaveURL(/\/reports$/);

  await authedPage.goBack();
  await expect(authedPage).toHaveURL(/\/parties$/);
  await sidebar.expectActive("Parties");

  await authedPage.goBack();
  await expect(authedPage).toHaveURL(/\/dashboard$/);
  await sidebar.expectActive("Dashboard");

  await authedPage.goForward();
  await expect(authedPage).toHaveURL(/\/parties$/);
  await sidebar.expectActive("Parties");
});
