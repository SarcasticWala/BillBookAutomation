import { API_BASE_URL } from "../config";

export interface CreatePartyParams {
  partyName: string;
  mobileNo: string;
  openingBalance: number;
  openingBalanceType: "TO_COLLECT" | "TO_PAY";
}

export interface CreatedParty {
  id: string;
  partyName: string;
}

/** Creates a party through the real backend REST endpoint (not the UI) so
 * tests can seed a party with a known opening balance fast — mirrors
 * authApi.ts's fetch style. See party.routes.ts / party.controller.ts /
 * party.service.ts for the request/response shape. */
export async function createParty(
  token: string,
  params: CreatePartyParams
): Promise<CreatedParty> {
  const res = await fetch(`${API_BASE_URL}/api/party/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Party creation failed (${res.status} ${res.statusText}) against ${API_BASE_URL}/api/party/create.\n${body}`
    );
  }

  const json = (await res.json()) as { data?: { id?: string; partyName?: string } };
  if (!json.data?.id) {
    throw new Error("Party created but the response had no id — backend API shape may have changed.");
  }
  return { id: json.data.id, partyName: json.data.partyName ?? params.partyName };
}
