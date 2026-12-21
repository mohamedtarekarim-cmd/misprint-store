"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { products } from "@/data/products";
import { CATEGORIES, type Category } from "@/lib/types";
import { cn, flatQuote } from "@/lib/utils";
import ProductCard from "./ProductCard";

const SORTS = [
  { v: "featured", l: "Featured" },
  { v: "low", l: "Price: Low–High" },
  { v: "high", l: "Price: High–Low" },
] as const;

const colorChips = (() => {
  const m = new Map<string, { label: string; hex: string }>();
  products.forEach((p) => p.colors.forEach((c) => m.set(c.label, { label: c.label, hex: c.hex })));
  return [...m.values()];
})();

export default function ProductExplorer({ syncUrl = false, searchable = false }: { syncUrl?: boolean; searchable?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const urlCat = sp.get("category");
  const initialCat = (CATEGORIES as string[]).includes(urlCat ?? "") ? (urlCat as Category) : "ALL";
  const [cat, setCatState] = useState<Category | "ALL">(syncUrl ? initialCat : "ALL");
  const activeCat: Category | "ALL" = syncUrl ? initialCat : cat;
  const [color, setColor] = useState<string | null>(null);
  const [sort, setSort] = useState<(typeof SORTS)[number]["v"]>("featured");
  const [q, setQ] = useState(syncUrl ? sp.get("q") ?? "" : "");
  const [mobileColumns, setMobileColumns] = useState<1 | 2>(2);

  const setCat = (c: Category | "ALL") => {
    setCatState(c);
    if (syncUrl) {
      const next = new URLSearchParams(sp.toString());
      if (c === "ALL") next.delete("category");
      else next.set("category", c);
      router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
    }
  };

  const list = useMemo(() => {
    let l = products.filter((p) => (activeCat === "ALL" ? true : p.category === activeCat));
    if (color) l = l.filter((p) => p.colors.some((c) => c.label === color));
    if (q.trim()) {
      const n = q.trim().toLowerCase();
      l = l.filter((p) => (p.name + " " + flatQuote(p) + " " + p.category).toLowerCase().includes(n));
    }
    if (sort === "low") l = [...l].sort((a, b) => a.priceEGP - b.priceEGP);
    if (sort === "high") l = [...l].sort((a, b) => b.priceEGP - a.priceEGP);
    return l;
  }, [activeCat, color, sort, q]);

  const pill = (active: boolean) =>
    cn("label min-h-11 whitespace-nowrap border px-4 text-[11px] transition-colors", active ? "border-ink bg-ink text-bone" : "border-stone hover:border-ink");
  const colorFilterLabel = color;
  const colorSlugFor = (p: (typeof products)[number]) => p.colors.find((c) => c.label === colorFilterLabel)?.slug;

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 border-y border-ink/80 py-4">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {(["ALL", ...CATEGORIES] as const).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={pill(activeCat === c)} aria-pressed={activeCat === c}>
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1" role="group" aria-label="Filter by colour">
            <span className="label mr-2 text-[10px] text-ink/50">COLOUR</span>
            <button onClick={() => setColor(null)} className={cn("label min-h-11 px-2 text-[10px]", !color ? "underline underline-offset-4" : "text-ink/50")}>
              ALL
            </button>
            {colorChips.map((c) => (
              <button key={c.label} onClick={() => setColor(color === c.label ? null : c.label)} aria-label={c.label} aria-pressed={color === c.label} title={c.label} className="grid h-11 w-11 place-items-center">
                <span className={cn("block h-5 w-5 rounded-full border border-ink/20 transition-all", color === c.label && "ring-1 ring-ink ring-offset-2 ring-offset-bone")} style={{ background: c.hex }} />
              </button>
            ))}
          </div>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
            {searchable && (
              <label className="relative">
                <span className="sr-only">Search hoodies</span>
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/50" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search quotes…" className="field !min-h-10 w-44 !pl-9 sm:w-56" />
              </label>
            )}
            <label className="flex items-center gap-2">
              <span className="label text-[10px] text-ink/50">SORT</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="field !min-h-10 !w-auto pr-8">
                {SORTS.map((s) => (
                  <option key={s.v} value={s.v}>
                    {s.l}
                  </option>
                ))}
              </select>
            </label>
            {searchable && (
              <div className="grid grid-cols-2 border border-ink/30 md:hidden" role="group" aria-label="Mobile grid columns">
                <button type="button" onClick={() => setMobileColumns(1)} aria-label="Single column grid" aria-pressed={mobileColumns === 1} className={cn("label min-h-11 min-w-11 px-2 text-[10px]", mobileColumns === 1 ? "bg-ink text-bone" : "text-ink/60")}>01</button>
                <button type="button" onClick={() => setMobileColumns(2)} aria-label="Two column grid" aria-pressed={mobileColumns === 2} className={cn("label min-h-11 min-w-11 border-l border-ink/30 px-2 text-[10px]", mobileColumns === 2 ? "bg-ink text-bone" : "text-ink/60")}>02</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="label mb-4 text-[10px] text-ink/50" aria-live="polite">
        {list.length} {list.length === 1 ? "HOODIE" : "HOODIES"}
      </p>

      {list.length === 0 ? (
        <div className="border border-dashed border-stone py-20 text-center">
          <p className="display text-4xl">NO MATCH.</p>
          <p className="mt-2 text-sm text-ink/60">Nothing fits those filters. Try clearing one.</p>
          <button
            className="btn btn-ghost mt-6"
            onClick={() => {
              setCat("ALL");
              setColor(null);
              setQ("");
            }}
          >
            CLEAR FILTERS
          </button>
        </div>
      ) : (
        <div className={cn("grid gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14", mobileColumns === 1 ? "grid-cols-1" : "grid-cols-2")}>
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <ProductCard key={`${p.id}-${colorSlugFor(p) ?? ""}`} product={p} colorSlug={colorSlugFor(p)} priority={i < 2} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
