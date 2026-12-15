import { test, expect } from "../../src/fixtures/BaseTest";
import { ItemsPage } from "../../src/pages/Items/itemsPage";
import { CreateItemModalPage } from "../../src/pages/Items/createItemModalPage";
import { ItemDetailPage } from "../../src/pages/Items/itemDetailPage";
import { CommonConstants } from "../../src/constants/CommonConstants";

test.describe("Items", () => {
  test("[@P1 @Regression] Items: ITEM-TC-001 create a product item with mandatory fields", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.ITEM_NAME_PREFIX} ${suffix}`;
    const code = `${CommonConstants.ITEM_CODE_PREFIX}${suffix}`.slice(0, 10);

    const items = new ItemsPage(authedPage);
    await items.goto();
    await items.expectLoaded();
    await items.clickCreateItem();

    const createItem = new CreateItemModalPage(authedPage);
    await createItem.expectOpen();
    await createItem.fill({ itemName: name, itemCode: code, salePrice: "500" });
    await createItem.submit();
    await createItem.expectSaved();

    await items.expectRowVisible(name);
  });

  test("[@P1 @Regression] Items: ITEM-TC-002 mandatory field validation blocks save", async ({
    authedPage,
  }) => {
    const items = new ItemsPage(authedPage);
    await items.goto();
    await items.clickCreateItem();

    const createItem = new CreateItemModalPage(authedPage);
    await createItem.expectOpen();
    await createItem.submit();
    await createItem.expectValidationError(/item name is required/i);
    await createItem.expectValidationError(/item code is required/i);
  });

  test("[@P2 @Regression] Items: ITEM-TC-003 searching filters the items list", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.ITEM_NAME_PREFIX} Search ${suffix}`;
    const code = `${CommonConstants.ITEM_CODE_PREFIX}${suffix}`.slice(0, 10);

    const items = new ItemsPage(authedPage);
    await items.goto();
    await items.clickCreateItem();
    const createItem = new CreateItemModalPage(authedPage);
    await createItem.fill({ itemName: name, itemCode: code });
    await createItem.submit();
    await createItem.expectSaved();

    await items.search(name);
    await items.expectRowVisible(name);

    await items.search(`no-such-item-${suffix}`);
    await expect(items.locators.emptyMessage()).toBeVisible();
  });

  test("[@P1 @Regression] Items: ITEM-TC-004 the detail page shows the item's saved details", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.ITEM_NAME_PREFIX} Detail ${suffix}`;
    const code = `${CommonConstants.ITEM_CODE_PREFIX}${suffix}`.slice(0, 10);

    const items = new ItemsPage(authedPage);
    await items.goto();
    await items.clickCreateItem();
    const createItem = new CreateItemModalPage(authedPage);
    await createItem.fill({
      itemName: name,
      itemCode: code,
      hsnCode: CommonConstants.HSN_SAMPLE,
      salePrice: "750",
    });
    await createItem.submit();
    await createItem.expectSaved();

    await items.expectLoaded();
    await items.openItem(name);

    const detail = new ItemDetailPage(authedPage);
    await detail.expectLoaded(name);
    expect(await detail.readDetail("Item Code")).toBe(code);
    expect(await detail.readDetail("HSN Code")).toBe(CommonConstants.HSN_SAMPLE);
  });

  test("[@P1 @Regression] Items: ITEM-TC-005 editing an item persists the new sale price", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.ITEM_NAME_PREFIX} Edit ${suffix}`;
    const code = `${CommonConstants.ITEM_CODE_PREFIX}${suffix}`.slice(0, 10);

    const items = new ItemsPage(authedPage);
    await items.goto();
    await items.clickCreateItem();
    const createItem = new CreateItemModalPage(authedPage);
    await createItem.fill({ itemName: name, itemCode: code, salePrice: "500" });
    await createItem.submit();
    await createItem.expectSaved();

    await items.expectLoaded();
    await items.openItem(name);

    const detail = new ItemDetailPage(authedPage);
    await detail.expectLoaded(name);
    await detail.clickEdit();

    await createItem.expectOpen();
    await createItem.fill({ salePrice: "999" });
    await createItem.submitUpdate();
    await createItem.expectUpdated();

    await expect(detail.locators.salePriceMetric()).toHaveText("₹999");
  });

  test("[@P2 @Regression] Items: ITEM-TC-006 Cancel on the create modal discards without creating the item", async ({
    authedPage,
  }) => {
    const suffix = CommonConstants.uniqueSuffix();
    const name = `${CommonConstants.ITEM_NAME_PREFIX} Cancelled ${suffix}`;

    const items = new ItemsPage(authedPage);
    await items.goto();
    await items.clickCreateItem();

    const createItem = new CreateItemModalPage(authedPage);
    await createItem.fill({ itemName: name });
    await createItem.clickCancel();

    await items.expectLoaded();
    await items.search(name);
    await expect(items.locators.emptyMessage()).toBeVisible();
  });
});
