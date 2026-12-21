import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { storeConfig } from "@/config/store.config";
import { Logo } from "./Chrome";
import Waitlist from "./Waitlist";

function Instagram({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 2h-3.1v13.2a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.4a6 6 0 0 0-.8-.1 5.9 5.9 0 1 0 5.9 5.9V8.6a7.5 7.5 0 0 0 4.4 1.4V6.9a4.4 4.4 0 0 1-4.4-4.9z" />
    </svg>
  );
}

const WASH = [
  { t: "Wash inside-out, 30°C", d: "M4 9h16l-2 10H6L4 9zm3 3 1.5 5m3.5-5v5m3.5-5L15 17M7 6c1-1.5 2.5-1.5 3.5 0s2.5 1.5 3.5 0 2.5-1.5 3.5 0" },
  { t: "Do not bleach", d: "M12 4 3 20h18L12 4zM6 6l12 12M18 6 6 18" },
  { t: "Tumble dry low", d: "M4 4h16v16H4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" },
  { t: "Iron inside-out, low", d: "M3 16h18l-2-7H9a6 6 0 0 0-6 7zM7 20h10" },
];

export default function Footer() {
  const ig = `https://instagram.com/${storeConfig.instagramHandle}`;
  const tt = `https://tiktok.com/@${storeConfig.tiktokHandle}`;
  const wa = `https://wa.me/${storeConfig.whatsappNumber}`;
  return (
    <footer className="on-dark grain-dark mt-24 bg-ink text-bone">
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8 md:py-20">
        <div className="care-tag relative border border-bone/30 p-5 md:p-10">
          <span className="absolute -top-px left-6 h-3 w-px bg-bone/30" aria-hidden />
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <Logo className="!text-[44px]" />
              <p className="label mt-2 text-[10px] text-bone/60">PRINTED ON PURPOSE · MADE IN EGYPT</p>
              <p className="mt-8 font-display text-2xl font-bold uppercase leading-none">DROP 02 EARLY ACCESS</p>
              <p className="mb-4 mt-2 max-w-sm text-sm text-bone/60">First look, first dibs, first to know. Email or WhatsApp — no spam, only drops.</p>
              <Waitlist dark compact source="footer" />
            </div>

            <div className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3">
              <div>
                <p className="label mb-4 text-[10px] text-bone/50">SHOP</p>
                <ul className="text-sm">
                  <li><Link href="/shop" className="inline-block py-2.5 hover:underline">All hoodies</Link></li>
                  <li><Link href="/shop?category=PETTY%20%2F%20EX" className="inline-block py-2.5 hover:underline">Petty / Ex</Link></li>
                  <li><Link href="/shop?category=COUPLES%20%2F%20FLEX" className="inline-block py-2.5 hover:underline">Couples / Flex</Link></li>
                  <li><Link href="/shop?category=EGYPTIAN" className="inline-block py-2.5 hover:underline">Egyptian</Link></li>
                  <li><Link href="/lookbook" className="inline-block py-2.5 hover:underline">Lookbook</Link></li>
                </ul>
              </div>
              <div>
                <p className="label mb-4 text-[10px] text-bone/50">HELP</p>
                <ul className="text-sm">
                  <li><Link href="/track" className="inline-block py-2.5 hover:underline">Track order</Link></li>
                  <li><Link href="/size-guide" className="inline-block py-2.5 hover:underline">Size guide</Link></li>
                  <li><Link href="/faq" className="inline-block py-2.5 hover:underline">FAQ</Link></li>
                  <li><Link href="/about" className="inline-block py-2.5 hover:underline">Our story</Link></li>
                  <li><a href={`mailto:${storeConfig.supportEmail}`} className="inline-block py-2.5 hover:underline">{storeConfig.supportEmail}</a></li>
                </ul>
              </div>
              <div className="col-span-2 md:col-span-1">
                <p className="label mb-4 text-[10px] text-bone/50">FOLLOW</p>
                <div className="flex gap-3">
                  <a href={ig} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center border border-bone/30 transition-colors hover:bg-bone hover:text-ink"><Instagram size={18} /></a>
                  <a href={tt} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="grid h-11 w-11 place-items-center border border-bone/30 transition-colors hover:bg-bone hover:text-ink"><TikTokIcon /></a>
                  <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center border border-bone/30 transition-colors hover:bg-bone hover:text-ink"><MessageCircle size={18} /></a>
                </div>
                <p className="label mt-4 text-[10px] text-bone/50">@{storeConfig.instagramHandle}</p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-bone/20 pt-6 md:grid-cols-4">
            {WASH.map((w) => (
              <div key={w.t} className="flex items-center gap-3">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-bone/70" aria-hidden>
                  <path d={w.d} />
                </svg>
                <span className="label text-[9.5px] leading-snug text-bone/60">{w.t}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-bone/20 pt-5 md:flex-row md:justify-between">
            <p className="label text-[10px] text-bone/60">© 2026 MISPRINT. — PRINTED ON PURPOSE.</p>
            <p className="label text-[10px] text-bone/40">420 GSM COTTON FLEECE · OVERSIZED BOXY FIT</p>
          </div>
        </div>
      </div>
      <p aria-hidden className="display pointer-events-none select-none overflow-hidden whitespace-nowrap px-2 text-center text-[40vw] leading-[0.8] tracking-[0.01em] text-bone/[0.07] md:text-[32vw]">MISPRINT.</p>
    </footer>
  );
}





