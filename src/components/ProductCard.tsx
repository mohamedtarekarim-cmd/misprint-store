"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, RefreshCw, ShoppingBag } from "lucide-react";
import type { Product, SizeKey } from "@/lib/types";
import { SIZES } from "@/lib/types";
import { cn, getColor, isSoldOut } from "@/lib/utils";
import { useStore } from "@/context/StoreContext";
import GarmentImage from "./GarmentImage";
import { Badge } from "./ui";

export default function ProductCard({ product, colorSlug, priority }: { product: Product; colorSlug?: string; priority?: boolean }) {
  const { addItem, fmt, wishlist, toggleWish, toast } = useStore();
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const activeSlug = pickedColor ?? (colorSlug && product.colors.some((c) => c.slug === colorSlug) ? colorSlug : product.colors[0].slug);
  const color = getColor(product, activeSlug);
  const [view, setView] = useState<"back" | "front">("back");
  const [size, setSize] = useState<SizeKey | null>(null);
  const [nudge, setNudge] = useState(false);
  const sold = isSoldOut(product);
  const wished = wishlist.includes(product.slug);
  const option = product.option?.values[0].name;

  const quickAdd = () => {
    if (!size) {
      setNudge(true);
      toast("Pick a size first");
      window.setTimeout(() => setNudge(false), 900);
      return;
    }
    addItem({ slug: product.slug, colorSlug: color.slug, size, option }, { open: true });
  };

  const href = `/product/${product.slug}?color=${color.slug}`;

  return (
    <motion.article layout="position" className="group/card flex h-full flex-col" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-5% 0px" }} transition={{ duration: 0.5 }}>
      <div data-cursor="FLIP" className="group/img relative aspect-[4/5] w-full overflow-hidden border border-ink/15 bg-stone/40">
        <Link href={href} data-cursor="SHOP" className="absolute inset-0 z-0" aria-label={`View ${product.name}`}>
          <div className={cn("absolute inset-0 origin-center transition-transform duration-700 ease-out md:group-hover/img:scale-[1.03]", view === "back" ? "opacity-100 md:group-hover/img:opacity-0" : "opacity-0 md:group-hover/img:opacity-100")}>
            <GarmentImage product={product} color={color} view="back" option={option} priority={priority} animate={false} />
          </div>
          <div className={cn("absolute inset-0 origin-center transition-transform duration-700 ease-out md:group-hover/img:scale-[1.03]", view === "front" ? "opacity-100 md:group-hover/img:opacity-0" : "opacity-0 md:group-hover/img:opacity-100")}>
            <GarmentImage product={product} color={color} view="front" option={option} priority={priority} animate={false} />
          </div>
        </Link>

        <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_50%_48%,transparent_55%,rgba(0,0,0,0.16)_100%)]" />
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
          {product.badges.map((b) => (
            <Badge key={b} tone={b === "SOLD OUT" ? "outline" : "ink"}>
              {b}
            </Badge>
          ))}
        </div>

        <button
          onClick={() => toggleWish(product.slug)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          className="absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center"
        >
          <Heart size={18} className={cn("transition-all", wished ? "fill-ink text-ink" : "text-ink/70")} />
        </button>

        <button
          onClick={() => setView((v) => (v === "back" ? "front" : "back"))}
          data-cursor="FLIP"
          className="label absolute bottom-3 right-3 z-10 flex min-h-11 items-center gap-2 border border-ink bg-bone/90 px-3 text-[10px] backdrop-blur transition-colors hover:bg-ink hover:text-bone"
          aria-label={`Showing ${view}. Flip to ${view === "back" ? "front" : "back"}`}
        >
          <RefreshCw size={12} />
          {view === "back" ? "BACK" : "FRONT"}
        </button>

        <div className="invisible absolute inset-x-0 bottom-0 z-20 translate-y-full border-t border-bone/30 bg-ink/90 px-2.5 py-2.5 text-bone opacity-0 backdrop-blur-sm transition-all duration-300 group-hover/img:visible group-hover/img:translate-y-0 group-hover/img:opacity-100 group-focus-within/img:visible group-focus-within/img:translate-y-0 group-focus-within/img:opacity-100">
          <p className="label mb-1.5 text-[8px] text-bone/65">QUICK ADD · PICK SIZE</p>
          <div className="grid grid-cols-5 gap-1">
            {SIZES.map((s) => {
              const out = color.stock[s] === 0;
              return (
                <button
                  key={`overlay-${s}`}
                  type="button"
                  aria-label={`${s}${out ? ", sold out" : ""}`}
                  aria-pressed={size === s}
                  disabled={out}
                  onClick={() => setSize(s)}
                  className={cn("label min-h-9 border border-bone/25 text-[10px] transition-colors", size === s ? "bg-bone text-ink" : "hover:bg-bone/15", out && "text-bone/30 line-through")}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label text-[10px] text-ink/50">{product.dropLabel} · {product.category}</p>
          <Link href={href} className="mt-1 block font-display text-xl font-bold uppercase leading-tight tracking-tight hover:underline">
            {product.name.replace(/[“”]/g, "")}
          </Link>
        </div>
        <div className="shrink-0 text-right font-mono text-[13px] font-medium">
          <div>{fmt(product.priceEGP)}</div>
          {product.compareAtPriceEGP && <div className="text-[11px] text-ink/40 line-through">{fmt(product.compareAtPriceEGP)}</div>}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Colour">
        {product.colors.map((c) => (
          <button
            key={c.slug}
            role="radio"
            aria-checked={c.slug === color.slug}
            aria-label={c.label}
            title={c.label}
            onClick={() => setPickedColor(c.slug)}
            className="grid h-11 w-11 place-items-center"
          >
            <span
              className={cn("block h-5 w-5 rounded-full border transition-all", c.slug === color.slug ? "scale-110 ring-1 ring-ink ring-offset-2 ring-offset-bone" : "border-ink/20")}
              style={{ background: c.hex }}
            />
          </button>
        ))}
        <span className="label ml-1 text-[10px] text-ink/50">{color.label}</span>
      </div>

      <div className={cn("mb-3 mt-2 grid grid-cols-5 gap-1.5 transition-transform", nudge && "animate-pulse")} role="radiogroup" aria-label="Size">
        {SIZES.map((s) => {
          const out = color.stock[s] === 0;
          return (
            <button
              key={s}
              role="radio"
              aria-checked={size === s}
              disabled={out}
              onClick={() => setSize(s)}
              className={cn(
                "label min-h-11 border text-[11px] transition-colors",
                size === s ? "border-ink bg-ink text-bone" : "border-stone hover:border-ink",
                out && "text-ink/25 line-through",
                nudge && !size && "border-ink",
              )}
            >
              {s}
            </button>
          );
        })}
      </div>

      <button onClick={quickAdd} disabled={sold} className="btn mt-auto w-full">
        <ShoppingBag size={15} />
        {sold ? "SOLD OUT" : "QUICK ADD"}
      </button>
    </motion.article>
  );
}

