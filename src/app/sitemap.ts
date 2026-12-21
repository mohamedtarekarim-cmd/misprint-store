import type { MetadataRoute } from "next";
import { storeConfig } from "@/config/store.config";
import { products } from "@/data/products";

/** Public, indexable pages. Product pages are added automatically from src/data/products.ts. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = storeConfig.siteUrl;
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/shop", priority: 0.9 },
    { path: "/lookbook", priority: 0.7 },
    { path: "/about", priority: 0.6 },
    { path: "/faq", priority: 0.6 },
    { path: "/size-guide", priority: 0.5 },
    { path: "/track", priority: 0.4 },
  ];
  const lastModified = new Date();
  return [
    ...pages.map((p) => ({ url: `${base}${p.path}`, lastModified, priority: p.priority })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified, priority: 0.8 })),
  ];
}
