import { API_BASE_URL } from "../config";

export interface CreateSaleInvoiceParams {
  partyId: string;
  itemId: string;
  quantity: number;
  amount: number;
  invoiceNo: string;
}

export interface CreatedSaleInvoice {
  id: string;
  invioceNo: string;
}

/** Creates a minimal sale invoice through the real backend REST endpoint
 * (not the UI) so EINV-TC-001 can seed a B2C invoice (a party with no
 * GSTIN) fast and self-contained. Money is server-authoritative — see
 * invoice.shared.ts's computeInvoiceTotals — so only partyId and one line
 * item (carrying its own totalAmount) are required; everything else
 * defaults sensibly (including eInvoice.status: "NOT_APPLICABLE" — see
 * SaleInvoice.ts). */
export async function createSaleInvoice(
  token: string,
  params: CreateSaleInvoiceParams
): Promise<CreatedSaleInvoice> {
  const res = await fetch(`${API_BASE_URL}/api/sale/create-sale`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      partyId: params.partyId,
      invioceNo: params.invoiceNo,
      itemDetails: [
        { itemId: params.itemId, quantity: params.quantity, totalAmount: params.amount },
      ],
      receivedAmount: params.amount,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Sale invoice creation failed (${res.status} ${res.statusText}) against ${API_BASE_URL}/api/sale/create-sale.\n${body}`
    );
  }

  const json = (await res.json()) as { data?: { id?: string; invioceNo?: string } };
  if (!json.data?.id) {
    throw new Error(
      "Sale invoice created but the response had no id — backend API shape may have changed."
    );
  }
  return { id: json.data.id, invioceNo: json.data.invioceNo ?? params.invoiceNo };
}
