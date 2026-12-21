import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/OrderViews";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <TrackView />
    </Suspense>
  );
}
