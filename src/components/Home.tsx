"use client";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Scissors, Ruler, Truck, Repeat } from "lucide-react";
import { storeConfig } from "@/config/store.config";
import { getProduct, getColor, quoteLines } from "@/lib/utils";
import { cn } from "@/lib/utils";
import HoodieMockup from "./HoodieMockup";
import Waitlist from "./Waitlist";
import { Reveal } from "./ui";

/* ---------------- FRONT vs BACK ---------------- */
export function FrontBackShowcase() {
  const p = getProduct("taken-out-of-context")!;
  const c = getColor(p, "jet-black");
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50); // % of the width showing FRONT (left side)
  const dragging = useRef(false);

  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section className="on-dark border-y border-bone/15 bg-[#080808] text-bone">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-20 md:grid-cols-12 md:items-center md:gap-14 md:px-8 md:py-28">
      <Reveal className="md:col-span-5">
        <p className="label mb-3 border-t border-bone/55 pt-3 text-[10.5px]">02 <span className="ml-3 text-bone/60">THE PHILOSOPHY</span></p>
        <h2 className="display text-[44px] sm:text-6xl md:text-7xl">SADA FRONT.<br />STATEMENT BACK.</h2>
        <p className="mt-6 max-w-md leading-relaxed text-bone/75">
          Every MISPRINT. hoodie carries the exact same fixed left-chest mark — <span className="font-medium text-bone">7 cm</span>, quiet, always in the same spot. That’s the signature. Everything you actually
          want to say goes on the back, where only the people behind you get to read it.
        </p>
        <div className="mt-8 flex gap-2">
          <button onClick={() => setPos(100)} aria-pressed={pos > 90} className={cn("label min-h-11 border px-4 text-[11px]", pos > 90 ? "border-bone bg-bone text-ink" : "border-bone/35")}>MINIMAL FRONT (SADA)</button>
          <button onClick={() => setPos(0)} aria-pressed={pos < 10} className={cn("label min-h-11 border px-4 text-[11px]", pos < 10 ? "border-bone bg-bone text-ink" : "border-bone/35")}>STATEMENT BACK</button>
        </div>
        <p className="label mt-4 text-[10px] text-bone/50">DRAG THE LINE ↔ TO COMPARE</p>
      </Reveal>

      <Reveal className="md:col-span-7">
        <div
          ref={box}
          data-cursor="DRAG"
          className="relative mx-auto aspect-[4/3.9] w-full max-w-[680px] cursor-ew-resize touch-pan-y select-none overflow-hidden border border-ink/80 bg-[radial-gradient(ellipse_at_50%_35%,#f7f4ef_0%,#d6d1c7_100%)]"
          onPointerDown={(e) => {
            dragging.current = true;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            move(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && move(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          <div className="absolute inset-0">
            <HoodieMockup view="back" hex={c.hex} ink={c.ink} lines={quoteLines(p)} highlight={p.highlightTypoWord} highlightStyle={p.highlightStyle} signoff={p.backSignoff} animate={false} texture />
          </div>
          <Crop className="left-2 top-2 !text-ink/40" />
          <Crop className="bottom-2 right-2 !text-ink/40" />
          <p className="label pointer-events-none absolute bottom-3 left-3 text-[9px] text-ink/50">FIG. 01 — 7 CM LEFT CHEST</p>
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#f7f4ef_0%,#d6d1c7_100%)]" />
            <div className="absolute inset-0">
              <HoodieMockup view="front" hex={c.hex} ink={c.ink} lines={[]} texture />
            </div>
          </div>
          <span className="label absolute left-3 top-3 bg-bone/90 px-2 py-1 text-[10px]">FRONT</span>
          <span className="label absolute right-3 top-3 bg-bone/90 px-2 py-1 text-[10px]">BACK</span>
          <div className="absolute inset-y-0 w-px bg-ink" style={{ left: `${pos}%` }}>
            <button
              role="slider"
              aria-label="Compare front and back"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pos)}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") setPos((v) => Math.max(0, v - 5));
                if (e.key === "ArrowRight") setPos((v) => Math.min(100, v + 5));
              }}
              className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ink bg-bone text-ink shadow"
            >
              ↔
            </button>
          </div>
        </div>
      </Reveal>
      </div>
    </section>
  );
}

