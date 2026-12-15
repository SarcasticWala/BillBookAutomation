/** Literal test data shared across specs — never hardcode these inline in a
 * test file; import from here instead. */
export class CommonConstants {
  // ---- Timing ----
  static readonly DEFAULT_TIMEOUT_MS = 30_000;

  // ---- Auth / validation payloads ----
  static readonly INVALID_EMAIL = "not-an-email";
  static readonly WRONG_PASSWORD = "definitely-wrong-password";
  static readonly WEAK_PASSWORD = "weak";
  // An arbitrary password value for tests that only care that *some* value
  // is present (masking toggle, client-side-blocked submit) — not its content.
  static readonly ANY_PASSWORD = "whatever-password";
  // Valid *format*, not a registered account — used where the UI must not
  // reveal whether an email exists (AUTH-TC-003 style generic error).
  static readonly RANDOM_UNREGISTERED_EMAIL = `qa.random.${Date.now()}@example.test`;
  // 8+ chars, upper+lower+digit — satisfies both the client's and the
  // backend's password strength rule.
  static readonly VALID_NEW_PASSWORD = "QaPass1234";
  static readonly SERVER_UNREACHABLE_MESSAGE = /can't reach the server/i;

  // ---- Party / GSTIN / PAN fixtures ----
  // Valid format, wrong mod-36 check digit (last char changed from V to X).
  static readonly GSTIN_BAD_CHECKSUM = "27AAPFU0939F1ZX";
  static readonly GSTIN_VALID = "27AAPFU0939F1ZV";
  static readonly GSTIN_MALFORMED = "INVALID123";
  static readonly PAN_INVALID = "12345";
  static readonly MOBILE_WITH_LETTERS = "98abc12";

  // ---- Item fixtures ----
  static readonly HSN_SAMPLE = "8471";

  // ---- Payments / POS / E-Invoicing fixtures (PAY-TC-001, POS-TC-001,
  // EINV-TC-001) ----
  static readonly PARTY_NAME_PREFIX = "QA Party";
  static readonly ITEM_NAME_PREFIX = "QA Item";
  static readonly ITEM_CODE_PREFIX = "QAITM";
  static readonly SALE_INVOICE_PREFIX = "QA-INV";
  static readonly PARTY_OPENING_BALANCE = 10_000;
  static readonly PAYMENT_IN_AMOUNT = 4_000;
  static readonly POS_ITEM_PRICE = 200;
  static readonly POS_UNDERPAID_SPLIT = 150;

  /** Appends Date.now() so re-running a case never collides with leftover
   * data from a previous run (mirrors the CSV's "<ts>" convention). */
  static uniqueSuffix(): string {
    return String(Date.now());
  }

  /** A plausible-looking, unique 10-digit mobile number derived from a
   * uniqueSuffix() value, for API-seeded party fixtures. */
  static mobileFromSuffix(suffix: string): string {
    return `9${suffix}`.slice(0, 10);
  }

  /** Today's date as yyyy-mm-dd, for filling date inputs. */
  static today(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
