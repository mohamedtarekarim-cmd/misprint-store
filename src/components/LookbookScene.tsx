"use client";

import Image from "next/image";
import { useState } from "react";
import type { Look } from "@/data/lookbook";
import { getColor, getProduct, quoteLines } from "@/lib/utils";
import HoodieMockup from "./HoodieMockup";

const TONES: Record<Look["tone"], string> = {
  ink: "bg-[radial-gradient(ellipse_at_50%_30%,#34312d_0%,#0a0a0a_80%)]",
  bone: "bg-[radial-gradient(ellipse_at_50%_30%,#fbf9f5_0%,#d9d4ca_100%)]",
  stone: "bg-[radial-gradient(ellipse_at_50%_30%,#e6e1d8_0%,#b9b4a9_100%)]",
  espresso: "bg-[radial-gradient(ellipse_at_50%_30%,#5b4639_0%,#1d1410_85%)]",
};

export const ASPECT: Record<Look["aspect"], string> = {
  tall: "aspect-[3/4]",
  square: "aspect-square",
  wide: "aspect-[4/3]",
};

export default function LookbookScene({ look, className = "" }: { look: Look; className?: string }) {
  const [failed, setFailed] = useState(false);
  const p = getProduct(look.slug);
  if (!p) return null;
  const c = getColor(p, look.colorSlug);
  return (
    <div className={`relative w-full overflow-hidden ${ASPECT[look.aspect]} ${className}`}>
      {look.image && !failed ? (
        <Image src={look.image} alt={look.title} fill sizes="(max-width:768px) 50vw, 33vw" className="object-cover" onError={() => setFailed(true)} />
      ) : (
        <div className={`absolute inset-0 ${TONES[look.tone]}`}>
          <div className="absolute inset-0 flex items-center justify-center" style={{ transform: look.aspect === "wide" ? "scale(1.1)" : "scale(1.04) translateY(2%)" }}>
            <HoodieMockup view={look.view} hex={c.hex} ink={c.ink} lines={quoteLines(p)} highlight={p.highlightTypoWord} highlightStyle={p.highlightStyle} isArabic={p.isArabic} signoff={p.backSignoff} animate={false} />
          </div>
        </div>
      )}
    </div>
  );
}
