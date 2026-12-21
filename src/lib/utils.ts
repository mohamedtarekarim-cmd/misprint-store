import { storeConfig, governorates, type Currency } from "@/config/store.config";
import { products } from "@/data/products";
import type { CartItem, ColorWay, OrderRecord, Product, SizeKey, View } from "./types";
import { SIZES } from "./types";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function formatMoney(egp: number, currency: Currency): string {
  if (currency === "USD") {
    const usd = egp * storeConfig.usdPerEgp;
    return `$${usd.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  }
  return `${Math.round(egp).toLocaleString("en-US")} EGP`;
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getColor(p: Product, colorSlug: string): ColorWay {
  return p.colors.find((c) => c.slug === colorSlug) ?? p.colors[0];
}

export function quoteFor(p: Product, option?: string): string {
  if (p.option && option) {
    const v = p.option.values.find((x) => x.name === option);
    if (v) return v.backQuote;
  }
  return p.backQuote;
}

export function quoteLines(p: Product, option?: string): string[] {
  return quoteFor(p, option).split("\n");
}

export function flatQuote(p: Product, option?: string): string {
  return quoteLines(p, option).join(" ");
}

/** Real photo for this colour + view, or undefined when none is listed (caller shows the mockup — no request, no 404). */
export function photoPath(_p: Product, c: ColorWay, view: View): string | undefined {
  return c.images?.[view];
}

export function colorStock(c: ColorWay): number {
  return SIZES.reduce((n, s) => n + c.stock[s], 0);
}

export function productStock(p: Product): number {
  return p.colors.reduce((n, c) => n + colorStock(c), 0);
}

export function isSoldOut(p: Product): boolean {
  return p.badges.includes("SOLD OUT") || productStock(p) === 0;
}

export function cartKey(slug: string, colorSlug: string, size: SizeKey, option?: string) {
  return `${slug}|${colorSlug}|${size}|${option ?? ""}`;
}

export function zoneFor(governorate: string) {
  return governorates.find((g) => g.name === governorate)?.zone;
}

export interface Totals {
  subtotal: number;
  bundleDiscount: number;
  promoDiscount: number;
  shipping: number | null; // null = governorate not chosen yet
  codFee: number;
  total: number;
  freeShipping: boolean;
  promoLabel?: string;
}

export function computeTotals(
  items: CartItem[],
  promoCode: string | null,
  governorate: string | null,
  paymentMethod: string = "COD",
): Totals {
  let subtotal = 0;
  const qtyBySlug: Record<string, number> = {};
  for (const it of items) {
    const p = getProduct(it.slug);
    if (!p) continue;
    subtotal += p.priceEGP * it.qty;
    qtyBySlug[it.slug] = (qtyBySlug[it.slug] ?? 0) + it.qty;
  }

  // Couple bundle: each matched pair gets % off
  let bundleDiscount = 0;
  const done = new Set<string>();
  for (const p of products) {
    if (!p.pairedProductSlug || done.has(p.slug)) continue;
    const partner = getProduct(p.pairedProductSlug);
    if (!partner) continue;
    const pairs = Math.min(qtyBySlug[p.slug] ?? 0, qtyBySlug[partner.slug] ?? 0);
    if (pairs > 0) {
      bundleDiscount += Math.round(((p.priceEGP + partner.priceEGP) * pairs * storeConfig.coupleBundleDiscountPercent) / 100);
    }
    done.add(p.slug);
    done.add(partner.slug);
  }

  const afterBundle = subtotal - bundleDiscount;
  const promo = promoCode
    ? storeConfig.promoCodes.find((c) => c.code.toLowerCase() === promoCode.toLowerCase())
    : undefined;
  let promoDiscount = 0;
  let promoFreeShip = false;
  if (promo) {
    if (promo.type === "percent") promoDiscount = Math.round((afterBundle * promo.value) / 100);
    if (promo.type === "flat") promoDiscount = Math.min(promo.value, afterBundle);
    if (promo.type === "shipping") promoFreeShip = true;
  }

  const afterDiscounts = afterBundle - promoDiscount;
  const freeShipping = promoFreeShip || (items.length > 0 && afterDiscounts >= storeConfig.freeShippingThresholdEGP);
  const zone = governorate ? zoneFor(governorate) : undefined;
  let shipping: number | null = null;
  if (items.length === 0) shipping = 0;
  else if (freeShipping) shipping = 0;
  else if (zone) shipping = storeConfig.shippingZones[zone];

  const codFee = paymentMethod === "COD" && items.length > 0 ? storeConfig.codFeeEGP : 0;
  const total = afterDiscounts + (shipping ?? 0) + codFee;
  return {
    subtotal,
    bundleDiscount,
    promoDiscount,
    shipping,
    codFee,
    total,
    freeShipping,
    promoLabel: promo?.label,
  };
}

export function generateOrderId(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `MSPR-${s}`;
}

export function isValidEgyptPhone(raw: string): boolean {
  const v = raw.replace(/[\s-]/g, "");
  return /^01[0125]\d{8}$/.test(v);
}

export function orderSummaryText(o: OrderRecord): string {
  const lines: string[] = [];
  lines.push(`MISPRINT. ORDER ${o.id}`);
  lines.push("");
  for (const it of o.items) {
    lines.push(`• ${it.qty}× ${it.name} — ${it.colorLabel} / ${it.size}${it.option ? ` / ${it.option}` : ""} — ${it.unitEGP * it.qty} EGP`);
  }
  lines.push("");
  lines.push(`Subtotal: ${o.totals.subtotalEGP} EGP`);
  if (o.totals.bundleDiscountEGP) lines.push(`Couple bundle: -${o.totals.bundleDiscountEGP} EGP`);
  if (o.totals.promoDiscountEGP) lines.push(`Promo${o.promoCode ? ` (${o.promoCode})` : ""}: -${o.totals.promoDiscountEGP} EGP`);
  lines.push(`Shipping: ${o.totals.shippingEGP === 0 ? "FREE" : `${o.totals.shippingEGP} EGP`}`);
  lines.push(`TOTAL: ${o.totals.totalEGP} EGP`);
  lines.push("");
  lines.push(`Name: ${o.customer.name}`);
  lines.push(`Phone: ${o.customer.phone}`);
  lines.push(`Address: ${o.customer.address}, ${o.customer.governorate}`);
  if (o.customer.notes) lines.push(`Notes: ${o.customer.notes}`);
  lines.push(`Payment: ${o.payment.method}${o.payment.reference ? ` (ref: ${o.payment.reference})` : ""}`);
  return lines.join("\n");
}

export function whatsappLink(message: string): string {
  return `https://wa.me/${storeConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export async function postWebhook(payload: unknown) {
  const url = storeConfig.orderWebhookUrl;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    /* webhook is best-effort */
  }
}

