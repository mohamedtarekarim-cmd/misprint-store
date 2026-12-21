import type { Metadata } from "next";
import { Suspense } from "react";
import ProductExplorer from "@/components/ProductExplorer";
import { MetaRule } from "@/components/ui";

export const metadata: Metadata = {
  title: "Shop Drop 01",
  description: "All MISPRINT. hoodies — clean front, loud back. Filter by vibe, colour and price.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-10 md:px-8 md:pt-16">
      <MetaRule kicker="SHOP — ALL HOODIES" right="MISPRINT. — DROP 01" />
      <h1 className="display mb-10 text-6xl sm:text-7xl md:text-8xl">THE COLLECTION</h1>
      <Suspense fallback={<div className="h-96" />}>
        <ProductExplorer syncUrl searchable />
      </Suspense>
    </div>
  );
}



