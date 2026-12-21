"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { storeConfig } from "@/config/store.config";
import { looks, type Look } from "@/data/lookbook";
import { SIZES, type SizeKey } from "@/lib/types";
import { cn, getColor, getProduct, isSoldOut } from "@/lib/utils";
import { useStore } from "@/context/StoreContext";
import GarmentImage from "./GarmentImage";
import LookbookScene from "./LookbookScene";
import { Modal, Reveal } from "./ui";

export function QuickShop({ slug, colorSlug, onClose }: { slug: string | null; colorSlug?: string; onClose: () => void }) {
  const { addItem, fmt } = useStore();
  const p = slug ? getProduct(slug) : undefined;
  const [pick, setPick] = useState<string | null>(null);
  const [size, setSize] = useState<SizeKey | null>(null);
  const active = p ? getColor(p, pick ?? colorSlug ?? p.colors[0].slug) : null;
  return (
    <Modal open={!!p} onClose={() => { onClose(); setSize(null); setPick(null); }} title="QUICK SHOP">
      {p && active && (
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div className="relative aspect-[4/5] overflow-hidden bg-stone/40">
            <GarmentImage product={p} color={active} view="back" option={p.option?.values[0].name} sizes="400px" />
          </div>
          <div className="flex flex-col">
            <p className="label text-[10px] text-ink/50">{p.dropLabel} · {p.category}</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold uppercase leading-none">{p.name.replace(/[“”]/g, "")}</h3>
            <p className="mt-2 font-mono text-sm">{fmt(p.priceEGP)}</p>
            <div className="mt-4 flex gap-2">
              {p.colors.map((c) => (
                <button key={c.slug} aria-label={c.label} title={c.label} onClick={() => setPick(c.slug)} className="grid h-9 w-9 place-items-center">
                  <span className={cn("block h-6 w-6 rounded-full border border-ink/20", c.slug === active.slug && "ring-1 ring-ink ring-offset-2 ring-offset-bone")} style={{ background: c.hex }} />
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {SIZES.map((s) => (
                <button key={s} disabled={active.stock[s] === 0} onClick={() => setSize(s)} className={cn("label min-h-11 border text-[11px]", size === s ? "border-ink bg-ink text-bone" : "border-stone hover:border-ink", active.stock[s] === 0 && "text-ink/25 line-through")}>
                  {s}
                </button>
              ))}
            </div>
            <button
              disabled={isSoldOut(p)}
              className="btn mt-4"
              onClick={() => {
                if (!size) return;
                if (addItem({ slug: p.slug, colorSlug: active.slug, size, option: p.option?.values[0].name }, { open: true })) onClose();
              }}
            >
              {size ? "ADD TO BAG" : "SELECT A SIZE"}
            </button>
            <Link href={`/product/${p.slug}?color=${active.slug}`} onClick={onClose} className="label mt-4 text-[10.5px] underline underline-offset-4">VIEW FULL DETAILS →</Link>
          </div>
        </div>
      )}
    </Modal>
  );
}

function LookTile({ look, n, onShop }: { look: Look; n: number; onShop: (l: Look) => void }) {
  const p = getProduct(look.slug);
  return (
    <Reveal className="group relative mb-3 break-inside-avoid md:mb-5">
      <div data-cursor="ZOOM" className="relative border border-ink/15">
        <LookbookScene look={look} />
        <span className="label pointer-events-none absolute left-2 top-2 bg-bone/85 px-1.5 py-1 text-[9px] text-ink">Nº {String(n).padStart(2, "0")}</span>
        <button
          onClick={() => onShop(look)}
          data-cursor="SHOP"
          aria-label={`Shop ${p?.name ?? "this hoodie"}`}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${look.hotspot.x}%`, top: `${look.hotspot.y}%` }}
        >
          <span className="relative grid h-11 w-11 place-items-center">
            <span className="absolute h-4 w-4 animate-ping rounded-full bg-bone/80" />
            <span className="relative h-4 w-4 rounded-full border-2 border-ink bg-bone" />
          </span>
          <span className="label absolute left-1/2 top-full hidden -translate-x-1/2 whitespace-nowrap bg-bone px-2.5 py-1.5 text-[10px] text-ink shadow group-hover:block md:group-focus-within:block">SHOP THIS HOODIE →</span>
        </button>
      </div>
      <div className="mt-2 flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-xl font-bold uppercase leading-none">{look.title}</p>
          <p className="mt-1 text-xs text-ink/60">{look.caption}</p>
        </div>
        <button onClick={() => onShop(look)} className="label -my-2 flex min-h-11 shrink-0 items-center gap-1 px-1 text-[10px] underline underline-offset-4">SHOP <ArrowUpRight size={12} /></button>
      </div>
    </Reveal>
  );
}

export function ReelTile({ n }: { n: number }) {
  const ig = `https://instagram.com/${storeConfig.instagramHandle}`;
  const titles = ["Unboxing Drop 01", "Back print reveal", "Styling the sada front"];
  return (
    <a href={ig} target="_blank" rel="noopener noreferrer" className="on-dark group relative mb-3 block aspect-[9/16] break-inside-avoid overflow-hidden bg-ink text-bone md:mb-5">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#3a3631_0%,#0a0a0a_75%)]" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid h-16 w-16 place-items-center rounded-full border border-bone/60 transition-transform group-hover:scale-110"><Play size={22} className="ml-1 fill-bone" /></span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="label text-[10px] text-bone/60">REEL · @{storeConfig.instagramHandle}</p>
        <p className="font-display text-xl font-bold uppercase leading-none">{titles[n % titles.length]}</p>
      </div>
    </a>
  );
}

export default function LookbookGrid({ withReels = false, limit }: { withReels?: boolean; limit?: number }) {
  const [shop, setShop] = useState<Look | null>(null);
  const list = limit ? looks.slice(0, limit) : looks;
  return (
    <>
      <div className="columns-2 gap-3 md:columns-3 md:gap-5">
        {list.map((l, i) => (
          <div key={l.id} className="contents">
            <LookTile look={l} n={i + 1} onShop={setShop} />
            {withReels && i === 1 && <ReelTile n={0} />}
            {withReels && i === 4 && <ReelTile n={1} />}
          </div>
        ))}
      </div>
      <QuickShop slug={shop?.slug ?? null} colorSlug={shop?.colorSlug} onClose={() => setShop(null)} />
    </>
  );
}




