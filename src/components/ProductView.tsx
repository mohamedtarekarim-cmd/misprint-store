"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Maximize2 } from "lucide-react";
import { storeConfig, acceptedPaymentsText } from "@/config/store.config";
import { products } from "@/data/products";
import type { Product, SizeKey, View } from "@/lib/types";
import { SIZES } from "@/lib/types";
import { cn, computeTotals, flatQuote, getColor, getProduct, isSoldOut } from "@/lib/utils";
import { useStore } from "@/context/StoreContext";
import GarmentImage from "./GarmentImage";
import ProductCard from "./ProductCard";
import { SizeGuideButton } from "./SizeGuide";
import { Accordion, Badge, Modal, Reveal } from "./ui";

const VIEWS: { v: View; l: string }[] = [
  { v: "back", l: "BACK" },
  { v: "front", l: "FRONT" },
  { v: "detail", l: "DETAIL" },
  { v: "lifestyle", l: "LIFESTYLE" },
];

export default function ProductView({ product }: { product: Product }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { addItem, fmt, wishlist, toggleWish, toast } = useStore();
  const initialColor = product.colors.find((c) => c.slug === sp.get("color"))?.slug ?? product.colors[0].slug;
  const [colorSlug, setColorSlug] = useState(initialColor);
  const [view, setView] = useState<View>("back");
  const [size, setSize] = useState<SizeKey | null>(null);
  const [option, setOption] = useState<string | undefined>(product.option?.values[0].name);
  const [zoom, setZoom] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const color = getColor(product, colorSlug);
  const sold = isSoldOut(product);
  const wished = wishlist.includes(product.slug);
  const pair = product.pairedProductSlug ? getProduct(product.pairedProductSlug) : undefined;

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const left = size ? color.stock[size] : null;
  const lowest = !size ? SIZES.map((s) => ({ s, n: color.stock[s] })).filter((x) => x.n > 0 && x.n <= 4).sort((a, b) => a.n - b.n)[0] : null;

  const requireSize = () => {
    if (!size) {
      toast("Select a size first");
      document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  };
  const add = () => requireSize() && addItem({ slug: product.slug, colorSlug: color.slug, size: size!, option }, { open: true });
  const buyNow = () => {
    if (!requireSize()) return;
    if (addItem({ slug: product.slug, colorSlug: color.slug, size: size!, option }, { silent: true })) router.push("/checkout");
  };

  const addPair = () => {
    if (!pair || !requireSize()) return;
    const pc = pair.colors.find((c) => c.stock[size!] > 0);
    if (!pc) return toast(`${pair.name.replace(/[“”]/g, "")} is out of stock in ${size}`);
    const ok1 = addItem({ slug: product.slug, colorSlug: color.slug, size: size!, option }, { silent: true });
    const ok2 = addItem({ slug: pair.slug, colorSlug: pc.slug, size: size!, option: pair.option?.values[0].name }, { open: true });
    if (ok1 && ok2) toast(`Couple set added — ${storeConfig.coupleBundleDiscountPercent}% off applied`);
  };

  const pairColor = pair?.colors[0];
  const bundleSaving = pair ? computeTotals([{ key: "a", slug: product.slug, colorSlug: color.slug, size: "M", qty: 1 }, { key: "b", slug: pair.slug, colorSlug: pair.colors[0].slug, size: "M", qty: 1 }], null, null).bundleDiscount : 0;

  const related = products.filter((p) => p.slug !== product.slug).slice(0, 3);

  const specs = [
    { q: "Fabric & Fit", a: <p>{product.gsm}. {product.fit} cut with a dropped shoulder, boxy body and ribbed cuffs and hem. Between sizes or want it closer? Size down. See the size guide above for flat measurements.</p> },
    { q: "Print Specs", a: <p>Back statement printed large in {color.inkLabel.toLowerCase()} using DTF transfer. The front is left completely clean apart from the small 7 cm left-chest MISPRINT. mark with micro “PRINTED ON PURPOSE”. Exact print method may vary by drop.</p> },
    { q: "Wash & Care", a: <p>Turn inside out. Machine wash cold (30°C), gentle cycle. Do not bleach. Tumble dry low or hang dry. Iron inside-out on low heat, never directly on the print.</p> },
    { q: "Shipping & Returns in Egypt", a: <p>We ship to every governorate — Cairo/Giza usually 1–2 days, other areas 2–6 days. Free shipping over {storeConfig.freeShippingThresholdEGP.toLocaleString()} EGP. {acceptedPaymentsText()} accepted. Not the right size? Exchange within {storeConfig.exchangeWindowDays} days, unworn with tags. <Link href="/faq" className="underline">Read the FAQ</Link>.</p> },
  ];

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-6 md:px-8 md:pt-10">
        <nav aria-label="Breadcrumb" className="label mb-5 text-[10px] text-ink/50">
          <Link href="/" className="hover:text-ink">HOME</Link> / <Link href="/shop" className="hover:text-ink">SHOP</Link> / <span className="text-ink">{product.name.replace(/[“”]/g, "")}</span>
        </nav>

        <div className="grid gap-8 md:grid-cols-12 md:gap-12">
          {/* GALLERY */}
          <div className="md:col-span-7">
            <div className="md:sticky md:top-24">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone/40">
                <AnimatePresence mode="wait">
                  <motion.div key={`${color.slug}-${view}-${option}`} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <GarmentImage product={product} color={color} view={view} option={option} priority texture sizes="(max-width:768px) 100vw, 58vw" />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute left-3 top-3 flex gap-1.5">
                  {product.badges.map((b) => <Badge key={b} tone={b === "SOLD OUT" ? "outline" : "ink"}>{b}</Badge>)}
                </div>
                <button onClick={() => setZoom(true)} aria-label="Zoom image" className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center border border-ink bg-bone/90 transition-colors hover:bg-ink hover:text-bone">
                  <Maximize2 size={17} />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {VIEWS.map(({ v, l }) => (
                  <button key={v} onClick={() => setView(v)} aria-pressed={view === v} aria-label={`${l} view`} className={cn("relative aspect-square overflow-hidden border transition-colors", view === v ? "border-ink" : "border-stone hover:border-ink/60")}>
                    <GarmentImage product={product} color={color} view={v} option={option} sizes="140px" animate={false} compact />
                    <span className="label absolute bottom-0 left-0 bg-bone/90 px-1.5 py-0.5 text-[9px]">{l}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DETAILS */}
          <div className="md:col-span-5">
            <p className="label text-[10px] text-ink/50">{product.dropLabel} · {product.category}</p>
            <h1 className="display mt-2 text-5xl md:text-6xl">{product.name.replace(/[“”]/g, "")}</h1>
            <p className={cn("mt-4 border-l-2 border-ink pl-3 font-display text-xl font-bold uppercase leading-tight", product.isArabic && "arabic text-2xl normal-case")}>
              {product.highlightTypoWord && !product.isArabic ? (
                flatQuote(product, option).split(product.highlightTypoWord).flatMap((part, i, arr) => (i < arr.length - 1 ? [part, <span key={i} className={product.highlightStyle === "line" ? "underline decoration-spell decoration-2 underline-offset-4" : "spell"}>{product.highlightTypoWord}</span>] : [part]))
              ) : (
                flatQuote(product, option)
              )}
              <span className="label mt-1 block text-[10px] font-normal text-ink/50">PRINTED ON THE BACK</span>
            </p>

            <div className="mt-5 flex items-baseline gap-3 font-mono">
              <span className="text-2xl font-medium">{fmt(product.priceEGP)}</span>
              {product.compareAtPriceEGP && <span className="text-sm text-ink/40 line-through">{fmt(product.compareAtPriceEGP)}</span>}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">{product.blurb}</p>

            {product.option && (
              <div className="mt-6">
                <p className="label mb-2 text-[10.5px]">{product.option.label}: <span className="text-ink/60">{option}</span></p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup">
                  {product.option.values.map((v) => (
                    <button key={v.name} role="radio" aria-checked={option === v.name} onClick={() => setOption(v.name)} className={cn("label min-h-12 border text-[11px]", option === v.name ? "border-ink bg-ink text-bone" : "border-stone hover:border-ink")}>{v.name}</button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <p className="label mb-2 text-[10.5px]">COLOUR: <span className="text-ink/60">{color.label} — {color.inkLabel}</span></p>
              <div className="flex gap-2" role="radiogroup" aria-label="Colour">
                {product.colors.map((c) => (
                  <button key={c.slug} role="radio" aria-checked={c.slug === color.slug} aria-label={c.label} title={c.label} onClick={() => { setColorSlug(c.slug); setSize(null); }} className="grid h-11 w-11 place-items-center">
                    <span className={cn("block h-8 w-8 rounded-full border border-ink/20 transition-all", c.slug === color.slug && "ring-1 ring-ink ring-offset-[3px] ring-offset-bone")} style={{ background: c.hex }} />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6" id="size-picker">
              <div className="mb-2 flex items-center justify-between">
                <p className="label text-[10.5px]">SIZE: <span className="text-ink/60">{size ?? "SELECT"}</span></p>
                <SizeGuideButton onPick={setSize} current={size} />
              </div>
              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Size">
                {SIZES.map((s) => {
                  const out = color.stock[s] === 0;
                  return (
                    <button key={s} role="radio" aria-checked={size === s} disabled={out} onClick={() => setSize(s)} className={cn("label min-h-12 border text-[12px] transition-colors", size === s ? "border-ink bg-ink text-bone" : "border-stone hover:border-ink", out && "text-ink/25 line-through")}>
                      {s}
                    </button>
                  );
                })}
              </div>
              <p className="label mt-3 min-h-4 text-[10.5px] text-spell" aria-live="polite">
                {left !== null && left > 0 && left <= 5 && `ONLY ${left} LEFT IN ${size}`}
                {left === 0 && `${size} IS SOLD OUT`}
                {lowest && `ONLY ${lowest.n} LEFT IN ${lowest.s}`}
              </p>
            </div>

            <div className="mt-3 flex gap-2">
              <button ref={btnRef} onClick={add} disabled={sold} className="btn flex-1 !min-h-14">{sold ? "SOLD OUT" : "ADD TO BAG"}</button>
              <button onClick={() => toggleWish(product.slug)} aria-label={wished ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={wished} className="grid h-14 w-14 shrink-0 place-items-center border border-ink">
                <Heart size={20} className={cn(wished && "fill-ink")} />
              </button>
            </div>
            <button onClick={buyNow} disabled={sold} className="btn btn-ghost mt-2 w-full !min-h-14">BUY NOW</button>

            {pair && pairColor && (
              <div className="care-tag mt-6 border border-ink p-4">
                <p className="label mb-3 text-[10px]">COMPLETE THE COUPLE SET — SAVE {fmt(bundleSaving)}</p>
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-5">
                    <div className="relative aspect-[4/5] w-16 overflow-hidden border border-bone bg-stone/40"><GarmentImage product={product} color={color} view="back" option={option} sizes="64px" animate={false} /></div>
                    <div className="relative aspect-[4/5] w-16 overflow-hidden border border-bone bg-stone/40"><GarmentImage product={pair} color={pairColor} view="back" sizes="64px" animate={false} /></div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-bold uppercase leading-tight">+ {pair.name.replace(/[“”]/g, "")}</p>
                    <p className="label mt-1 text-[10px] text-ink/60">{storeConfig.coupleBundleDiscountPercent}% OFF WHEN YOU BUY BOTH</p>
                  </div>
                </div>
                <button onClick={addPair} className="btn btn-ghost mt-3 w-full">ADD BOTH TO BAG</button>
                <Link href={`/product/${pair.slug}`} className="label mt-3 block text-center text-[10px] underline underline-offset-4">VIEW {pair.name.replace(/[“”]/g, "").toUpperCase()}</Link>
              </div>
            )}

            <div className="mt-8"><Accordion items={specs} defaultOpen={0} /></div>

            <div className="care-tag mt-6 flex items-center justify-between border border-stone p-3">
              <span className="label text-[10px]">{product.frontSignature}</span>
              <span className="label text-[10px] text-ink/50">FRONT — SAME ON EVERY HOODIE</span>
            </div>
          </div>
        </div>

        <section className="mt-20 md:mt-28">
          <Reveal>
            <h2 className="display mb-8 text-4xl md:text-6xl">YOU MIGHT ALSO MISREAD</h2>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      </div>

      {/* sticky mobile bar */}
      <AnimatePresence>
        {showBar && !sold && (
          <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} transition={{ type: "spring", damping: 30, stiffness: 340 }} className="fixed inset-x-0 bottom-0 z-40 border-t border-ink bg-bone px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-bold uppercase leading-none">{product.name.replace(/[“”]/g, "")}</p>
                <p className="label mt-1 text-[10px] text-ink/60">{fmt(product.priceEGP)} · {size ? `SIZE ${size}` : "PICK A SIZE"}</p>
              </div>
              <button onClick={add} className="btn !px-6">ADD TO BAG</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal open={zoom} onClose={() => setZoom(false)} title={`${product.name.replace(/[“”]/g, "")} — ${view.toUpperCase()}`} wide dark>
        <div className="relative mx-auto aspect-[4/5] max-h-[80dvh] w-full max-w-3xl">
          <GarmentImage product={product} color={color} view={view} option={option} sizes="900px" />
        </div>
        <div className="flex justify-center gap-2 p-4">
          {VIEWS.map(({ v, l }) => (
            <button key={v} onClick={() => setView(v)} className={cn("label min-h-10 border px-3 text-[10px]", view === v ? "border-bone bg-bone text-ink" : "border-bone/40")}>{l}</button>
          ))}
        </div>
      </Modal>
    </>
  );
}



