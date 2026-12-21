import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/OrderViews";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Track your MISPRINT. order in Egypt with your order number and phone.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <TrackView />
    </Suspense>
  );
}

