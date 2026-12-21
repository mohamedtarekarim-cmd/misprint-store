"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Banknote, Check, Copy, CreditCard, Smartphone, Wallet } from "lucide-react";
import { governorates, storeConfig } from "@/config/store.config";
import { useStore } from "@/context/StoreContext";
import type { OrderRecord } from "@/lib/types";
import { cn, computeTotals, generateOrderId, getColor, getProduct, isValidEgyptPhone, postWebhook, zoneFor } from "@/lib/utils";
import GarmentImage from "./GarmentImage";
import { MetaRule } from "./ui";

type Pay = "COD" | "InstaPay" | "Vodafone Cash" | "Card";

function CopyBtn({ text, label }: { text: string; label: string }) {
  const { toast } = useStore();
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        toast(`${label} copied`);
      }}
      className="label flex min-h-10 items-center gap-2 border border-ink px-3 text-[10.5px] transition-colors hover:bg-ink hover:text-bone"
    >
      <Copy size={13} /> COPY
    </button>
  );
}

export default function CheckoutView() {
  const router = useRouter();
  const { items, hydrated, fmt, promo, clearCart, saveOrder, applyPromo, removePromo } = useStore();
  const [f, setF] = useState({ name: "", phone: "", email: "", governorate: "", area: "", street: "", building: "", apartment: "", notes: "" });
  const [pay, setPay] = useState<Pay>("COD");
  const [ref, setRef] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  const totals = computeTotals(items, promo, f.governorate || null, pay);
  const zone = f.governorate ? zoneFor(f.governorate) : undefined;

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 3) e.name = "Enter your full name.";
    if (!isValidEgyptPhone(f.phone)) e.phone = "Enter an 11-digit Egyptian mobile (010 / 011 / 012 / 015).";
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "That email doesn’t look right.";
    if (!f.governorate) e.governorate = "Choose your governorate.";
    if (!f.area.trim()) e.area = "Enter your area.";
    if (!f.street.trim()) e.street = "Enter your street.";
    if (!f.building.trim()) e.building = "Enter building no. / name.";
    if (pay === "Card") e.pay = "Card payment is not available yet.";
    setErrors(e);
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    const e = validate();
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(`f-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(true);
    const id = generateOrderId();
    const order: OrderRecord = {
      id,
      createdAt: new Date().toISOString(),
      status: "Confirmed",
      customer: {
        name: f.name.trim(),
        phone: f.phone.replace(/[\s-]/g, ""),
        email: f.email.trim() || undefined,
        governorate: f.governorate,
        address: [f.area, f.street, `Bldg ${f.building}`, f.apartment && `Apt ${f.apartment}`].filter(Boolean).map((s) => String(s).trim()).join(", "),
        notes: f.notes.trim() || undefined,
      },
      payment: { method: pay as OrderRecord["payment"]["method"], reference: ref.trim() || undefined },
      items: items.flatMap((it) => {
        const p = getProduct(it.slug);
        if (!p) return [];
        const c = getColor(p, it.colorSlug);
        return [{ slug: p.slug, name: p.name.replace(/[“”]/g, ""), colorLabel: c.label, colorSlug: c.slug, size: it.size, option: it.option, qty: it.qty, unitEGP: p.priceEGP }];
      }),
      totals: {
        subtotalEGP: totals.subtotal,
        bundleDiscountEGP: totals.bundleDiscount,
        promoDiscountEGP: totals.promoDiscount,
        shippingEGP: totals.shipping ?? 0,
        codFeeEGP: totals.codFee,
        totalEGP: totals.total,
      },
      promoCode: promo ?? undefined,
    };
    // write synchronously too so /order-confirmed always finds it, even on a hard reload
    try {
      const prev = JSON.parse(localStorage.getItem("misprint.orders.v1") || "[]");
      localStorage.setItem("misprint.orders.v1", JSON.stringify([order, ...prev]));
    } catch {
      /* ignore */
    }
    saveOrder(order);
    void postWebhook({ type: "order", ...order });
    clearCart();
    router.push(`/order-confirmed?id=${id}`);
  };

  if (hydrated && items.length === 0 && !busy) {
    return (
      <div className="mx-auto max-w-xl px-4 py-28 text-center">
        <p className="display text-6xl">YOUR BAG IS EMPTY.</p>
        <p className="mt-3 text-ink/65">Nothing to check out yet.</p>
        <Link href="/shop" className="btn mt-8">SHOP DROP 01</Link>
      </div>
    );
  }

  const err = (k: string) => (errors[k] ? <p className="mt-1.5 text-xs text-spell" role="alert">{errors[k]}</p> : null);
  const payOpt = (v: Pay, title: string, sub: string, icon: React.ReactNode, enabled: boolean) => (
    <label
      key={v}
      className={cn("flex cursor-pointer items-start gap-3 border p-4 transition-colors", pay === v ? "border-ink bg-ink/[0.03]" : "border-stone", !enabled && "cursor-not-allowed opacity-50")}
    >
      <input type="radio" name="pay" value={v} checked={pay === v} disabled={!enabled} onChange={() => setPay(v)} className="mt-1 h-4 w-4 accent-ink" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-display text-lg font-bold uppercase leading-none">{icon} {title}</span>
        <span className="mt-1 block text-xs text-ink/60">{sub}</span>
        {pay === v && v === "InstaPay" && (
          <span className="mt-3 block space-y-3 border-t border-stone pt-3">
            <span className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm">{storeConfig.instapayHandle}</span>
              <CopyBtn text={storeConfig.instapayHandle} label="InstaPay handle" />
            </span>
            <span className="block text-xs text-ink/60">Send {fmt(totals.total)} to the handle above, then add the reference number (optional) so we can match it.</span>
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="InstaPay reference number (optional)" className="field" />
          </span>
        )}
        {pay === v && v === "Vodafone Cash" && (
          <span className="mt-3 block space-y-3 border-t border-stone pt-3">
            <span className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm">{storeConfig.vodafoneCashNumber}</span>
              <CopyBtn text={storeConfig.vodafoneCashNumber.replace(/\s/g, "")} label="Vodafone Cash number" />
            </span>
            <span className="block text-xs text-ink/60">Transfer {fmt(totals.total)} to this number, then note the transaction (optional).</span>
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Transaction note / last 4 digits (optional)" className="field" />
          </span>
        )}
      </span>
    </label>
  );

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 md:px-8 md:pt-14">
      <MetaRule kicker="SECURE CHECKOUT" />
      <h1 className="display mb-10 text-6xl md:text-7xl">CHECKOUT</h1>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="space-y-10 lg:col-span-7">
          <section>
            <h2 className="label mb-4 border-b border-ink pb-2">1 — CUSTOMER DETAILS</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2" id="f-name">
                <label className="label mb-1.5 block text-[10px] text-ink/60">FULL NAME *</label>
                <input className="field" value={f.name} onChange={set("name")} autoComplete="name" />
                {err("name")}
              </div>
              <div id="f-phone">
                <label className="label mb-1.5 block text-[10px] text-ink/60">MOBILE (EGYPT) *</label>
                <input className="field" value={f.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="01X XXXX XXXX" />
                {err("phone")}
              </div>
              <div id="f-email">
                <label className="label mb-1.5 block text-[10px] text-ink/60">EMAIL (OPTIONAL)</label>
                <input className="field" value={f.email} onChange={set("email")} inputMode="email" autoComplete="email" />
                {err("email")}
              </div>
            </div>
          </section>

          <section>
            <h2 className="label mb-4 border-b border-ink pb-2">2 — DELIVERY ADDRESS</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2" id="f-governorate">
                <label className="label mb-1.5 block text-[10px] text-ink/60">GOVERNORATE *</label>
                <select className="field" value={f.governorate} onChange={set("governorate")}>
                  <option value="">Select governorate</option>
                  {governorates.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
                </select>
                {zone && <p className="label mt-1.5 text-[10px] text-ink/60">{zone.toUpperCase()} · DELIVERY {storeConfig.deliveryDays[zone]} DAYS</p>}
                {err("governorate")}
              </div>
              <div id="f-area">
                <label className="label mb-1.5 block text-[10px] text-ink/60">AREA / DISTRICT *</label>
                <input className="field" value={f.area} onChange={set("area")} autoComplete="address-level2" />
                {err("area")}
              </div>
              <div id="f-street">
                <label className="label mb-1.5 block text-[10px] text-ink/60">STREET *</label>
                <input className="field" value={f.street} onChange={set("street")} autoComplete="address-line1" />
                {err("street")}
              </div>
              <div id="f-building">
                <label className="label mb-1.5 block text-[10px] text-ink/60">BUILDING NO. / NAME *</label>
                <input className="field" value={f.building} onChange={set("building")} />
                {err("building")}
              </div>
              <div>
                <label className="label mb-1.5 block text-[10px] text-ink/60">FLOOR / APARTMENT</label>
                <input className="field" value={f.apartment} onChange={set("apartment")} autoComplete="address-line2" />
              </div>
              <div className="sm:col-span-2">
                <label className="label mb-1.5 block text-[10px] text-ink/60">DELIVERY NOTES</label>
                <textarea className="field" value={f.notes} onChange={set("notes")} placeholder="Landmark, preferred time, etc." />
              </div>
            </div>
          </section>

          <section id="f-pay">
            <h2 className="label mb-4 border-b border-ink pb-2">3 — PAYMENT</h2>
            <div className="space-y-3">
              {storeConfig.payments.cod && payOpt("COD", "Cash on delivery", "Pay the courier when your hoodie arrives.", <Banknote size={17} />, true)}
              {storeConfig.payments.instapay && payOpt("InstaPay", "InstaPay", "Instant transfer — we confirm once it lands.", <Smartphone size={17} />, true)}
              {storeConfig.payments.vodafoneCash && payOpt("Vodafone Cash", "Vodafone Cash", "Transfer to our wallet number.", <Wallet size={17} />, true)}
              <label className="flex cursor-not-allowed items-start gap-3 border border-stone p-4 opacity-55">
                <input type="radio" disabled className="mt-1 h-4 w-4" />
                <span className="flex-1">
                  <span className="flex items-center gap-2 font-display text-lg font-bold uppercase leading-none"><CreditCard size={17} /> Card / online payment</span>
                  <span className="mt-1 block text-xs text-ink/60">Coming soon — Paymob ready.</span>
                </span>
                <span className="label border border-ink px-2 py-1 text-[9px]">COMING SOON</span>
              </label>
              {err("pay")}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="care-tag border border-ink p-5 lg:sticky lg:top-24">
            <h2 className="label mb-4 border-b border-ink pb-2">ORDER SUMMARY</h2>
            <ul className="divide-y divide-stone">
              {items.map((it) => {
                const p = getProduct(it.slug);
                if (!p) return null;
                const c = getColor(p, it.colorSlug);
                return (
                  <li key={it.key} className="flex gap-3 py-3">
                    <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-stone/40"><GarmentImage product={p} color={c} view="back" option={it.option} sizes="64px" animate={false} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-bold uppercase leading-tight">{p.name.replace(/[“”]/g, "")}</p>
                      <p className="label mt-1 text-[10px] text-ink/60">{c.label} · {it.size}{it.option ? ` · ${it.option}` : ""} · ×{it.qty}</p>
                    </div>
                    <p className="font-mono text-[13px]">{fmt(p.priceEGP * it.qty)}</p>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 border-t border-stone pt-4">
              {promo ? (
                <div className="flex items-center justify-between border border-ink px-3 py-2">
                  <span className="label text-[10.5px]">{promo} {totals.promoLabel ? `— ${totals.promoLabel}` : ""}</span>
                  <button type="button" onClick={removePromo} className="label text-[10px] underline">REMOVE</button>
                </div>
              ) : (
                <div>
                  <div className="flex">
                    <input value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const r = applyPromo(code); setCodeMsg(r.ok ? "" : r.message); } }} placeholder="PROMO CODE" aria-label="Promo code" className="field !min-h-11 flex-1 !border-r-0 uppercase" />
                    <button type="button" onClick={() => { const r = applyPromo(code); setCodeMsg(r.ok ? "" : r.message); if (r.ok) setCode(""); }} className="btn btn-ghost !min-h-11 !px-4">APPLY</button>
                  </div>
                  {codeMsg && <p className="mt-1.5 text-xs text-spell" role="alert">{codeMsg}</p>}
                </div>
              )}
            </div>

            <dl className="mt-4 space-y-2 font-mono text-[12px] uppercase">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{fmt(totals.subtotal)}</dd></div>
              {totals.bundleDiscount > 0 && <div className="flex justify-between"><dt>Couple bundle</dt><dd>−{fmt(totals.bundleDiscount)}</dd></div>}
              {totals.promoDiscount > 0 && <div className="flex justify-between"><dt>Promo</dt><dd>−{fmt(totals.promoDiscount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping</dt><dd>{totals.shipping === null ? "Choose governorate" : totals.shipping === 0 ? "FREE" : fmt(totals.shipping)}</dd></div>
              {totals.codFee > 0 && <div className="flex justify-between"><dt>COD fee</dt><dd>{fmt(totals.codFee)}</dd></div>}
              <div className="flex justify-between border-t border-ink pt-3 text-[15px] font-medium"><dt>Total</dt><dd>{fmt(totals.total)}</dd></div>
            </dl>

            <button type="submit" disabled={busy || items.length === 0} className="btn mt-5 w-full !min-h-14">
              {busy ? "PLACING ORDER…" : <><Check size={16} /> PLACE ORDER</>}
            </button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-ink/55">By placing your order you agree to our {storeConfig.exchangeWindowDays}-day exchange policy. We’ll confirm on WhatsApp.</p>
          </div>
        </aside>
      </div>
    </form>
  );
}



