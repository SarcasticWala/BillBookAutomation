# BillBook — Playwright E2E Suite

UI + functional navigation tests for the BillBook app, run entirely locally
against your own `billbook_frontend` / `billbook_backend` / MongoDB. This
folder is self-contained on purpose — no dependency on being a sibling of
those projects — so it can be moved into its own git repo at any time.

## What's covered

- **Public site** (`tests/public-site.spec.ts`) — every marketing/info route
  loads cleanly (no console errors, no 404), navbar Login button, unknown
  routes fall through to the 404 page.
- **Auth** (`tests/auth/`) — login with the seeded account, wrong-password
  and empty-field validation, forgot-password's OTP step, logout, and that
  protected routes redirect to `/login` when signed out.
- **Navigation** (`tests/navigation/`) — every sidebar link, by two
  independent paths:
  - `sidebar-navigation.spec.ts` clicks through the real sidebar (General
    links, then each collapsible group — Items, Sales, Purchases,
    Accounting), asserting the URL, the active highlight, and the page
    heading where one exists.
  - `deep-links.spec.ts` hits the same routes directly by URL, proving the
    route + auth guard work independent of ever clicking the sidebar.
  - `browser-navigation.spec.ts` — back/forward keeps the sidebar in sync.
  - `mobile-sidebar.spec.ts` — the mobile off-canvas sidebar opens/closes.
  - Also: the "Create Sales Invoice" shortcut, the business-info → Settings
    link, and that the admin-only "Demo Requests" link is absent for the
    seeded (non-admin) account.
- **Functional smoke** (`tests/functional/`) — create-and-list flows for
  Parties, Items and Expenses (happy path + the obvious validation errors),
  using the seeded account.

### Deliberately not covered yet

Multi-step flows that need their own test data first — Sales/Purchase
invoice line items, POS Billing checkout, GST e-Invoicing, Automated Bills,
Cash & Bank transfers — aren't implemented. `src/navData.ts` already lists
every one of their routes (so navigation to them is tested), and
`E2E_TEST_CASES.csv` in the main repo has the detailed manual cases to
automate next; `src/pages/` is the place to add their page objects.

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

## How auth works here

The app stores its JWT in `sessionStorage` (`billbook_token`), not
`localStorage` or a cookie — deliberate, per `billbook_frontend/src/config/api.ts`,
so Playwright's usual `storageState` reuse trick doesn't apply. Instead,
`src/fixtures.ts`'s `authedPage` fixture logs in once per worker through the
real `/api/auth/login` endpoint (not the UI — that's what `tests/auth/login.spec.ts`
is for) and seeds the token into `sessionStorage` directly, landing on
`/dashboard`. Override the account via `.env` (`SEED_USER_EMAIL` /
`SEED_USER_PASSWORD`) if you changed the seed defaults.

## Project layout

```
src/
  config.ts          Env-driven URLs + seed credentials
  fixtures.ts         authedPage / authToken test fixtures
  navData.ts          Single source of truth for every route this suite knows about
  consoleErrors.ts     Small helper to assert a page loaded with zero console errors
  api/authApi.ts       Direct REST login used only for fast test setup
  pages/               Page objects (one per screen/dialog)
tests/
  public-site.spec.ts
  auth/
  navigation/
  functional/
```
