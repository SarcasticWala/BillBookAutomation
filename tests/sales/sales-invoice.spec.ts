import { test, expect } from "../../src/fixtures/BaseTest";
import { SalesInvoicesPage } from "../../src/pages/Sales/salesInvoicesPage";
import { CreateSalesInvoicePage } from "../../src/pages/Sales/createSalesInvoicePage";
import { InvoiceDetailPage } from "../../src/pages/Sales/invoiceDetailPage";
import { createParty } from "../../src/api/partyApi";
import { createItem } from "../../src/api/itemApi";
import { CommonConstants } from "../../src/constants/CommonConstants";

test.describe("Sales Invoice", () => {
  test("[@P0 @Regression] Sales Invoice: SINV-TC-001 creating a fully-paid invoice lists it as Paid", async ({
    authedPage,
    authToken,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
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
    const invoiceNo = `${CommonConstants.SALE_INVOICE_PREFIX}-${suffix}`;

    const createInvoice = new CreateSalesInvoicePage(authedPage);
    await createInvoice.goto();
    await createInvoice.expectLoaded();
    await createInvoice.pickExistingParty(party.partyName);
    await createInvoice.fillInvoiceDetails({ invoiceNo, invoiceDate: CommonConstants.today() });
    await createInvoice.addExistingItem(item.itemName);
    await createInvoice.checkFullyPaid();
    await createInvoice.submit();
    await createInvoice.expectSaved();

    const invoices = new SalesInvoicesPage(authedPage);
    await invoices.expectLoaded();
    await invoices.expectRowVisible(invoiceNo);
    expect(await invoices.readStatusFor(invoiceNo)).toBe("Paid");
  });

  test("[@P0 @Regression] Sales Invoice: SINV-TC-002 mandatory field validation blocks save", async ({
    authedPage,
  }) => {
    const createInvoice = new CreateSalesInvoicePage(authedPage);
    await createInvoice.goto();
    await createInvoice.expectLoaded();
    await createInvoice.submit();
    await createInvoice.expectValidationError(/party is required/i);
  });

  test("[@P1 @Regression] Sales Invoice: SINV-TC-003 Cash + Online must add up to Received Amount (DEF-001)", async ({
    authedPage,
    authToken,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const party = await createParty(authToken, {
      partyName: `${CommonConstants.PARTY_NAME_PREFIX} Split ${suffix}`,
      mobileNo: CommonConstants.mobileFromSuffix(suffix),
      openingBalance: 0,
      openingBalanceType: "TO_COLLECT",
    });
    const item = await createItem(authToken, {
      itemName: `${CommonConstants.ITEM_NAME_PREFIX} Split ${suffix}`,
      itemCode: `${CommonConstants.ITEM_CODE_PREFIX}S${suffix}`.slice(0, 10),
      salePrice: CommonConstants.POS_ITEM_PRICE,
    });
    const invoiceNo = `${CommonConstants.SALE_INVOICE_PREFIX}-SPLIT-${suffix}`;

    const createInvoice = new CreateSalesInvoicePage(authedPage);
    await createInvoice.goto();
    await createInvoice.pickExistingParty(party.partyName);
    await createInvoice.fillInvoiceDetails({ invoiceNo, invoiceDate: CommonConstants.today() });
    await createInvoice.addExistingItem(item.itemName);

    await createInvoice.setReceivedAmount(CommonConstants.POS_ITEM_PRICE);
    // Cash + Online (0 + 0) deliberately does not add up to Received — the
    // exact DEF-001 regression: this used to save silently.
    await createInvoice.submit();
    await expect(
      createInvoice.locators.errorToast(/cash \+ online payment must add up to the received amount/i)
    ).toBeVisible();
    await createInvoice.expectLoaded();

    await createInvoice.setCashOnlineSplit(CommonConstants.POS_ITEM_PRICE, 0);
    await createInvoice.submit();
    await createInvoice.expectSaved();
  });

  test("[@P1 @Regression] Sales Invoice: SINV-TC-004 the detail page shows the correct grand total and status", async ({
    authedPage,
    authToken,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const party = await createParty(authToken, {
      partyName: `${CommonConstants.PARTY_NAME_PREFIX} Detail ${suffix}`,
      mobileNo: CommonConstants.mobileFromSuffix(suffix),
      openingBalance: 0,
      openingBalanceType: "TO_COLLECT",
    });
    const item = await createItem(authToken, {
      itemName: `${CommonConstants.ITEM_NAME_PREFIX} Detail ${suffix}`,
      itemCode: `${CommonConstants.ITEM_CODE_PREFIX}D${suffix}`.slice(0, 10),
      salePrice: CommonConstants.POS_ITEM_PRICE,
    });
    const invoiceNo = `${CommonConstants.SALE_INVOICE_PREFIX}-DET-${suffix}`;

    const createInvoice = new CreateSalesInvoicePage(authedPage);
    await createInvoice.goto();
    await createInvoice.pickExistingParty(party.partyName);
    await createInvoice.fillInvoiceDetails({ invoiceNo, invoiceDate: CommonConstants.today() });
    await createInvoice.addExistingItem(item.itemName);
    await createInvoice.checkFullyPaid();
    await createInvoice.submit();
    await createInvoice.expectSaved();

    const invoices = new SalesInvoicesPage(authedPage);
    await invoices.openInvoiceDetail(invoiceNo);

    const detail = new InvoiceDetailPage(authedPage);
    await detail.expectLoaded(invoiceNo);
    expect(await detail.readRow("Grand Total")).toBe(`₹${CommonConstants.POS_ITEM_PRICE}`);
    await detail.expectStatus("PAID");
  });

  test("[@P1 @Regression] Sales Invoice: SINV-TC-005 voiding an invoice locks it from further edits", async ({
    authedPage,
    authToken,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const party = await createParty(authToken, {
      partyName: `${CommonConstants.PARTY_NAME_PREFIX} Void ${suffix}`,
      mobileNo: CommonConstants.mobileFromSuffix(suffix),
      openingBalance: 0,
      openingBalanceType: "TO_COLLECT",
    });
    const item = await createItem(authToken, {
      itemName: `${CommonConstants.ITEM_NAME_PREFIX} Void ${suffix}`,
      itemCode: `${CommonConstants.ITEM_CODE_PREFIX}V${suffix}`.slice(0, 10),
      salePrice: CommonConstants.POS_ITEM_PRICE,
    });
    const invoiceNo = `${CommonConstants.SALE_INVOICE_PREFIX}-VOID-${suffix}`;

    const createInvoice = new CreateSalesInvoicePage(authedPage);
    await createInvoice.goto();
    await createInvoice.pickExistingParty(party.partyName);
    await createInvoice.fillInvoiceDetails({ invoiceNo, invoiceDate: CommonConstants.today() });
    await createInvoice.addExistingItem(item.itemName);
    await createInvoice.checkFullyPaid();
    await createInvoice.submit();
    await createInvoice.expectSaved();

    const invoices = new SalesInvoicesPage(authedPage);
    await invoices.voidInvoice(invoiceNo);
    await invoices.expectVoided();
    expect(await invoices.readStatusFor(invoiceNo)).toBe("Void");

    await invoices.openRowActionsMenu(invoiceNo);
    await expect(invoices.locators.editMenuItem()).toHaveCount(0);
    await expect(invoices.locators.voidMenuItem()).toHaveCount(0);
  });

  test("[@P2 @Regression] Sales Invoice: SINV-TC-006 searching filters the invoice list", async ({
    authedPage,
    authToken,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const party = await createParty(authToken, {
      partyName: `${CommonConstants.PARTY_NAME_PREFIX} Search ${suffix}`,
      mobileNo: CommonConstants.mobileFromSuffix(suffix),
      openingBalance: 0,
      openingBalanceType: "TO_COLLECT",
    });
    const item = await createItem(authToken, {
      itemName: `${CommonConstants.ITEM_NAME_PREFIX} Search ${suffix}`,
      itemCode: `${CommonConstants.ITEM_CODE_PREFIX}X${suffix}`.slice(0, 10),
      salePrice: CommonConstants.POS_ITEM_PRICE,
    });
    const invoiceNo = `${CommonConstants.SALE_INVOICE_PREFIX}-SRCH-${suffix}`;

    const createInvoice = new CreateSalesInvoicePage(authedPage);
    await createInvoice.goto();
    await createInvoice.pickExistingParty(party.partyName);
    await createInvoice.fillInvoiceDetails({ invoiceNo, invoiceDate: CommonConstants.today() });
    await createInvoice.addExistingItem(item.itemName);
    await createInvoice.checkFullyPaid();
    await createInvoice.submit();
    await createInvoice.expectSaved();

    const invoices = new SalesInvoicesPage(authedPage);
    await invoices.search(invoiceNo);
    await invoices.expectRowVisible(invoiceNo);

    await invoices.search(`no-such-invoice-${suffix}`);
    await expect(invoices.locators.emptyMessage()).toBeVisible();
  });
});
