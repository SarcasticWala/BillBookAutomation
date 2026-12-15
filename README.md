# BillBook — Playwright E2E Suite

UI + functional tests for the BillBook app, run entirely locally against
your own `billbook_frontend` / `billbook_backend` / MongoDB. This folder is
self-contained on purpose — no dependency on being a sibling of those
projects — so it can be moved into its own git repo at any time.

Tests automate the manual QA test pack (`BillBook QA test pack - Test
Cases.csv`), one module per CSV section.

## Page-object convention

Each module under `src/pages/<Module>/` follows the same split:

- `locators/<module>PageLocators.ts` — a `*PageLocators` class whose methods
  only return a `Locator`. No actions, no assertions, no literal test data.
- `<module>Page.ts` — a `*Page` class that builds `this.locators = new
  XxxPageLocators(page)` in its constructor and holds every action/assertion
  method, calling `this.locators.xxx()` — never a raw locator string.

Locators prefer Playwright-native queries (`getByRole`, `getByLabel`,
`getByPlaceholder`, `getByText`) first, falling back to a CSS selector, and
only to `locator("xpath=...")` when CSS truly can't express it (mainly
"climb to the parent/sibling of this text node" cases, each with a comment
explaining why). Several BillBook forms (`CreateParty.tsx`, the item/Settings
modals) never pass `id`/`name` to their inputs, so `getByLabel` can't resolve
them — those use `getByPlaceholder` or a `label + input` sibling combinator
instead; each such case is commented at the locator.

Spec files under `tests/` only instantiate `*Page` objects and call their
methods, plus simple inline `expect()`s (URL checks, etc.) — no locators, no
helper functions, no literal test data. Shared literals live in
`src/constants/CommonConstants.ts`.

## Shared account vs. disposable accounts

Most tests share one seeded account (`dev@local.test`) via the `authedPage`
fixture, for speed. A test that would otherwise **permanently mutate shared
account state** — booking a demo (one-active-request-at-a-time dedupe),
resetting a password, or saving a real Settings GSTIN change — instead signs
up its own disposable account first via `AuthPage.signUpNewAccount()`. See
the comments in `tests/book-demo/book-demo.spec.ts`,
`tests/settings/settings.spec.ts` and `AUTH-TC-012` in
`tests/authentication/login.spec.ts`.

Parties/Items/Sales fixtures (party, item, invoice records) are created
either through the UI (when the CRUD flow itself is what's under test) or
via the direct REST API helpers in `src/api/` (when they're just setup for
a different flow, e.g. Payments/POS/E-Invoicing) — both use a
`CommonConstants.uniqueSuffix()`-tagged name so repeated runs never collide.
Items have no delete capability in the product, so item fixtures accumulate
in the seeded account across runs by design.

## One-time setup

```bash
npm install
npx playwright install        # downloads the browser binaries
cp .env.example .env           # only needed if your ports/seed creds differ
```

## Before every run

This suite drives your **already-running** local stack — it does not start
anything for you. In three terminals:

```bash
# 1. MongoDB running locally (mongodb://127.0.0.1:27017)

# 2. billbook_backend
npm run dev      # also run `npm run seed` once beforehand if you haven't
                  # (creates dev@local.test / Password123!)

# 3. billbook_frontend
npm run dev
```

Then:

```bash
npm test                 # all browsers (chromium, firefox, webkit, mobile-chrome)
npm run test:chromium    # just chromium, fastest for local iteration
npm run test:headed      # watch it click through the app
npm run test:ui          # Playwright's interactive UI mode
npm run report           # open the last HTML report
```

Note: `playwright.config.ts` runs `fullyParallel: true` with no worker cap,
across 4 browser projects. Tests that touch the shared seeded account's
balances/stats (Parties, Dashboard KPIs) can occasionally see a stale read
if another worker mutates the same data mid-run — a known trade-off of the
shared-account design, not a product bug.

## How auth works here

The app stores its JWT in `sessionStorage` (`billbook_token`), not
`localStorage` or a cookie — deliberate, per `billbook_frontend/src/config/api.ts`,
so Playwright's usual `storageState` reuse trick doesn't apply. Instead,
`src/fixtures/BaseTest.ts`'s `authedPage` fixture logs in once per worker
through the real `/api/auth/login` endpoint (not the UI — that's what
`tests/authentication/login.spec.ts` is for) and seeds the token into
`sessionStorage` directly, landing on `/dashboard`. Override the account via
`.env` (`SEED_USER_EMAIL` / `SEED_USER_PASSWORD`) if you changed the seed
defaults.

## Project layout

```
src/
  config.ts                 Env-driven URLs + seed credentials
  fixtures/BaseTest.ts       test/expect re-export + authedPage/authToken fixtures
  constants/
    NavData.ts               Every sidebar route + expected heading
    CommonConstants.ts       Shared literal test data
  logger/Logger.ts           Console-only leveled logger for catch-block diagnostics
  utils/consoleErrors.ts     Asserts a page loaded with zero console errors
  api/                       Direct REST helpers (login, create party/item/sale)
                              used only for fast test setup
  pages/                     Page objects, one folder per module (see above)
tests/
  authentication/            AUTH-TC-*, A11Y-TC-001
  dashboard/                 DASH-TC-*
  book-demo/                 DEMO-TC-*
  parties/                   PARTY-TC-*
  items/                     ITEM-TC-*
  sales/                     SINV-TC-*
  payments/                  PAY-TC-*
  pos-billing/               POS-TC-* (assumes FEATURE_POS_BILLING=true locally)
  e-invoicing/                EINV-TC-* (assumes FEATURE_E_INVOICING=true locally)
  reports/                   REP-TC-*
  settings/                   SET-TC-*
  public-site/                LAND-TC-*
  navigation/                 NAV-TC-*
  functional/expenses.spec.ts Pre-existing Expenses smoke test (not in the CSV)
```
