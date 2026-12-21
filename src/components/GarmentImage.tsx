"use client";

import Image from "next/image";
import { useState } from "react";
import HoodieMockup from "./HoodieMockup";
import type { ColorWay, Product, View } from "@/lib/types";
import { photoPath, quoteLines } from "@/lib/utils";

interface Props {
  product: Product;
  color: ColorWay;
  view: View;
  option?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  animate?: boolean;
  /** hide overlay captions (use for small thumbnails) */
  compact?: boolean;
  /** brushed-fleece texture (large renders only) */
  texture?: boolean;
}

/** Shows the real photo when one is listed for this colour + view (products.ts); otherwise the studio mockup. */
export default function GarmentImage({ product, color, view, option, sizes = "(max-width:768px) 50vw, 33vw", priority, className, animate = true, compact, texture }: Props) {
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const src = photoPath(product, color, view);
  const useReal = !!src && !failed[src];
  const lines = quoteLines(product, option);

  if (useReal) {
    return (
      <Image
        src={src}
        alt={`${product.name} — ${color.label} — ${view}`}
        fill
        sizes={sizes}
        priority={priority}
        className={className ?? "object-cover"}
        onError={() => src && setFailed((f) => ({ ...f, [src]: true }))}
      />
    );
  }

  if (view === "lifestyle") {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#3a3631_0%,#0a0a0a_75%)]">
        <div className="absolute inset-0 flex items-center justify-center" style={{ transform: "rotate(-4deg) scale(0.92)" }}>
          <HoodieMockup view="back" hex={color.hex} ink={color.ink} lines={lines} highlight={product.highlightTypoWord} highlightStyle={product.highlightStyle} isArabic={product.isArabic} signoff={product.backSignoff} animate={animate} texture={texture} />
        </div>
        {!compact && <span className="label absolute bottom-3 left-3 text-bone/70">{product.dropLabel} — studio</span>}
      </div>
    );
  }

  if (view === "detail") {
    return (
      <div className="relative h-full w-full bg-[radial-gradient(ellipse_at_50%_40%,#ebe7e0_0%,#d8d4cc_100%)]">
        <HoodieMockup view="front" hex={color.hex} ink={color.ink} lines={lines} mode="chest" texture={texture} label="Close-up of the left-chest MISPRINT. mark" />
        {!compact && <span className="label absolute bottom-3 left-3 rounded-sm bg-bone/80 px-2 py-1 text-ink">7 cm left-chest mark</span>}
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[radial-gradient(ellipse_at_50%_35%,#f7f4ef_0%,#dcd8d0_100%)]">
      <HoodieMockup
        view={view}
        hex={color.hex}
        ink={color.ink}
        lines={lines}
        highlight={product.highlightTypoWord}
        highlightStyle={product.highlightStyle}
        isArabic={product.isArabic}
        signoff={product.backSignoff}
        animate={animate}
        texture={texture}
      />
    </div>
  );
}


