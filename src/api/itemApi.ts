import { API_BASE_URL } from "../config";

export interface CreateItemParams {
  itemName: string;
  itemCode: string;
  salePrice: number;
}

export interface CreatedItem {
  id: string;
  itemName: string;
}

/** Creates a PRODUCT item through the real backend REST endpoint (not the
 * UI) so tests can seed an item with a known sale price fast. The route is
 * multipart/form-data (it accepts up to 5 images alongside the fields — see
 * item.routes.ts), so this sends FormData rather than JSON, using the exact
 * field names CreateItemModal.tsx sends. No tax/GST rate is set, so the
 * created item's line total always equals its salePrice exactly. */
export async function createItem(token: string, params: CreateItemParams): Promise<CreatedItem> {
  const formData = new FormData();
  formData.append("itemType", "PRODUCT");
  formData.append("itemName", params.itemName);
  formData.append("itemCode", params.itemCode);
  formData.append("itemProductType", "NEW");
  formData.append("salePrice", String(params.salePrice));
  formData.append("isSaleTaxApplicable", "false");
  formData.append("hasSerialisationOn", "false");
  formData.append("openingStock", "100");

  const res = await fetch(`${API_BASE_URL}/api/item/create`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Item creation failed (${res.status} ${res.statusText}) against ${API_BASE_URL}/api/item/create.\n${body}`
    );
  }

  const json = (await res.json()) as {
    data?: { id?: string; itemName?: string; name?: string };
  };
  if (!json.data?.id) {
    throw new Error("Item created but the response had no id — backend API shape may have changed.");
  }
  return { id: json.data.id, itemName: json.data.itemName ?? json.data.name ?? params.itemName };
}
