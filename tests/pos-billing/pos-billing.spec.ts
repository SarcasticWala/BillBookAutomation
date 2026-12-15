import { test } from "../../src/fixtures/BaseTest";
import { PosBillingPage } from "../../src/pages/POSBilling/posBillingPage";
import { createItem } from "../../src/api/itemApi";
import { CommonConstants } from "../../src/constants/CommonConstants";

// Assumes FEATURE_POS_BILLING is enabled on the local backend — it defaults
// to off (config/env.ts: bool("FEATURE_POS_BILLING", false)), in which case
// /pos-billing's API calls would 403/404 rather than the page working at all.
test("[@P0 @Regression] POS Billing: POS-TC-001 POS rejects checkout unless payment covers the full total", async ({
  authedPage,
  authToken,
}) => {
  const suffix = CommonConstants.uniqueSuffix();
  const item = await createItem(authToken, {
    itemName: `${CommonConstants.ITEM_NAME_PREFIX} ${suffix}`,
    itemCode: `${CommonConstants.ITEM_CODE_PREFIX}${suffix}`.slice(0, 10),
    salePrice: CommonConstants.POS_ITEM_PRICE,
  });

  const posBillingPage = new PosBillingPage(authedPage);
  await posBillingPage.goto();

  // Step 1 — scan/add the item; cart shows it with the full total.
  await posBillingPage.addItemToCart(item.itemName);
  await posBillingPage.expectCartItem(item.itemName, CommonConstants.POS_ITEM_PRICE);

  // Step 2 — an underpaid split is rejected; no invoice is created.
  await posBillingPage.addPaymentSplit(CommonConstants.POS_UNDERPAID_SPLIT);
  await posBillingPage.clickCompleteSale();
  await posBillingPage.expectCheckoutRejected(item.itemName);

  // Step 3 — topping the same split up to the full total completes the sale.
  await posBillingPage.setSplitAmount(CommonConstants.POS_ITEM_PRICE);
  await posBillingPage.clickCompleteSale();
  await posBillingPage.expectSaleCompleted();
});
