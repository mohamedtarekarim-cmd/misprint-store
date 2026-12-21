import type { Metadata } from "next";
import LookbookGrid from "@/components/LookbookGrid";
import { MetaRule } from "@/components/ui";
import { storeConfig } from "@/config/store.config";

export const metadata: Metadata = {
  title: "Lookbook",
  description: "Drop 01 campaign — clean fronts, loud backs. Tap a hotspot to shop the hoodie.",
  alternates: { canonical: "/lookbook" },
};

export default function LookbookPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-10 md:px-8 md:pt-16">
      <MetaRule kicker="LOOKBOOK — DROP 01 CAMPAIGN" right={`@${storeConfig.instagramHandle.toUpperCase()}`} />
      <h1 className="display text-6xl sm:text-7xl md:text-9xl">LOOKBOOK</h1>
      <p className="mb-12 mt-5 max-w-md text-ink/70">Every look, one idea: say nothing on the front, everything on the back. Tap a hotspot to shop. More on @{storeConfig.instagramHandle}.</p>
      <LookbookGrid withReels />
    </div>
  );
}




