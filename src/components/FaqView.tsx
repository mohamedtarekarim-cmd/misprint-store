"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { storeConfig, acceptedPaymentsText } from "@/config/store.config";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/utils";
import { Accordion, MetaRule } from "./ui";

const z = storeConfig.deliveryDays;
const FAQS: { group: string; q: string; a: string }[] = [
  { group: "DELIVERY", q: "How long does delivery take in Cairo and Egypt?", a: `Cairo / Giza ${z["Cairo / Giza"]} days, Alexandria ${z.Alexandria} days, Delta ${z.Delta} days, Canal Cities ${z["Canal Cities"]} days, Upper Egypt ${z["Upper Egypt"]} days, Red Sea / Sinai ${z["Red Sea / Sinai"]} days. Estimates start once your order is confirmed and packed.` },
  { group: "DELIVERY", q: "How much is shipping?", a: `Shipping depends on your governorate (from ${Math.min(...Object.values(storeConfig.shippingZones))} to ${Math.max(...Object.values(storeConfig.shippingZones))} EGP) and is calculated at checkout. Orders over ${storeConfig.freeShippingThresholdEGP.toLocaleString()} EGP ship free.` },
  { group: "DELIVERY", q: "Do you ship outside Egypt?", a: `We’re Egypt-first, but we’re happy to look at international orders. Message us on WhatsApp or Instagram (@${storeConfig.instagramHandle}) with your country and we’ll quote shipping.` },
  { group: "SIZING", q: "How do the hoodies fit?", a: "Oversized and boxy with a dropped shoulder. If you want the intended roomy look, take your usual size. For a closer fit, size down. Use the Fit Finder on any product page — enter height and weight and we’ll recommend a size." },
  { group: "SIZING", q: "What are the measurements?", a: "Chest width (flat) runs from 62 cm in S to 71 cm in XXL; length from 70 to 78 cm. The full table is on the Size Guide page." },
  { group: "EXCHANGES", q: "What is the exchange policy?", a: `You have ${storeConfig.exchangeWindowDays} days from delivery to exchange for a different size. Items must be unworn, unwashed and with tags. Message us on WhatsApp with your order ID to start.` },
  { group: "EXCHANGES", q: "What if my hoodie arrives damaged or wrong?", a: "Send us a photo on WhatsApp with your order ID and we’ll make it right with a replacement." },
  { group: "CARE", q: "How do I wash my hoodie?", a: "Turn it inside out, wash cold (30°C) on a gentle cycle, do not bleach, tumble dry low or hang dry. Iron inside-out on low heat, never directly on the print." },
  { group: "PAYMENT", q: "Which payment methods do you accept?", a: `${acceptedPaymentsText()}. Card payment is coming soon.` },
  { group: "PAYMENT", q: "How does InstaPay work?", a: `Choose it at checkout, transfer the total to the handle shown (InstaPay: ${storeConfig.instapayHandle})${storeConfig.payments.vodafoneCash ? `, or to our Vodafone Cash number (${storeConfig.vodafoneCashNumber})` : ""}, then send the screenshot on WhatsApp. We confirm once it lands.` },
  { group: "ORDERS", q: "How do I track my order?", a: "Use the Track page with your order ID (MSPR-XXXX) from the confirmation screen. You can also message us on WhatsApp." },
  { group: "ORDERS", q: "Can I change or cancel my order?", a: "Message us on WhatsApp as soon as possible with your order ID. Once an order is packed we can’t change it, but you can still exchange it." },
  { group: "BRAND", q: "Is “REGERTS” a typo?", a: "Yes. On purpose. That’s the whole idea — Misprint. Printed on purpose." },
  { group: "BRAND", q: "Do you do wholesale or collabs?", a: `Yes, we’re open to both. Email ${storeConfig.supportEmail} or DM @${storeConfig.instagramHandle} with a short pitch.` },
];

export default function FaqView() {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? FAQS.filter((f) => (f.q + f.a + f.group).toLowerCase().includes(n)) : FAQS;
  }, [q]);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-10 md:pt-16">
      <MetaRule kicker="HELP CENTRE" />
      <h1 className="display text-6xl md:text-8xl">FAQ</h1>
      <label className="relative mt-8 block">
        <span className="sr-only">Search the FAQ</span>
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/50" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search — delivery, sizing, InstaPay…" className="field !pl-11" />
      </label>
      <div className="mt-8">
        {list.length === 0 ? (
          <div className="border border-dashed border-stone p-8 text-center">
            <p className="display text-3xl">NO ANSWER FOUND.</p>
            <p className="mt-2 text-sm text-ink/65">Ask us directly — we reply fast on WhatsApp.</p>
          </div>
        ) : (
          <Accordion key={q} defaultOpen={q ? 0 : null} items={list.map((f) => ({ q: `${f.group} — ${f.q}`, a: f.a }))} />
        )}
      </div>
      <div className="care-tag mt-10 flex flex-col items-start justify-between gap-4 border border-ink p-5 sm:flex-row sm:items-center">
        <p className="font-display text-2xl font-bold uppercase leading-none">STILL NEED HELP?</p>
        <a href={whatsappLink("Hi MISPRINT.! I have a question.")} target="_blank" rel="noopener noreferrer" className="btn"><MessageCircle size={15} /> WHATSAPP US</a>
      </div>
    </div>
  );
}



