import { test, expect } from "../../src/fixtures/BaseTest";
import { ReportsPage } from "../../src/pages/Reports/reportsPage";

test.describe("Reports", () => {
  test("[@P2 @Regression] Reports: REP-TC-001 Sales Summary shows cards and applies a range filter", async ({
    authedPage,
  }) => {
    const reports = new ReportsPage(authedPage);
    await reports.goto();
    await reports.expectLoaded();

    await reports.openReport("Sales Summary");
    await reports.expectDetailOpen("Sales Summary");

    for (const label of ["Invoices", "Total Amount", "Received", "Due"]) {
      await expect(reports.locators.statCardLabel(label)).toBeVisible();
    }

    await reports.setRangeFilter("Last 7 Days");
    await expect(reports.locators.statCardValue("Total Amount")).toBeVisible();
  });

  test("[@P2 @Regression] Reports: REP-TC-002 Party Wise Outstanding renders a row per party with a status badge", async ({
    authedPage,
  }) => {
    const reports = new ReportsPage(authedPage);
    await reports.goto();
    await reports.expectLoaded();

    await reports.openReport("Party Wise Outstanding");
    await reports.expectDetailOpen("Party Wise Outstanding");

    await expect(reports.locators.table()).toBeVisible();
    const rowCount = await reports.locators.tableRows().count();
    expect(rowCount).toBeGreaterThan(0);

    const firstRow = reports.locators.tableRows().first();
    await expect(firstRow.locator("td")).toHaveCount(4);
    await expect(
      firstRow.getByText(/^(To Collect|To Pay|Settled)$/)
    ).toBeVisible();
  });

  test("[@P3 @Regression] Reports: REP-TC-003 clicking a placeholder report shows a coming-soon toast and stays on the list", async ({
    authedPage,
  }) => {
    const reports = new ReportsPage(authedPage);
    await reports.goto();
    await reports.expectLoaded();

    await reports.openReport("Balance Sheet");
    await reports.expectComingSoon("Balance Sheet");
    await reports.expectOnReportsList();
  });

  test("[@P2 @Regression] Reports: REP-TC-004 an open report survives a refresh (DEF-013)", async ({
    authedPage,
  }) => {
    const reports = new ReportsPage(authedPage);
    await reports.goto();
    await reports.expectLoaded();

    await reports.openReport("Sales Summary");
    await reports.expectDetailOpen("Sales Summary");
    await expect(authedPage).toHaveURL(/report=salesSummary/);

    await reports.reload();

    await reports.expectDetailOpen("Sales Summary");
    await expect(authedPage).toHaveURL(/report=salesSummary/);
  });
});
