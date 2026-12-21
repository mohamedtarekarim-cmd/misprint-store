"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, Copy, MessageCircle, Search } from "lucide-react";
import { storeConfig } from "@/config/store.config";
import { useStore } from "@/context/StoreContext";
import type { OrderRecord } from "@/lib/types";
import { cn, orderSummaryText, whatsappLink } from "@/lib/utils";
import { MetaRule } from "./ui";

const STEPS: OrderRecord["status"][] = ["Confirmed", "Packed", "Out for Delivery", "Delivered"];

async function copy(text: string) {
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
}

export function Stepper({ status }: { status: OrderRecord["status"] }) {
  const idx = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((s, i) => (
        <li key={s} className="min-w-0">
          <div className={cn("h-1.5 w-full", i <= idx ? "bg-ink" : "bg-stone")} />
          <p className={cn("label mt-2 flex items-center gap-1 text-[9.5px] leading-tight sm:text-[10.5px]", i <= idx ? "text-ink" : "text-ink/40")}>
            {i <= idx && <Check size={11} className="shrink-0" />} {s}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function OrderConfirmedView() {
  const id = useSearchParams().get("id") ?? "";
  const { orders, hydrated, toast, fmt } = useStore();
  const [done, setDone] = useState(false);
  const order = orders.find((o) => o.id === id);

  if (!hydrated) return <div className="min-h-[60vh]" />;
  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-28 text-center">
        <p className="display text-6xl">ORDER NOT FOUND.</p>
        <p className="mt-3 text-ink/65">We couldn’t find {id ? `order ${id}` : "that order"} on this device. Orders are saved in this browser.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/track" className="btn">TRACK AN ORDER</Link>
          <Link href="/shop" className="btn btn-ghost">KEEP SHOPPING</Link>
        </div>
      </div>
    );
  }

  const summary = orderSummaryText(order);
  const waMsg = `Hi MISPRINT.! I just placed an order.\n\n${summary}`;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-10 md:pt-16">
      <div className="mb-8 text-center">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-ink text-bone"><Check size={26} /></span>
        <p className="label text-ink/60">ORDER RECEIVED</p>
        <h1 className="display mt-2 text-6xl md:text-7xl">THANK YOU.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink/70">Send your order on WhatsApp so we can confirm it fast. Keep the order ID — you can track it anytime.</p>
      </div>

      <div className="relative border border-ink bg-[#FBFAF7] p-6 font-mono text-[12px] uppercase shadow-[6px_6px_0_0_rgba(10,10,10,0.12)] md:p-8">
        <div className="text-center">
          <p className="font-display text-3xl font-black normal-case">MISPRINT.</p>
          <p className="mt-1 text-[10px] text-ink/60">PRINTED ON PURPOSE</p>
        </div>
        <div className="my-5 border-y border-dashed border-ink/50 py-3">
          <div className="flex justify-between"><span>Order</span><span className="font-medium">{order.id}</span></div>
          <div className="flex justify-between"><span>Date</span><span>{new Date(order.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span></div>
          <div className="flex justify-between"><span>Payment</span><span>{order.payment.method}</span></div>
        </div>
        <ul className="space-y-3">
          {order.items.map((it, i) => (
            <li key={i} className="flex justify-between gap-4">
              <span className="min-w-0">
                {it.qty}× {it.name}
                <span className="block text-[10px] text-ink/60">{it.colorLabel} / {it.size}{it.option ? ` / ${it.option}` : ""}</span>
              </span>
              <span className="shrink-0">{fmt(it.unitEGP * it.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-dashed border-ink/50 pt-3">
          <div className="flex justify-between"><span>Subtotal</span><span>{fmt(order.totals.subtotalEGP)}</span></div>
          {order.totals.bundleDiscountEGP > 0 && <div className="flex justify-between"><span>Couple bundle</span><span>−{fmt(order.totals.bundleDiscountEGP)}</span></div>}
          {order.totals.promoDiscountEGP > 0 && <div className="flex justify-between"><span>Promo {order.promoCode}</span><span>−{fmt(order.totals.promoDiscountEGP)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span>{order.totals.shippingEGP === 0 ? "FREE" : fmt(order.totals.shippingEGP)}</span></div>
          <div className="flex justify-between border-t border-ink pt-2 text-[14px] font-medium"><span>Total</span><span>{fmt(order.totals.totalEGP)}</span></div>
        </div>
        <div className="mt-5 border-t border-dashed border-ink/50 pt-3 text-[11px] normal-case">
          <p className="font-medium uppercase">Deliver to</p>
          <p>{order.customer.name} · {order.customer.phone}</p>
          <p>{order.customer.address}, {order.customer.governorate}</p>
          {order.customer.notes && <p className="text-ink/60">Note: {order.customer.notes}</p>}
        </div>
        {(order.payment.method === "InstaPay" || order.payment.method === "Vodafone Cash") && (
          <p className="mt-4 border border-ink p-3 text-[11px] normal-case">
            Pay {fmt(order.totals.totalEGP)} to {order.payment.method === "InstaPay" ? storeConfig.instapayHandle : storeConfig.vodafoneCashNumber} and send the screenshot on WhatsApp.
          </p>
        )}
        <div className="mt-5 text-center text-[10px] text-ink/50">* * * NOT A MISTAKE * * *</div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a href={whatsappLink(waMsg)} target="_blank" rel="noopener noreferrer" className="btn sm:col-span-2 !min-h-14"><MessageCircle size={17} /> SEND ORDER ON WHATSAPP</a>
        <button
          className="btn btn-ghost"
          onClick={async () => {
            await copy(`Hi MISPRINT.! New order:\n\n${summary}`);
            setDone(true);
            toast("Order summary copied — paste it in our DMs");
            setTimeout(() => setDone(false), 2500);
          }}
        >
          {done ? <Check size={15} /> : <Copy size={15} />} COPY FOR INSTAGRAM DM
        </button>
        <Link href={`/track?id=${order.id}`} className="btn btn-ghost">TRACK ORDER</Link>
      </div>
      <p className="mt-6 text-center text-xs text-ink/55">Questions? <a className="underline" href={`mailto:${storeConfig.supportEmail}`}>{storeConfig.supportEmail}</a> or DM @{storeConfig.instagramHandle}.</p>
    </div>
  );
}

export function TrackView() {
  const initial = useSearchParams().get("id") ?? "";
  const { orders, hydrated } = useStore();
  const [q, setQ] = useState(initial);
  const [submitted, setSubmitted] = useState(initial);
  const clean = submitted.trim().toUpperCase();
  const order = clean ? orders.find((o) => o.id === clean || o.id === `MSPR-${clean}`) : undefined;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-10 md:pt-16">
      <MetaRule kicker="ORDER LOOKUP" />
      <h1 className="display text-6xl md:text-7xl">TRACK YOUR ORDER</h1>
      <form onSubmit={(e) => { e.preventDefault(); setSubmitted(q); }} className="mt-8 flex">
        <label className="sr-only" htmlFor="track-id">Order ID</label>
        <input id="track-id" className="field !border-r-0 uppercase" placeholder="MSPR-XXXX" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn !px-6" type="submit"><Search size={15} /> TRACK</button>
      </form>

      {hydrated && clean && !order && (
        <div className="mt-8 border border-dashed border-ink/40 p-6" role="alert">
          <p className="font-display text-2xl font-bold uppercase">NO ORDER FOUND FOR “{clean}”.</p>
          <p className="mt-2 text-sm text-ink/65">Orders are saved on the device and browser used at checkout. Ordered somewhere else? Message us and we’ll look it up.</p>
          <a href={whatsappLink(`Hi MISPRINT.! I need help finding my order ${clean}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-4"><MessageCircle size={15} /> ASK ON WHATSAPP</a>
        </div>
      )}

      {order && (
        <div className="mt-8 border border-ink p-5 md:p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="label text-[10px] text-ink/50">ORDER</p>
              <p className="font-display text-3xl font-black">{order.id}</p>
              <p className="label mt-1 text-[10px] text-ink/60">PLACED {new Date(order.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</p>
            </div>
            <p className="label border border-ink px-2 py-1 text-[10px]">{order.status}</p>
          </div>
          <Stepper status={order.status} />
          <p className="mt-5 text-sm text-ink/70">We’re confirming your order. Once it’s packed and handed to the courier we’ll update you on WhatsApp.</p>
          <ul className="mt-5 divide-y divide-stone border-y border-stone">
            {order.items.map((it, i) => (
              <li key={i} className="flex justify-between gap-3 py-3 text-sm">
                <span>{it.qty}× {it.name} <span className="label text-[10px] text-ink/50">· {it.colorLabel} / {it.size}</span></span>
              </li>
            ))}
          </ul>
          <p className="label mt-4 text-[10px] text-ink/60">DELIVERING TO {order.customer.governorate.toUpperCase()}</p>
          <a href={whatsappLink(`Hi MISPRINT.! Checking on my order ${order.id}.`)} target="_blank" rel="noopener noreferrer" className="btn mt-5 w-full"><MessageCircle size={15} /> WHATSAPP SUPPORT</a>
        </div>
      )}
    </div>
  );
}


