import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Hero } from "@/components/Hero";
import { FrontBackShowcase, Manifesto, TrustStrip, WaitlistBanner } from "@/components/Home";
import LookbookGrid from "@/components/LookbookGrid";
import ProductExplorer from "@/components/ProductExplorer";
import { Marquee, Reveal, SectionHead } from "@/components/ui";
import { storeConfig } from "@/config/store.config";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee items={["NOT A MISTAKE", "MISPRINT.", "HEAVYWEIGHT FLEECE", "DROP 01"]} className="on-dark border-y border-bone/20 bg-ink py-4 font-display text-3xl font-extrabold uppercase text-bone md:text-5xl" fast />

      <section id="drop-01" className="scroll-mt-20 border-b border-ink bg-[#F2EFE9] px-4 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <SectionHead index="01" kicker="THE COLLECTION" title="SIX BACKS. ONE FRONT.">
            Flip any hoodie to see the clean front and the loud back. Tap a colour, pick a size, quick-add.
          </SectionHead>
          <Suspense fallback={<div className="h-96" />}>
            <ProductExplorer />
          </Suspense>
        </div>
      </section>

      <FrontBackShowcase />

      <section className="border-y border-ink bg-[#F2EFE9] px-4 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <SectionHead index="03" kicker="LOOKBOOK" title="WORN ON PURPOSE">
            Tap a hotspot to shop the exact hoodie. Follow @{storeConfig.instagramHandle} for more.
          </SectionHead>
          <LookbookGrid withReels limit={5} />
          <Reveal className="mt-8 text-center">
            <Link href="/lookbook" data-cursor="SHOP" className="btn btn-ghost">SEE THE FULL LOOKBOOK</Link>
          </Reveal>
        </div>
      </section>

      <Manifesto />
      <TrustStrip />
      <WaitlistBanner />
    </>
  );
}



