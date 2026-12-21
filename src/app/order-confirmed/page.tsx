import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmedView } from "@/components/OrderViews";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default function OrderConfirmedPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <OrderConfirmedView />
    </Suspense>
  );
}
