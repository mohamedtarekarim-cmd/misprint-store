"use client";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { cn, getColor, getProduct, isSoldOut, photoPath, quoteLines } from "@/lib/utils";
import HoodieMockup from "./HoodieMockup";

/**
 * Hero showcase — edit slugs / colours here to change which hoodies cycle in the hero.
 * Optional `hero: { back, front }` = a dedicated hero photo for that slide (put the file in public/images/hero/).
 * Without it, the slide uses that colour's product photo from products.ts if one is listed, else the studio mockup.
 */
const SLIDES: { slug: string; color: string; hero?: { back?: string; front?: string } }[] = [
  { slug: "still-regerts-it", color: "jet-black", hero: { back: "/images/hero/hero-primary.jpg" } },
  { slug: "biggest-fan", color: "cream" },
  { slug: "taken-out-of-context", color: "ash-grey" },
  { slug: "mafhoom-ghalat", color: "jet-black" },
];

/** True for dark garment colours (luminance < 0.35). */
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 < 0.35;
};

const HAIR = "rgba(244,241,236,0.10)";
const META = "font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#F4F1EC]/55 sm:text-[10.5px]";

function Crosshair({ className }: { className: string }) {
  return (
    <svg className={cn("pointer-events-none absolute z-30 h-4 w-4 text-[#F4F1EC]/50", className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="0.8" aria-hidden>
      <path d="M8 0v16M0 8h16" />
      <circle cx="8" cy="8" r="3.4" />
    </svg>
  );
}

/** Soft edge fade so the studio photo melts into the #080808 canvas (no visible rectangle). */
const FADE_LAYERS = "linear-gradient(to right, transparent 0%, #000 17%, #000 83%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 15%, #000 78%, transparent 100%)";
const FADE_MASK: React.CSSProperties = {
  WebkitMaskImage: FADE_LAYERS,
  maskImage: FADE_LAYERS,
  WebkitMaskComposite: "source-in",
  maskComposite: "intersect",
};

/** Photo layer:  renders only when a real photo is listed; the vector mockup is the fallback (and covers a failed load). */
/** `dark` = dark studio photo: edge-fade + lighten blend so it melts into the canvas. Light photos stay crisp (no blend, no mask). */
function PhotoLayer({ src, fallback, dark }: { src?: string; fallback: React.ReactNode; dark: boolean }) {
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");
  const usePhoto = !!src && state !== "failed";
  return (
    <>
      {!usePhoto && fallback}
      {usePhoto && (
        <Image
          src={src}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 43vw"
          priority
          onLoad={() => setState("loaded")}
          onError={() => setState("failed")}
          style={dark ? FADE_MASK : undefined}
          className={cn("absolute inset-0 h-full w-full transition-opacity duration-500", dark ? "object-contain mix-blend-lighten" : "object-contain", state === "loaded" ? "opacity-100" : "opacity-0")}
        />
      )}

    </>
  );
}

function Mask({ children, delay }: { children: React.ReactNode; delay: number }) {
  const reduce = useReducedMotionSafe();
  return (
    <span className="block overflow-hidden pb-[0.05em]">
      <motion.span
        className="block"
        initial={reduce ? false : { clipPath: "inset(0 0 100% 0)", y: "42%" }}
        animate={{ clipPath: "inset(0 0 0% 0)", y: "0%" }}
        transition={{ duration: reduce ? 0 : 1.05, delay: reduce ? 0 : delay, ease: [0.16, 0.84, 0.24, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const { fmt } = useStore();
  const [idx, setIdx] = useState(0);
  const [view, setView] = useState<"back" | "front">("back");
  const [dir, setDir] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const reduce = useReducedMotionSafe();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const yHead = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -150]);
  const yStage = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const scaleStage = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.07]);

  const go = useCallback((n: number) => {
    const next = (n + SLIDES.length) % SLIDES.length;
    setDir(n > idx ? 1 : -1);
    setIdx(next);
  }, [idx]);

  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, idx, go]);

  const slide = SLIDES[idx];
  const p = getProduct(slide.slug)!;
  const c = getColor(p, slide.color);
  const sold = isSoldOut(p);
  const name = p.name.replace(/[“”]/g, "");
  const photoSrc = slide.hero?.[view] ?? photoPath(p, c, view);
  const wipeFrom = dir === 1 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";

  return (
    <section ref={sectionRef} className="on-dark relative -mt-16 flex min-h-[calc(100svh-2.15rem)] flex-col overflow-hidden bg-[#080808] text-[#F4F1EC]">
      {/* paper / ink surface */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_75%_40%,#17150f_0%,#080808_65%)]" />
      <div className="hero-grain" aria-hidden />

      {/* proof-sheet frame */}
      <div className="pointer-events-none absolute inset-3 z-30 border md:inset-4" style={{ borderColor: HAIR }} aria-hidden />
      <Crosshair className="left-3 top-3 -translate-x-1/2 -translate-y-1/2 md:left-4 md:top-4" />
      <Crosshair className="right-3 top-3 -translate-y-1/2 translate-x-1/2 md:right-4 md:top-4" />
      <Crosshair className="bottom-3 left-3 -translate-x-1/2 translate-y-1/2 md:bottom-4 md:left-4" />
      <Crosshair className="bottom-3 right-3 translate-x-1/2 translate-y-1/2 md:bottom-4 md:right-4" />
      <p className={cn(META, "absolute left-7 top-[84px] z-30 md:left-9")}>SPEC. 420 GSM // DROP 01</p>
      <p className={cn(META, "absolute right-9 top-[84px] z-30 hidden sm:block")}>30.0444° N, 31.2357° E — CAIRO</p>

      {/* main canvas */}
      <div className="relative flex-1 px-7 pb-8 pt-[116px] md:px-10 md:pb-0 md:pt-[118px]">
        <motion.div style={{ y: yHead }} className="relative z-20">
          <h1 aria-label="Printed on purpose." className="display select-none text-[clamp(78px,24vw,150px)] leading-[0.86] tracking-[-0.025em] md:text-[clamp(110px,13vw,250px)]">
            <Mask delay={0.15}>PRINTED</Mask>
            <span className="block md:flex md:gap-[0.2em]">
              <Mask delay={0.3}>ON</Mask>
              <Mask delay={0.42}>PURPOSE.</Mask>
            </span>
          </h1>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0, duration: 0.7 }} className="mt-6 max-w-md md:mt-8">
            <p className="font-sans text-[15px] font-normal leading-relaxed text-[#C7C3BA] antialiased sm:text-base">
              Clean front. Loud back. Heavyweight oversized hoodies born in Egypt.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" data-cursor="SHOP" className="btn">SHOP DROP 01 <ArrowRight size={15} /></Link>
              <Link href="/about" className="btn btn-ghost">READ THE STORY</Link>
            </div>
          </motion.div>
        </motion.div>

        {/* garment stage — no card, no border: the hoodie floats on the canvas */}
        <motion.div
          style={{ y: yStage, scale: scaleStage }}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduce ? 0 : 0.25, duration: reduce ? 0 : 1 }}
          className="relative z-10 mt-8 flex w-full flex-col md:absolute md:bottom-4 md:right-8 md:top-[104px] md:mt-0 md:w-[46%]"
        >
          <div className="relative aspect-[4/5] w-full md:aspect-auto md:min-h-0 md:flex-1">
            {/* grounded shadow under the hem — counter-breathes with the float */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-x-[22%] bottom-[3%] h-[7%]"
              animate={reduce ? undefined : { scaleX: [1, 0.9, 1], opacity: [0.9, 0.55, 0.9] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 40%, transparent 72%)", filter: "blur(10px)" }}
            />
            <div aria-hidden className="pointer-events-none absolute inset-x-[16%] bottom-[2%] h-[9%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(244,241,236,0.07),transparent_70%)]" />
            {/* gentle float */}
            <motion.div
              className="absolute inset-0"
              animate={reduce ? { y: 0 } : { y: [0, -12, 0] }}
              transition={reduce ? { duration: 0 } : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={`${idx}-${view}`}
                  className="absolute inset-0"
                  initial={reduce ? false : { clipPath: wipeFrom }}
                  animate={{ clipPath: "inset(0 0 0 0)" }}
                  exit={{ opacity: reduce ? 1 : 0.999, transition: { duration: reduce ? 0 : 0.9 } }}
                  transition={{ duration: reduce ? 0 : 0.85, ease: [0.76, 0, 0.24, 1] }}
                >
                  <PhotoLayer
                    src={photoSrc}
                    dark={isDark(c.hex)}
                    fallback={
                      <div className="absolute inset-0 flex items-center justify-center px-[5%] pb-[6%] pt-[4%]">
                        <HoodieMockup view={view} hex={c.hex} ink={c.ink} lines={quoteLines(p)} highlight={p.highlightTypoWord} highlightStyle={p.highlightStyle} isArabic={p.isArabic} signoff={p.backSignoff} texture />
                      </div>
                    }
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* switcher — its own row under the hoodie, never overlapping it */}
          <div className="relative z-20 flex items-center justify-between gap-3 pt-3">
            <div className="flex items-center gap-1">
              <button onClick={() => go(idx - 1)} aria-label="Previous hoodie" className="grid h-11 w-11 place-items-center border border-[#F4F1EC]/25 transition-colors hover:bg-[#F4F1EC] hover:text-black"><ChevronLeft size={16} /></button>
              <p className="min-w-[78px] text-center font-mono text-[11px] tracking-[0.16em]" aria-live="polite">
                {String(idx + 1).padStart(2, "0")} <span className="text-[#F4F1EC]/40">/ {String(SLIDES.length).padStart(2, "0")}</span>
              </p>
              <button onClick={() => go(idx + 1)} aria-label="Next hoodie" className="grid h-11 w-11 place-items-center border border-[#F4F1EC]/25 transition-colors hover:bg-[#F4F1EC] hover:text-black"><ChevronRight size={16} /></button>
            </div>
            <div className="hidden gap-1.5 sm:flex" role="tablist" aria-label="Choose hoodie">
              {SLIDES.map((s, i) => (
                <button key={s.slug} role="tab" aria-selected={i === idx} aria-label={`Hoodie ${i + 1}`} onClick={() => go(i)} className="grid h-11 w-11 place-items-center">
                  <span className={cn("h-px w-full transition-all", i === idx ? "h-[2px] bg-[#F4F1EC]" : "bg-[#F4F1EC]/35")} />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
      {/* editorial dock */}
      <div className="relative z-30 mx-3 mb-3 border-t md:mx-4 md:mb-4" style={{ borderColor: HAIR }}>
        <div className="grid grid-cols-1 items-center gap-3 px-4 py-4 md:grid-cols-[1fr_auto_1fr] md:px-6">
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-bold uppercase leading-none tracking-[0.01em] md:text-2xl">{name}</p>
            <p className={cn(META, "mt-2 flex flex-wrap items-center gap-x-3 gap-y-1")}>
              <span>{fmt(p.priceEGP)}</span>
              {sold ? (
                <span>SOLD OUT</span>
              ) : (
                <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-spell" aria-hidden /> IN STOCK</span>
              )}
              <span className="hidden sm:inline">· {c.label}</span>
            </p>
          </div>

          <a href="#drop-01" className={cn(META, "hidden items-center gap-2 md:flex")}>
            SCROLL TO EXPLORE <motion.span animate={reduce ? undefined : { y: [0, 5, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>↓</motion.span>
          </a>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <div className="flex rounded-full border border-[#F4F1EC]/30 p-0.5" role="group" aria-label="Hoodie view">
              {(["back", "front"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={cn("min-h-11 rounded-full px-4 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors", view === v ? "bg-[#F4F1EC] text-black" : "text-[#F4F1EC]/65 hover:text-[#F4F1EC]")}>
                  {v}
                </button>
              ))}
            </div>
            <Link href={`/product/${p.slug}?color=${c.slug}`} data-cursor="SHOP" className="inline-flex min-h-11 items-center whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] underline-offset-[6px] hover:underline">
              QUICK VIEW →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}



