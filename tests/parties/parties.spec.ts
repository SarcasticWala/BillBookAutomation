import { test, expect } from "../../src/fixtures/BaseTest";
import { PartiesPage } from "../../src/pages/Parties/partiesPage";
import { CreatePartyPage } from "../../src/pages/Parties/createPartyPage";
import { PartyDetailPage } from "../../src/pages/Parties/partyDetailPage";
import { CommonConstants } from "../../src/constants/CommonConstants";

test.describe("Parties", () => {
  test("[@P1 @Regression] Parties: PARTY-TC-001 create a party with mandatory fields only", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.PARTY_NAME_PREFIX} ${suffix}`;
    const mobile = CommonConstants.mobileFromSuffix(suffix);

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.expectLoaded();
    await createParty.fill({ name, mobile });
    await createParty.submit();
    await createParty.expectSaved();

    const parties = new PartiesPage(authedPage);
    await parties.expectLoaded();
    await parties.expectRowVisible(name);

    await parties.deleteParty(name);
    await parties.expectDeleted();
  });

  test("[@P1 @Regression] Parties: PARTY-TC-002 mandatory field validation blocks save", async ({
    authedPage,
  }) => {
    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.expectLoaded();

    await createParty.submit();
    await createParty.expectValidationError(/party name is required/i);

    await createParty.fill({ name: "Validation Test Party", mobile: "12345" });
    await createParty.submit();
    await createParty.expectValidationError(/enter a valid 10-digit mobile number/i);
  });

  test("[@P2 @Regression] Parties: PARTY-TC-003 a malformed GSTIN is rejected", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({
      name: `${CommonConstants.PARTY_NAME_PREFIX} GST ${suffix}`,
      mobile: CommonConstants.mobileFromSuffix(suffix),
      gstin: CommonConstants.GSTIN_MALFORMED,
    });
    await createParty.submit();
    await createParty.expectValidationError(/enter a valid 15-character gstin/i);
  });

  test("[@P2 @Regression] Parties: PARTY-TC-004 an invalid PAN is rejected", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({
      name: `${CommonConstants.PARTY_NAME_PREFIX} PAN ${suffix}`,
      mobile: CommonConstants.mobileFromSuffix(suffix),
      pan: CommonConstants.PAN_INVALID,
    });
    await createParty.submit();
    await createParty.expectValidationError(/enter a valid pan number/i);
  });

  test("[@P1 @Regression] Parties: PARTY-TC-005 an exact name+mobile duplicate is blocked (DEF-005)", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.PARTY_NAME_PREFIX} Dup ${suffix}`;
    const mobile = CommonConstants.mobileFromSuffix(suffix);

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name, mobile });
    await createParty.submit();
    await createParty.expectSaved();

    await createParty.goto();
    await createParty.fill({ name, mobile });
    await createParty.submit();
    await createParty.expectDuplicateBlocked(name);

    const parties = new PartiesPage(authedPage);
    await parties.goto();
    await parties.deleteParty(name);
    await parties.expectDeleted();
  });

  test("[@P2 @Regression] Parties: PARTY-TC-006 a shared mobile with a different name warns but does not block", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const mobile = CommonConstants.mobileFromSuffix(suffix);
    const firstName = `${CommonConstants.PARTY_NAME_PREFIX} Shared A ${suffix}`;
    const secondName = `${CommonConstants.PARTY_NAME_PREFIX} Shared B ${suffix}`;

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name: firstName, mobile });
    await createParty.submit();
    await createParty.expectSaved();

    await createParty.goto();
    await createParty.fill({ name: secondName, mobile });
    await createParty.expectDuplicateMobileWarning();
    await createParty.submit();
    await createParty.expectSaved();

    const parties = new PartiesPage(authedPage);
    await parties.goto();
    await parties.deleteParty(firstName);
    await parties.expectDeleted();
    await parties.goto();
    await parties.deleteParty(secondName);
    await parties.expectDeleted();
  });

  test("[@P1 @Regression] Parties: PARTY-TC-007 the profile page shows the party's saved details", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.PARTY_NAME_PREFIX} Profile ${suffix}`;
    const mobile = CommonConstants.mobileFromSuffix(suffix);

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name, mobile, gstin: CommonConstants.GSTIN_VALID, partyType: "Supplier" });
    await createParty.submit();
    await createParty.expectSaved();

    const parties = new PartiesPage(authedPage);
    await parties.expectLoaded();
    await parties.openParty(name);

    const detail = new PartyDetailPage(authedPage);
    await detail.expectLoaded(name);
    expect(await detail.readDetail("Mobile Number")).toBe(mobile);
    expect(await detail.readDetail("Party Type")).toBe("Supplier");
    expect(await detail.readDetail("GSTIN")).toBe(CommonConstants.GSTIN_VALID);

    await parties.goto();
    await parties.deleteParty(name);
    await parties.expectDeleted();
  });

  test("[@P1 @Regression] Parties: PARTY-TC-008 editing a party persists the change", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.PARTY_NAME_PREFIX} Edit ${suffix}`;
    const updatedName = `${name} Updated`;
    const mobile = CommonConstants.mobileFromSuffix(suffix);

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name, mobile });
    await createParty.submit();
    await createParty.expectSaved();

    const parties = new PartiesPage(authedPage);
    await parties.expectLoaded();
    await parties.openParty(name);

    const detail = new PartyDetailPage(authedPage);
    await detail.expectLoaded(name);
    await detail.clickEditParty();

    await createParty.expectLoaded();
    await createParty.fill({ name: updatedName });
    await createParty.submitUpdate();
    await createParty.expectUpdated();

    await parties.expectLoaded();
    await parties.expectRowVisible(updatedName);

    await parties.deleteParty(updatedName);
    await parties.expectDeleted();
  });

  test("[@P1 @Regression] Parties: PARTY-TC-009 deleting a party removes it from the list", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.PARTY_NAME_PREFIX} Delete ${suffix}`;
    const mobile = CommonConstants.mobileFromSuffix(suffix);

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name, mobile });
    await createParty.submit();
    await createParty.expectSaved();

    const parties = new PartiesPage(authedPage);
    await parties.expectLoaded();
    await parties.expectRowVisible(name);
    await parties.deleteParty(name);
    await parties.expectDeleted();
    await parties.expectRowNotVisible(name);
  });

  test("[@P2 @Regression] Parties: PARTY-TC-010 dismissing the delete confirmation keeps the party", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.PARTY_NAME_PREFIX} Keep ${suffix}`;
    const mobile = CommonConstants.mobileFromSuffix(suffix);

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name, mobile });
    await createParty.submit();
    await createParty.expectSaved();

    const parties = new PartiesPage(authedPage);
    await parties.expectLoaded();
    await parties.dismissDeleteConfirmation(name);
    await parties.expectRowVisible(name);

    await parties.deleteParty(name);
    await parties.expectDeleted();
  });

  test("[@P2 @Regression] Parties: PARTY-TC-011 searching filters the parties list", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.PARTY_NAME_PREFIX} Search ${suffix}`;
    const mobile = CommonConstants.mobileFromSuffix(suffix);

    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name, mobile });
    await createParty.submit();
    await createParty.expectSaved();

    const parties = new PartiesPage(authedPage);
    await parties.expectLoaded();
    await parties.search(name);
    await parties.expectRowVisible(name);

    await parties.search(`no-such-party-${suffix}`);
    await expect(parties.locators.emptyMessage()).toBeVisible();

    await parties.search("");
    await parties.deleteParty(name);
    await parties.expectDeleted();
  });

  test("[@P2 @Regression] Parties: PARTY-TC-012 Cancel on the create form discards and returns to the list", async ({
    authedPage,
  }) => {
    const createParty = new CreatePartyPage(authedPage);
    await createParty.goto();
    await createParty.fill({ name: "Should Not Be Saved" });
    await createParty.clickCancel();

    const parties = new PartiesPage(authedPage);
    await parties.expectLoaded();
    await expect(authedPage).toHaveURL(/\/parties$/);
    await parties.expectRowNotVisible("Should Not Be Saved");
  });
});
