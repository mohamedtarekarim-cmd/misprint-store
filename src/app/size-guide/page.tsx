import type { Metadata } from "next";
import { FitFinder } from "@/components/SizeGuide";
import { MetaRule } from "@/components/ui";

export const metadata: Metadata = {
  title: "Size guide & fit finder",
  description: "Find your MISPRINT. hoodie size — oversized boxy fit, measurements in cm and a quick fit finder.",
  alternates: { canonical: "/size-guide" },
};

export default function SizeGuidePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pb-10 pt-10 md:pt-16">
      <MetaRule kicker="FIT — SIZE GUIDE" />
      <h1 className="display text-6xl md:text-7xl">SIZE GUIDE</h1>
      <p className="mb-10 mt-4 max-w-md text-ink/70">Our hoodies are cut oversized and boxy with a dropped shoulder. Enter your height and weight and we’ll recommend a size.</p>
      <FitFinder />
    </div>
  );
}



