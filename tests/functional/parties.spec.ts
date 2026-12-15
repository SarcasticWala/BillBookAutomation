import { test, expect } from "../../src/fixtures";
import { PartiesPage, CreatePartyPage } from "../../src/pages/PartiesPage";

function uniqueMobile(): string {
  // 10 digits, doesn't start with 0 — matches the field's own numeric-only,
  // maxLength-10 constraint (billbook_frontend CreateParty.tsx).
  return "9" + Date.now().toString().slice(-9);
}

test("creates a party with just the required fields and it appears in the list", async ({ authedPage }) => {
  const parties = new PartiesPage(authedPage);
  const partyName = `Playwright Party ${Date.now()}`;

  await parties.goto();
  await parties.createPartyButton.click();
  await expect(authedPage).toHaveURL(/\/parties\/create-party$/);
  await expect(authedPage.getByRole("heading", { name: "Create Party" })).toBeVisible();

  const form = new CreatePartyPage(authedPage);
  await form.fillRequired(partyName, uniqueMobile());
  await form.save();

  await expect(authedPage.getByText("Party created successfully")).toBeVisible();
  await expect(authedPage).toHaveURL(/\/parties$/);
  await expect(authedPage.getByText(partyName, { exact: true })).toBeVisible();
});

test("rejects an empty party name", async ({ authedPage }) => {
  const parties = new PartiesPage(authedPage);
  await parties.goto();
  await parties.createPartyButton.click();

  const form = new CreatePartyPage(authedPage);
  await form.mobileInput.fill(uniqueMobile());
  await form.save();

  await expect(authedPage.getByText("Party name is required")).toBeVisible();
  await expect(authedPage).toHaveURL(/\/parties\/create-party$/);
});

test("rejects a mobile number that isn't 10 digits", async ({ authedPage }) => {
  const parties = new PartiesPage(authedPage);
  await parties.goto();
  await parties.createPartyButton.click();

  const form = new CreatePartyPage(authedPage);
  await form.fillRequired(`Playwright Party ${Date.now()}`, "123");
  await form.save();

  await expect(authedPage.getByText("Enter a valid 10-digit mobile number")).toBeVisible();
  await expect(authedPage).toHaveURL(/\/parties\/create-party$/);
});
