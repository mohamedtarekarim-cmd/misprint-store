"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X, Check } from "lucide-react";
import { storeConfig } from "@/config/store.config";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";
import { Marquee } from "./ui";

export const NAV_LINKS = [
  { href: "/shop", label: "SHOP" },
  { href: "/lookbook", label: "LOOKBOOK" },
  { href: "/about", label: "OUR STORY" },
  { href: "/size-guide", label: "SIZE GUIDE" },
  { href: "/faq", label: "FAQ" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("group/logo inline-flex items-baseline font-display text-[25px] font-extrabold uppercase leading-none tracking-[0.06em]", className)}>
      MISPRINT
      <span className="inline-block origin-bottom-left transition-all duration-300 group-hover/logo:scale-125 group-hover/logo:text-spell">.</span>
    </span>
  );
}

export function AnnouncementBar() {
  return (
    <div className="on-dark relative z-[60] bg-ink py-2 text-bone">
      <Marquee items={storeConfig.announcements} className="label text-[10.5px]" />
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { count, currency, setCurrency, setCartOpen, hydrated } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const overHero = pathname === "/" && !scrolled && !menu;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 h-16 transition-colors duration-300",
          overHero ? "on-dark border-b border-transparent bg-transparent text-bone" : "border-b border-stone/70 bg-bone/85 text-ink backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 md:px-8">
          <div className="flex flex-1 items-center md:hidden">
            <button onClick={() => setMenu(true)} aria-label="Open menu" className="-ml-2 grid h-11 w-11 place-items-center">
              <Menu size={22} />
            </button>
          </div>

          <Link href="/" aria-label="MISPRINT. home" className="md:flex-none md:pl-0">
            <Logo />
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-7 md:flex" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} data-cursor={l.href === "/shop" ? "SHOP" : undefined} className={cn("label reg py-2 text-[11px] opacity-80 transition-opacity hover:opacity-100", pathname.startsWith(l.href) && "opacity-100 underline underline-offset-[6px]")}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-1 items-center justify-end gap-1 md:flex-none md:gap-3">
            <div className="label flex border border-current/30 text-[10px]" role="group" aria-label="Currency">
              {(["EGP", "USD"] as const).map((c) => (
              <button key={c} onClick={() => setCurrency(c)} aria-pressed={currency === c} className={cn("min-h-11 px-2.5 transition-colors", currency === c ? (overHero ? "bg-bone text-ink" : "bg-ink text-bone") : "opacity-60 hover:opacity-100")}>
                  {c}
                </button>
              ))}
            </div>
            <button onClick={() => setCartOpen(true)} aria-label={`Open bag, ${count} items`} className="relative grid h-11 w-11 place-items-center">
              <ShoppingBag size={21} />
              <AnimatePresence>
                {hydrated && count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, y: -4 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 16 }}
                    className={cn("label absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center px-1 text-[10px]", overHero ? "bg-bone text-ink" : "bg-ink text-bone")}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="on-dark fixed inset-0 z-[70] bg-ink text-bone" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 32, stiffness: 300 }}>
            <div className="flex h-16 items-center justify-between px-4">
              <Logo />
              <button onClick={() => setMenu(false)} aria-label="Close menu" className="-mr-2 grid h-11 w-11 place-items-center">
                <X size={24} />
              </button>
            </div>
            <nav className="flex flex-col px-4 pt-6" aria-label="Mobile">
              {[{ href: "/", label: "HOME" }, ...NAV_LINKS].map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                  <Link href={l.href} onClick={() => setMenu(false)} className="display block border-b border-bone/15 py-4 text-5xl">
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              <Link href="/track" onClick={() => setMenu(false)} className="label mt-8 text-bone/70">
                TRACK YOUR ORDER →
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            onClick={() => dismissToast(t.id)}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: "spring", damping: 24, stiffness: 380 }}
            className="label pointer-events-auto flex max-w-sm items-center gap-3 bg-ink px-4 py-3 text-left text-[11px] text-bone shadow-[4px_4px_0_0_rgba(10,10,10,0.25)]"
          >
            <Check size={14} className="shrink-0" />
            {t.message}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

