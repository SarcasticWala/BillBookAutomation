import { API_BASE_URL, LOGIN_API_PATH } from "../config";

/** Logs in through the real backend REST endpoint (not the UI) to get a JWT
 * fast for test setup. The actual login *form* still gets exercised by
 * tests/auth/login.spec.ts. */
export async function apiLogin(email: string, password: string): Promise<string> {
  const res = await fetch(`${API_BASE_URL}${LOGIN_API_PATH}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Seed-account login failed (${res.status} ${res.statusText}) against ${API_BASE_URL}${LOGIN_API_PATH}.\n` +
        `${body}\n\n` +
        `Checklist: is MongoDB running, is billbook_backend's "npm run dev" up, ` +
        `and has "npm run seed" been run in billbook_backend so ${email} exists?`
    );
  }

  const json = (await res.json()) as { token?: string };
  if (!json.token) {
    throw new Error("Login succeeded but the response had no token — backend API shape may have changed.");
  }
  return json.token;
}
