import type { Metadata } from "next";
import FaqView from "@/components/FaqView";

export const metadata: Metadata = { title: "FAQ", description: "Delivery in Egypt, sizing, exchanges, wash care and payment questions answered.", alternates: { canonical: "/faq" } };

export default function FaqPage() {
  return <FaqView />;
}