/* ---------------- MANIFESTO ---------------- */
function Crop({ className }: { className: string }) {
  return (
    <svg className={cn("absolute h-6 w-6 text-bone/50", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      <path d="M0 12h24M12 0v24" />
      <circle cx="12" cy="12" r="5" />
    </svg>
  );
}

function Strike({ children, d, on }: { children: string; d: number; on: boolean }) {
  const reduce = useReducedMotionSafe();
  return (
    <span className="relative inline-block text-bone/45">
      <span>{children}</span>
      <svg className="pointer-events-none absolute -inset-x-[4%] top-[47%] h-[0.24em] w-[108%] overflow-visible" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <motion.path
          d="M1 16 C17 11 34 12 49 15 S78 18 99 4"
          fill="none"
          stroke="#D92626"
          strokeWidth="1.7"
          strokeLinecap="round"
          pathLength={1}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: on ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : d, ease: [0.35, 0.02, 0.2, 1] }}
        />
      </svg>
    </span>
  );
}

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  return (
    <section className="on-dark border-y border-bone/20 bg-[#080808] text-bone">
      <div ref={ref} className="relative mx-auto max-w-[1440px] px-4 py-20 md:px-8 md:py-32">
        <Crop className="left-3 top-3" />
        <Crop className="right-3 top-3" />
        <Crop className="bottom-3 left-3" />
        <Crop className="bottom-3 right-3" />
        <div className="mb-8 flex items-center justify-between">
          <p className="label text-[10px] text-bone/60">PROOF SHEET Nº 01 — MANIFESTO</p>
          <p className="label hidden border border-bone/55 px-2 py-1 text-[10px] text-bone sm:block" style={{ transform: "rotate(-2deg)" }}>NOT A MISTAKE</p>
        </div>
        <div className="mb-10 grid grid-cols-2 border-y border-bone/20 md:grid-cols-4">
          {["TYPO: INTENTIONAL", "FRONT: QUIET", "BACK: LOUD", "EDITION: 01"].map((line, i) => (
            <p key={line} className={cn("label flex min-h-12 items-center gap-2 py-2 text-[9px] text-bone/70", i % 2 === 1 && "border-l border-bone/15 pl-3", i >= 2 && "border-t border-bone/15", i > 0 && "md:border-l md:border-t-0 md:pl-4")}>
              <span className="text-bone/35">0{i + 1}</span>{line}
            </p>
          ))}
        </div>
        <p className="display text-[17vw] leading-[0.88] sm:text-[13vw] md:text-[10.5vw] xl:text-[150px]">
          NOT <Strike on={inView} d={0.2}>ORDINARY</Strike>.<br />
          NOT <Strike on={inView} d={0.7}>SAFE</Strike>.<br />
          NOT A <Strike on={inView} d={1.2}>MISTAKE</Strike>.<br />
          PRINTED ON PURPOSE.
        </p>
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md text-sm leading-relaxed text-bone/65">Every hoodie is a proof you can wear. Edited. Marked up. Approved by nobody but us.</p>
          <p className="label w-fit border border-bone/45 px-3 py-2 text-[9px] text-bone/80" style={{ transform: "rotate(-2deg)" }}>APPROVED — PRINTED ON PURPOSE</p>
        </div>
        <div className="mt-10 flex gap-1" aria-hidden>
          {["#080808", "#171717", "#2B1F1A", "#C7C7C2", "#F2EFE9", "#D8D4CC"].map((h) => (
            <span key={h} className="h-3 w-8 border border-bone/20" style={{ background: h }} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- TRUST ---------------- */
export function TrustStrip() {
  const items = [
    { icon: Scissors, t: "420 GSM", d: "Heavyweight cotton fleece" },
    { icon: Ruler, t: "OVERSIZED BOXY", d: "Dropped shoulder, roomy cut" },
    { icon: Truck, t: "SHIPS ALL OVER EGYPT", d: "Cash on delivery available" },
    { icon: Repeat, t: `${storeConfig.exchangeWindowDays}-DAY EXCHANGE`, d: "Wrong size? We swap it" },
  ];
  return (
    <section className="border-y border-ink bg-[#F2EFE9]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-4 md:grid-cols-4 md:px-8">
        {items.map((it, i) => (
          <div key={it.t} className={cn("flex flex-col gap-3 p-5 md:p-8", i % 2 === 1 && "border-l border-stone", i >= 2 && "border-t border-stone md:border-t-0", i > 0 && "md:border-l md:border-stone")}>
            <it.icon size={22} strokeWidth={1.4} />
            <p className="display text-2xl md:text-3xl">{it.t}</p>
            <p className="text-xs text-ink/65 md:text-sm">{it.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- WAITLIST BANNER ---------------- */
export function WaitlistBanner() {
  return (
    <section className="on-dark grain-dark border-y border-bone/15 bg-[#080808] px-5 py-16 text-bone md:px-12 md:py-24">
      <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-2 md:items-end">
        <div>
          <p className="label mb-4 text-bone/60">DROP 02 — EARLY ACCESS</p>
          <h2 className="display text-[44px] sm:text-6xl md:text-7xl">NEXT PRINT.<br />FIRST PICK.</h2>
        </div>
        <div>
          <p className="mb-5 max-w-md text-bone/70">Join the waitlist with your email or WhatsApp number and get the Drop 02 link before it goes public.</p>
          <Waitlist dark source="home-banner" />
        </div>
      </div>
    </section>
  );
}





