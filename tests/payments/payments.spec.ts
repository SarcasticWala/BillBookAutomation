import { test } from "../../src/fixtures/BaseTest";
import { PaymentInPage } from "../../src/pages/Payments/paymentInPage";
import { createParty } from "../../src/api/partyApi";
import { CommonConstants } from "../../src/constants/CommonConstants";

test("[@P0 @Regression] Payments: PAY-TC-001 Payment In reduces the party balance", async ({
  authedPage,
  authToken,
}) => {
  const suffix = CommonConstants.uniqueSuffix();
  const party = await createParty(authToken, {
    partyName: `${CommonConstants.PARTY_NAME_PREFIX} ${suffix}`,
    mobileNo: CommonConstants.mobileFromSuffix(suffix),
    openingBalance: CommonConstants.PARTY_OPENING_BALANCE,
    openingBalanceType: "TO_COLLECT",
  });

  const paymentInPage = new PaymentInPage(authedPage);
  const toCollectBefore = await paymentInPage.getDashboardToCollect();

  await paymentInPage.goto();
  await paymentInPage.clickCreatePaymentIn();
  await paymentInPage.recordPayment(party.partyName, CommonConstants.PAYMENT_IN_AMOUNT);
  await paymentInPage.expectPaymentListed(party.partyName, CommonConstants.PAYMENT_IN_AMOUNT);

  await paymentInPage.expectPartyBalance(
    party.partyName,
    CommonConstants.PARTY_OPENING_BALANCE - CommonConstants.PAYMENT_IN_AMOUNT
  );
  await paymentInPage.expectDashboardToCollectDecreasedBy(
    toCollectBefore,
    CommonConstants.PAYMENT_IN_AMOUNT
  );
});
