"use client";

import { motion, AnimatePresence, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

export function Reveal({ children, delay = 0, className, y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotionSafe();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function MetaRule({ index, kicker, right = "MISPRINT. — DROP 01" }: { index?: string; kicker: string; right?: string }) {
  return (
    <div className="mb-6 flex items-center gap-4 border-t border-ink pt-3 md:mb-8">
      {index && <span className="label text-[10.5px]">{index}</span>}
      <span className="label text-[10.5px] text-ink/60">{kicker}</span>
      <span className="label ml-auto hidden text-[10.5px] text-ink/40 sm:block">{right}</span>
    </div>
  );
}

export function SectionHead({ kicker, title, children, className, index }: { kicker: string; title: React.ReactNode; children?: React.ReactNode; className?: string; index?: string }) {
  const reduce = useReducedMotionSafe();
  const titleLines = typeof title === "string" ? title.split(/\n|(?<=\.)\s+/).filter(Boolean) : [title];
  return (
    <div className={cn("mb-8 md:mb-12", className)}>
      <MetaRule index={index} kicker={kicker} />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="display overflow-hidden text-[48px] leading-[0.88] sm:text-7xl md:text-[88px]">
          {titleLines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.05em]">
              <motion.span
                className="block"
                initial={reduce ? false : { clipPath: "inset(0 0 100% 0)", y: "35%" }}
                whileInView={{ clipPath: "inset(0 0 0% 0)", y: "0%" }}
                viewport={{ once: true, margin: "-8% 0px" }}
                transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : i * 0.1, ease: [0.16, 0.84, 0.24, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h2>
        {children && <div className="max-w-sm text-[15px] leading-relaxed text-ink/70">{children}</div>}
      </div>
    </div>
  );
}

/** Woven-tag style accordion */
export function Accordion({ items, defaultOpen = 0 }: { items: { q: string; a: React.ReactNode }[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className="border-t border-ink/80">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className="border-b border-stone">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-4 text-left"
            >
              <span className="label text-[12px] tracking-[0.1em]">{it.q}</span>
              {isOpen ? <Minus size={16} /> : <Plus size={16} />}
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 text-sm leading-relaxed text-ink/75">{it.a}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide, dark }: { open: boolean; onClose: () => void; title?: string; children: React.ReactNode; wide?: boolean; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/70 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className={cn(
              "relative z-10 max-h-[92dvh] w-full overflow-y-auto outline-none",
              wide ? "sm:max-w-4xl" : "sm:max-w-xl",
              dark ? "on-dark bg-ink text-bone" : "bg-bone text-ink",
            )}
          >
            <div className={cn("sticky top-0 z-10 flex items-center justify-between border-b px-5 py-4", dark ? "border-bone/20 bg-ink" : "border-stone bg-bone")}>
              <p className="label">{title}</p>
              <button onClick={onClose} aria-label="Close" className="-m-2 p-2">
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Badge({ children, tone = "ink" }: { children: React.ReactNode; tone?: "ink" | "outline" | "proof" }) {
  return (
    <span
      className={cn(
        "label inline-block px-2 py-1 text-[10px] leading-none",
        tone === "ink" && "bg-ink text-bone",
        tone === "outline" && "border border-ink bg-bone/80 text-ink",
        tone === "proof" && "-rotate-2 border border-spell text-spell",
      )}
    >
      {children}
    </span>
  );
}

export function Marquee({ items, className, fast }: { items: string[]; className?: string; fast?: boolean }) {
  const reduce = useReducedMotionSafe();
  const { scrollY } = useScroll();
  const scrollYVelocity = useVelocity(scrollY);
  const skew = useSpring(useTransform(scrollYVelocity, [-1800, 0, 1800], [2.2, 0, -2.2]), { stiffness: 110, damping: 28 });
  const baseDuration = fast ? 26 : 38;
  const duration = useTransform(scrollYVelocity, (velocity: number) => `${Math.max(baseDuration - 13, baseDuration - Math.min(Math.abs(velocity) / 150, 13))}s`);
  const row = (k: string) => (
    <div className="flex shrink-0 items-center" key={k} aria-hidden={k === "b"}>
      {items.map((t, i) => (
        <span key={`${k}${i}`} className="flex items-center whitespace-nowrap">
          <span className="px-5">{t}</span>
          <span className="opacity-50">•</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div style={reduce ? undefined : { skewX: skew }}>
        <motion.div className={cn("marquee-track", fast && "marquee-fast")} style={reduce ? undefined : { animationDuration: duration }}>
          {row("a")}
          {row("b")}
          {row("c")}
          {row("d")}
        </motion.div>
      </motion.div>
    </div>
  );
}


