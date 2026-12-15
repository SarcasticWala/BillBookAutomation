import { test } from "../../src/fixtures/BaseTest";
import { EInvoicingPage } from "../../src/pages/EInvoicing/eInvoicingPage";
import { createParty } from "../../src/api/partyApi";
import { createItem } from "../../src/api/itemApi";
import { createSaleInvoice } from "../../src/api/saleApi";
import { CommonConstants } from "../../src/constants/CommonConstants";

// Assumes FEATURE_E_INVOICING is enabled on the local backend — it defaults
// to off (config/env.ts: bool("FEATURE_E_INVOICING", false)); with it off,
// /e-invoicing's "GSTR-1 Data" section never renders, but the eligibility
// badge and the disabled-without-GSTIN behaviour this test checks hold
// either way (both are plain frontend state, not behind the flag).
test("[@P1 @Regression] E-Invoicing: EINV-TC-001 B2C invoices are never e-invoiced and enabling needs a business GSTIN", async ({
  authedPage,
  authToken,
}) => {
  const suffix = CommonConstants.uniqueSuffix();

  // Self-contained fixture: a party with no GSTIN (B2C), one item, and a
  // sale invoice between them — rather than relying on seeded data that may
  // or may not contain a B2C invoice.
  const party = await createParty(authToken, {
    partyName: `${CommonConstants.PARTY_NAME_PREFIX} ${suffix}`,
    mobileNo: CommonConstants.mobileFromSuffix(suffix),
    openingBalance: 0,
    openingBalanceType: "TO_COLLECT",
  });
  const item = await createItem(authToken, {
    itemName: `${CommonConstants.ITEM_NAME_PREFIX} ${suffix}`,
    itemCode: `${CommonConstants.ITEM_CODE_PREFIX}${suffix}`.slice(0, 10),
    salePrice: CommonConstants.POS_ITEM_PRICE,
  });
  const invoice = await createSaleInvoice(authToken, {
    partyId: party.id,
    itemId: item.id,
    quantity: 1,
    amount: CommonConstants.POS_ITEM_PRICE,
    invoiceNo: `${CommonConstants.SALE_INVOICE_PREFIX}-${suffix}`,
  });

  const eInvoicingPage = new EInvoicingPage(authedPage);

  // Step 1 / Validation 1 — a B2C invoice is never e-invoiced.
  await eInvoicingPage.gotoInvoiceDetail(invoice.id);
  await eInvoicingPage.expectInvoiceNotApplicableForEInvoicing();

  // Step 2 / Validation 2 — enabling e-invoicing is refused without a
  // business GSTIN. The seeded account's own GSTIN is captured first and
  // restored afterwards, since it's shared state the rest of the suite (and
  // other runs) may depend on.
  const originalGstin = await eInvoicingPage.getCurrentGstin();
  try {
    await eInvoicingPage.setBusinessGstin("");
    await eInvoicingPage.goto();
    await eInvoicingPage.expectEnablingRefusedWithoutGstin();
  } finally {
    if (originalGstin) {
      await eInvoicingPage.gotoSettings();
      await eInvoicingPage.setBusinessGstin(originalGstin);
    }
  }
});
