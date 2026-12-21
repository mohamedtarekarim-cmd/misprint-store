/**
 * ============================================================
 *  MISPRINT. — STORE SETTINGS
 *  Everything the owner may want to change lives in this file.
 *  Edit the values between the quotes / numbers, save, done.
 * ============================================================
 */

export const storeConfig = {
  // ---------- BRAND ----------
  brandName: "MISPRINT.",
  tagline: "PRINTED ON PURPOSE",
  // Live address (used for share previews). Set NEXT_PUBLIC_SITE_URL to override, e.g. when you add your own domain.
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),

  // ---------- CONTACT & SOCIAL ----------
  instagramHandle: "wearmisprint", // without the @
  tiktokHandle: "wearmisprint", // without the @
  supportEmail: "hello@misprint.store",
  // WhatsApp (Egypt, +20): customers' orders are sent to this number via a wa.me link.
  // Format: country code 20, NO plus sign, NO leading zero, NO spaces.
  // Example: 0100 123 4567  ->  "201001234567"          <-- CHANGE ME
  whatsappNumber: "201018300375",
  whatsappDisplay: "+20 101 830 0375", // how the number is shown to customers (any format)

  // ---------- CURRENCY ----------
  defaultCurrency: "EGP" as "EGP" | "USD",
  // (Customers can switch EGP/USD in the header; this sets which one they see first.)
  // How many US dollars one Egyptian pound is worth. 0.02 = 50 EGP per 1 USD.
  // Update this when the exchange rate moves.
  usdPerEgp: 0.02,

  // ---------- SHIPPING ----------
  freeShippingThresholdEGP: 2500, // orders at or above this ship free
  // Fee (in EGP) per delivery zone. Each governorate (list at the bottom of this file) points to one of
  // these zones — change a governorate's `zone` there to re-price it.
  shippingZones: {
    "Cairo / Giza": 60,
    Alexandria: 75,
    Delta: 85,
    "Canal Cities": 90,
    "Upper Egypt": 110,
    "Red Sea / Sinai": 130,
  },
  // Delivery estimate shown to customers per zone (days)
  deliveryDays: {
    "Cairo / Giza": "1–2",
    Alexandria: "2–3",
    Delta: "2–4",
    "Canal Cities": "2–4",
    "Upper Egypt": "3–5",
    "Red Sea / Sinai": "4–6",
  },

  // ---------- PAYMENTS ----------
  // true = shown at checkout, false = hidden.
  payments: {
    cod: true, // Cash on Delivery toggle
    instapay: true,
    vodafoneCash: false, // off for now — set true (and fill vodafoneCashNumber below) to offer it
    card: false, // Set to true once Paymob (or another gateway) is wired up
  },
  instapayHandle: "01018300375", // CHANGE ME — your InstaPay address, shown at checkout with a copy button
  vodafoneCashNumber: "010 0000 0000", // CHANGE ME — your Vodafone Cash wallet number, shown at checkout
  codFeeEGP: 0, // optional extra fee (EGP) added to Cash on Delivery orders

  // ---------- PROMO CODES ----------
  // type "percent" = % off the items.   type "flat" = fixed EGP off.   type "shipping" = free shipping.
  promoCodes: [
    { code: "DROP01", type: "percent", value: 10, label: "10% off Drop 01" },
    { code: "MISPRINT100", type: "flat", value: 100, label: "100 EGP off" },
    { code: "FREESHIP", type: "shipping", value: 0, label: "Free shipping" },
  ] as { code: string; type: "percent" | "flat" | "shipping"; value: number; label: string }[],

  // Automatic discount when BOTH hoodies of a "couple pair" are in the bag.
  coupleBundleDiscountPercent: 10,

  // ---------- ANNOUNCEMENT BAR ----------
  announcements: [
    "FREE SHIPPING OVER 2,500 EGP",
    "DROP 01 LIVE",
    "PRINTED ON PURPOSE",
    "EGYPT → EVERYWHERE",
  ],

  // ---------- ORDERS WEBHOOK (optional) ----------
  // Env var: NEXT_PUBLIC_ORDER_WEBHOOK_URL  (local: .env.local, live: Vercel -> Settings -> Environment Variables)
  // Put a Google Sheets (Apps Script), Formspree or Discord webhook URL in a file called
  // .env.local like:  NEXT_PUBLIC_ORDER_WEBHOOK_URL=https://...
  // Every new order and waitlist signup is then also POSTed there as JSON.
  orderWebhookUrl: process.env.NEXT_PUBLIC_ORDER_WEBHOOK_URL || "",

  // ---------- EXCHANGES ----------
  exchangeWindowDays: 14,
};

/** "Cash on delivery, InstaPay" style list of the payment methods that are switched on above. */
export const acceptedPaymentsText = (): string => {
  const m = [storeConfig.payments.cod && "Cash on delivery", storeConfig.payments.instapay && "InstaPay", storeConfig.payments.vodafoneCash && "Vodafone Cash"].filter(Boolean) as string[];
  return m.length > 1 ? `${m.slice(0, -1).join(", ")} and ${m[m.length - 1]}` : m[0] ?? "";
};

export type Currency = "EGP" | "USD";

/** All Egyptian governorates mapped to a shipping zone from `shippingZones` above. */
export const governorates: { name: string; zone: keyof typeof storeConfig.shippingZones }[] = [
  { name: "Cairo", zone: "Cairo / Giza" },
  { name: "Giza", zone: "Cairo / Giza" },
  { name: "Alexandria", zone: "Alexandria" },
  { name: "Qalyubia", zone: "Delta" },
  { name: "Gharbia", zone: "Delta" },
  { name: "Dakahlia", zone: "Delta" },
  { name: "Sharqia", zone: "Delta" },
  { name: "Monufia", zone: "Delta" },
  { name: "Beheira", zone: "Delta" },
  { name: "Kafr El Sheikh", zone: "Delta" },
  { name: "Damietta", zone: "Delta" },
  { name: "Port Said", zone: "Canal Cities" },
  { name: "Ismailia", zone: "Canal Cities" },
  { name: "Suez", zone: "Canal Cities" },
  { name: "Fayoum", zone: "Upper Egypt" },
  { name: "Beni Suef", zone: "Upper Egypt" },
  { name: "Minya", zone: "Upper Egypt" },
  { name: "Assiut", zone: "Upper Egypt" },
  { name: "Sohag", zone: "Upper Egypt" },
  { name: "Qena", zone: "Upper Egypt" },
  { name: "Luxor", zone: "Upper Egypt" },
  { name: "Aswan", zone: "Upper Egypt" },
  { name: "Red Sea", zone: "Red Sea / Sinai" },
  { name: "New Valley", zone: "Upper Egypt" },
  { name: "Matrouh", zone: "Red Sea / Sinai" },
  { name: "North Sinai", zone: "Red Sea / Sinai" },
  { name: "South Sinai", zone: "Red Sea / Sinai" },
];


