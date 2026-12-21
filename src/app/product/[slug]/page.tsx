import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import JsonLd from "@/components/JsonLd";
import ProductView from "@/components/ProductView";
import { storeConfig } from "@/config/store.config";
import { products } from "@/data/products";
import { flatQuote, isSoldOut } from "@/lib/utils";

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
  const url = `${storeConfig.siteUrl}/product/${product.slug}`;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name.replace(/[“”]/g, ""),
          description: `${product.name.replace(/[“”]/g, "")}: ${flatQuote(product)}. ${product.gsm}, ${product.fit}.`,
          brand: { "@type": "Brand", name: "MISPRINT." },
          category: "Hoodies",
          color: product.colors.map((c) => c.label).join(", "),
          image: [`${storeConfig.siteUrl}/opengraph-image`],
          url,
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "EGP",
            price: product.priceEGP,
            availability: isSoldOut(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: "MISPRINT." },
          },
        }}
      />
      <Suspense fallback={<div className="min-h-screen" />}>
        <ProductView product={product} />
      </Suspense>
    </>
  );
}
