/** Mirrors billbook_frontend/src/components/partial/sidebarNav.ts (NAV_MATCHES)
 * and Sidebar.tsx's rendered links. Kept as data so the same routes drive
 * both the click-through sidebar test and the direct deep-link test. */
export type NavLink = {
  label: string;
  path: string;
  /** Expected <h1> text, where the page reliably renders one. Omit to skip
   * the heading assertion for that page and rely on URL + active-nav-state
   * checks only. */
  heading?: string;
};

export const GENERAL_LINKS: NavLink[] = [
  { label: "Dashboard", path: "/dashboard", heading: "Dashboard" },
  { label: "Parties", path: "/parties", heading: "Parties" },
  { label: "Reports", path: "/reports", heading: "Reports" },
  { label: "Book a Demo", path: "/book-demo" },
];

export type NavGroup = "Items" | "Sales" | "Purchases" | "Accounting";

export const GROUPED_LINKS: Record<NavGroup, NavLink[]> = {
  Items: [
    { label: "Inventory", path: "/items/inventory", heading: "Items" },
    { label: "Godown", path: "/items/godown" },
  ],
  Sales: [
    { label: "Sales Invoice", path: "/sales/invoices", heading: "Sales Invoices" },
    { label: "Quotation / Estimate", path: "/sales/quotation", heading: "Quotation / Estimate" },
    { label: "Payment In", path: "/sales/paymentin", heading: "Payment In" },
    { label: "Sales Return", path: "/sales/return", heading: "Sales Return" },
    { label: "Credit Note", path: "/sales/creditnote", heading: "Credit Notes" },
    { label: "Proforma Invoice", path: "/sales/proforma", heading: "Proforma Invoice" },
  ],
  Purchases: [
    { label: "Purchase Invoice", path: "/purchases/purchaseInvoice", heading: "Purchase Invoices" },
    { label: "Debit Note", path: "/purchases/debitnote", heading: "Debit Note" },
    { label: "Purchase Return", path: "/purchases/purchaseReturn", heading: "Purchase Return" },
    { label: "Payment Out", path: "/purchases/paymentout", heading: "Payment Out" },
    { label: "Purchase Order", path: "/purchases/purchaseorder", heading: "Purchase Orders" },
  ],
  Accounting: [
    { label: "Cash & Bank", path: "/cash-bank", heading: "Cash & Bank" },
    { label: "E-Invoicing", path: "/e-invoicing", heading: "GST e-Invoicing" },
    { label: "Automated Bills", path: "/automated-bills", heading: "Automated Bills" },
    { label: "Expenses", path: "/expenses", heading: "Expenses" },
    { label: "POS Billing", path: "/pos-billing", heading: "POS Billing" },
  ],
};

export const ALL_DASHBOARD_LINKS: NavLink[] = [
  ...GENERAL_LINKS,
  ...Object.values(GROUPED_LINKS).flat(),
];

/** Public marketing/info routes — no auth, no dashboard chrome. */
export const PUBLIC_ROUTES: { path: string; heading?: string }[] = [
  { path: "/" },
  { path: "/features" },
  { path: "/gst-e-invoicing" },
  { path: "/inventory-management" },
  { path: "/about" },
  { path: "/blog" },
  { path: "/contact" },
  { path: "/privacy-policy" },
  { path: "/terms-conditions" },
  { path: "/refund-policy" },
];
