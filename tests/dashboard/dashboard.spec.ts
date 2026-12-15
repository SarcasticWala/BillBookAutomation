import { test, expect } from "../../src/fixtures/BaseTest";
import { DashboardPage } from "../../src/pages/Dashboard/dashboardPage";
import { PartiesPage } from "../../src/pages/Parties/partiesPage";

test.describe("Dashboard", () => {
  test("[@P1 @Regression] Dashboard: DASH-TC-001 To Collect / To Pay match the Parties page totals", async ({
    authedPage,
  }) => {
    const dashboard = new DashboardPage(authedPage);
    await dashboard.goto();
    await dashboard.expectLoaded();
    const dashboardKpis = await dashboard.readKpiTiles();

    const parties = new PartiesPage(authedPage);
    await parties.goto();
    await parties.expectLoaded();
    const partyStats = await parties.readStats();

    // KI-01 (PRD §7.1, accepted known issue): the Reports "Party Wise
    // Outstanding" total can diverge from this figure for parties with
    // un-aged opening balances. Dashboard vs. Parties is not affected by
    // that gap and is asserted here as an exact match.
    expect(dashboardKpis.toCollect.replace(/\s/g, "")).toBe(partyStats.toCollect.replace(/\s/g, ""));
    expect(dashboardKpis.toPay.replace(/\s/g, "")).toBe(partyStats.toPay.replace(/\s/g, ""));
  });

  test("[@P2 @Regression] Dashboard: DASH-TC-002 the header Book Demo button opens the Book a Demo page", async ({
    authedPage,
  }) => {
    const dashboard = new DashboardPage(authedPage);
    await dashboard.goto();
    await dashboard.expectLoaded();
    await dashboard.clickHeaderBookDemo();
    await expect(authedPage).toHaveURL(/\/book-demo$/);
  });

  test("[@P2 @Regression] Dashboard: DASH-TC-003 header icon buttons are accessible and respond to a click (DEF-009)", async ({
    authedPage,
  }) => {
    const dashboard = new DashboardPage(authedPage);
    await dashboard.goto();
    await dashboard.expectLoaded();
    await dashboard.expectHeaderIconButtonsAreAccessibleAndClickable();
  });

  test("[@P2 @Regression] Dashboard: DASH-TC-004 Latest Transactions renders with a matching count", async ({
    authedPage,
  }) => {
    const dashboard = new DashboardPage(authedPage);
    await dashboard.goto();
    await dashboard.expectLoaded();
    await dashboard.expectLatestTransactionsVisible();
  });
});
