import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductView from "@/components/ProductView";
import { products } from "@/data/products";
import { flatQuote } from "@/lib/utils";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) return {};
  const name = p.name.replace(/[“”]/g, "");
  return {
    title: `${name} — ${p.dropLabel}`,
    description: `${name}: ${flatQuote(p)}. ${p.gsm}, ${p.fit}. Printed on purpose.`,
    openGraph: { title: `${name} | MISPRINT.`, description: `Back print: ${flatQuote(p)}`, images: ["/opengraph-image"], url: `/product/${p.slug}` },
    twitter: { card: "summary_large_image", title: `${name} | MISPRINT.`, images: ["/opengraph-image"] },
    alternates: { canonical: `/product/${p.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ProductView product={product} />
    </Suspense>
  );
}
