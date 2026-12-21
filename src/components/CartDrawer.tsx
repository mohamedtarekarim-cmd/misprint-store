"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X, Tag } from "lucide-react";
import { storeConfig } from "@/config/store.config";
import { useStore } from "@/context/StoreContext";
import { products } from "@/data/products";
import { computeTotals, getColor, getProduct, isSoldOut, quoteLines, cn } from "@/lib/utils";
import GarmentImage from "./GarmentImage";
import { SIZES } from "@/lib/types";

export default function CartDrawer() {
  const { cartOpen, setCartOpen, items, setQty, removeItem, fmt, promo, applyPromo, removePromo, addItem } = useStore();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const totals = computeTotals(items, promo, null);
  const threshold = storeConfig.freeShippingThresholdEGP;
  const afterDisc = totals.subtotal - totals.bundleDiscount - totals.promoDiscount;
  const remaining = Math.max(0, threshold - afterDisc);
  const progress = Math.min(100, (afterDisc / threshold) * 100);

  useEffect(() => {
    if (!cartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, setCartOpen]);

  const suggestion =
    items.length === 1
      ? (() => {
          const cur = getProduct(items[0].slug);
          const pair = cur?.pairedProductSlug ? getProduct(cur.pairedProductSlug) : undefined;
          return pair && !isSoldOut(pair) ? pair : products.find((p) => p.slug !== items[0].slug && !isSoldOut(p));
        })()
      : undefined;
  const sugColor = suggestion?.colors[0];
  const sugSize = sugColor ? SIZES.find((s) => sugColor.stock[s] > 0) : undefined;
  const isPair = suggestion && getProduct(items[0]?.slug ?? "")?.pairedProductSlug === suggestion.slug;

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="fixed inset-0 z-[90]" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div className="absolute inset-0 bg-ink/60 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-bone shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 34, stiffness: 320 }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-stone px-5">
              <p className="label">YOUR BAG ({items.reduce((n, i) => n + i.qty, 0)})</p>
              <button onClick={() => setCartOpen(false)} aria-label="Close bag" className="-mr-2 grid h-11 w-11 place-items-center">
                <X size={22} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
                <p className="display text-5xl">EMPTY.<br />NOT A MISTAKE.</p>
                <p className="text-sm text-ink/60">Your bag has nothing in it yet. Fix that.</p>
                <Link href="/shop" onClick={() => setCartOpen(false)} className="btn">SHOP DROP 01</Link>
              </div>
            ) : (
              <>
                <div className="shrink-0 border-b border-stone px-5 py-4">
                  <p className="label mb-2 text-[10.5px]">
                    {totals.freeShipping || remaining === 0 ? "YOU’VE UNLOCKED FREE SHIPPING" : `${fmt(remaining)} AWAY FROM FREE SHIPPING`}
                  </p>
                  <div className="h-1.5 w-full bg-stone" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
                    <motion.div className="h-full bg-ink" initial={false} animate={{ width: `${progress}%` }} transition={{ type: "spring", damping: 30, stiffness: 200 }} />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-5">
                  <ul className="divide-y divide-stone">
                    {items.map((it) => {
                      const p = getProduct(it.slug);
                      if (!p) return null;
                      const c = getColor(p, it.colorSlug);
                      const max = c.stock[it.size];
                      return (
                        <li key={it.key} className="flex gap-4 py-5">
                          <Link href={`/product/${p.slug}?color=${c.slug}`} onClick={() => setCartOpen(false)} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-stone/40">
                            <GarmentImage product={p} color={c} view="back" option={it.option} sizes="96px" animate={false} />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex justify-between gap-3">
                              <p className="font-display text-lg font-bold uppercase leading-tight">{p.name.replace(/[“”]/g, "")}</p>
                              <button onClick={() => removeItem(it.key)} aria-label={`Remove ${p.name}`} className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center text-ink/50 hover:text-ink">
                                <X size={16} />
                              </button>
                            </div>
                            <p className="label mt-1 text-[10px] text-ink/60">
                              {c.label} · {it.size}
                              {it.option ? ` · ${it.option}` : ""}
                            </p>
                            <p className="sr-only">{quoteLines(p, it.option).join(" ")}</p>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <div className="flex items-center border border-stone">
                                <button onClick={() => setQty(it.key, it.qty - 1)} aria-label="Decrease quantity" className="grid h-10 w-10 place-items-center"><Minus size={14} /></button>
                                <span className="label w-7 text-center text-[12px]">{it.qty}</span>
                                <button onClick={() => setQty(it.key, it.qty + 1)} disabled={it.qty >= max} aria-label="Increase quantity" className="grid h-10 w-10 place-items-center disabled:opacity-30"><Plus size={14} /></button>
                              </div>
                              <p className="font-mono text-[13px] font-medium">{fmt(p.priceEGP * it.qty)}</p>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {suggestion && sugColor && sugSize && (
                    <div className="my-4 border border-dashed border-ink/40 p-4">
                      <p className="label mb-3 text-[10px] text-ink/60">{isPair ? `COMPLETE THE COUPLE SET — ${storeConfig.coupleBundleDiscountPercent}% OFF THE PAIR` : "ADD ANOTHER HOODIE"}</p>
                      <div className="flex items-center gap-4">
                        <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-stone/40">
                          <GarmentImage product={suggestion} color={sugColor} view="back" sizes="64px" animate={false} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-base font-bold uppercase leading-tight">{suggestion.name.replace(/[“”]/g, "")}</p>
                          <p className="label mt-1 text-[10px] text-ink/60">{sugColor.label} · {sugSize} · {fmt(suggestion.priceEGP)}</p>
                        </div>
                        <button className="btn btn-ghost !min-h-10 !px-3" onClick={() => addItem({ slug: suggestion.slug, colorSlug: sugColor.slug, size: sugSize, option: suggestion.option?.values[0].name })}>
                          ADD
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="shrink-0 border-t border-ink bg-bone px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                  {promo ? (
                    <div className="mb-3 flex items-center justify-between border border-ink px-3 py-2">
                      <span className="label flex items-center gap-2 text-[10.5px]"><Tag size={13} /> {promo} {totals.promoLabel ? `— ${totals.promoLabel}` : ""}</span>
                      <button onClick={() => { removePromo(); setMsg(null); }} className="label text-[10px] underline">REMOVE</button>
                    </div>
                  ) : (
                    <form
                      className="mb-3"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const r = applyPromo(code);
                        setMsg({ ok: r.ok, text: r.message });
                        if (r.ok) setCode("");
                      }}
                    >
                      <div className="flex">
                        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="PROMO CODE" aria-label="Promo code" className="field !min-h-11 flex-1 !border-r-0 uppercase" />
                        <button type="submit" className="btn btn-ghost !min-h-11 !px-4">APPLY</button>
                      </div>
                      {msg && !msg.ok && <p className="mt-1.5 text-xs text-spell" role="alert">{msg.text}</p>}
                    </form>
                  )}

                  <dl className="space-y-1.5 font-mono text-[12px] uppercase">
                    <div className="flex justify-between"><dt>Subtotal</dt><dd>{fmt(totals.subtotal)}</dd></div>
                    {totals.bundleDiscount > 0 && <div className="flex justify-between"><dt>Couple bundle</dt><dd>−{fmt(totals.bundleDiscount)}</dd></div>}
                    {totals.promoDiscount > 0 && <div className="flex justify-between"><dt>Promo</dt><dd>−{fmt(totals.promoDiscount)}</dd></div>}
                    <div className="flex justify-between text-ink/60"><dt>Shipping</dt><dd>{totals.freeShipping ? "FREE" : "At checkout"}</dd></div>
                    <div className={cn("flex justify-between border-t border-stone pt-2 text-[14px] font-medium")}><dt>Total</dt><dd>{fmt(totals.total)}</dd></div>
                  </dl>
                  <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn mt-4 w-full">PROCEED TO CHECKOUT</Link>
                  <button onClick={() => setCartOpen(false)} className="label mx-auto mt-3 block text-[10px] underline underline-offset-4">CONTINUE SHOPPING</button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
