"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

/**
 * Studio-style SVG hoodie — drop-shoulder oversized silhouette with kangaroo pocket,
 * thick double-stitched hood drape, ribbed hem/cuffs and brushed-fleece texture.
 * Renders automatically whenever real photos are not uploaded yet.
 *  - back view  : bold statement (+ red spell-check underline on the typo word)
 *  - front view : clean, only the tiny left-chest MISPRINT. mark
 */

export type MockupMode = "full" | "chest" | "print";

interface Props {
  view: "front" | "back";
  hex: string;
  ink: string;
  lines: string[];
  highlight?: string;
  highlightStyle?: "wave" | "line";
  isArabic?: boolean;
  signoff?: string;
  mode?: MockupMode;
  animate?: boolean;
  /** brushed-fleece noise + richer lighting (use on large renders only) */
  texture?: boolean;
  className?: string;
  label?: string;
}

// Drop-shoulder body: wide sloped shoulder, seam far from the neck, long sleeves, boxy torso.
const BODY =
  "M158 60 C130 66 96 78 66 94 C54 100 46 112 42 128 L22 358 Q20 372 30 374 L84 382 Q92 383 93 374 L98 216 L96 396 Q96 408 106 408 L294 408 Q304 408 304 396 L302 216 L307 374 Q308 383 316 382 L370 374 Q380 372 378 358 L358 128 C354 112 346 100 334 94 C304 78 270 66 242 60 Z";

const DISPLAY = "var(--font-barlow), 'Barlow Condensed', Impact, sans-serif";
const MONO = "var(--font-plex-mono), ui-monospace, monospace";
const ARABIC = "var(--font-plex-arabic), 'IBM Plex Sans Arabic', sans-serif";

function luminance(hex: string) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function wavePath(x1: number, x2: number, y: number, amp: number, wl: number) {
  const n = Math.max(2, Math.round((x2 - x1) / wl));
  const seg = (x2 - x1) / n;
  let d = `M${x1.toFixed(1)} ${y.toFixed(1)} q ${(seg / 2).toFixed(2)} ${(-amp * 2).toFixed(2)} ${seg.toFixed(2)} 0`;
  for (let i = 1; i < n; i++) d += ` t ${seg.toFixed(2)} 0`;
  return d;
}

const VIEWBOX: Record<MockupMode, string> = {
  full: "0 0 400 450",
  chest: "212 76 100 125",
  print: "96 118 208 260",
};

export default function HoodieMockup({
  view,
  hex,
  ink,
  lines,
  highlight,
  highlightStyle = "wave",
  isArabic,
  signoff,
  mode = "full",
  animate = true,
  texture = false,
  className,
  label,
}: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const light = luminance(hex) > 140;
  const fold = light ? "rgba(0,0,0,0.11)" : "rgba(255,255,255,0.08)";
  const stitch = light ? "rgba(0,0,0,0.28)" : "rgba(255,255,255,0.16)";
  const rim = light ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.11)";
  const deep = light ? "rgba(0,0,0,0.26)" : "rgba(0,0,0,0.55)";
  const string = light ? "#6f6c64" : "#d9d4c9";
  const bandTint = light ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.05)";

  // ----- back print layout -----
  const layout = useMemo(() => {
    if (isArabic) return null;
    const W = 190;
    const maxFs = 54;
    const cw = 0.43;
    let fs = lines.map((l) => Math.min(maxFs, W / (Math.max(l.length, 1) * cw)));
    const pitchOf = (f: number) => f * 0.88;
    const total = fs.reduce((n, f) => n + pitchOf(f), 0);
    const avail = 168;
    if (total > avail) fs = fs.map((f) => (f * avail) / total);
    const rows: { text: string; fs: number; baseline: number }[] = [];
    let y = 150;
    fs.forEach((f, i) => {
      rows.push({ text: lines[i], fs: f, baseline: y + f * 0.74 });
      y += pitchOf(f);
    });
    return { rows, bottom: y };
  }, [lines, isArabic]);

  // ----- measure highlight word -----
  const rowRefs = useRef<(SVGTextElement | null)[]>([]);
  const [measured, setMeasured] = useState<{ x1: number; x2: number; row: number } | null>(null);

  useEffect(() => {
    if (view !== "back" || !highlight || !layout) return;
    let cancelled = false;
    const measure = () => {
      const row = layout.rows.findIndex((r) => r.text.includes(highlight));
      const el = rowRefs.current[row];
      if (row < 0 || !el) return;
      try {
        const idx = layout.rows[row].text.indexOf(highlight);
        const a = el.getStartPositionOfChar(idx).x;
        const b = el.getEndPositionOfChar(idx + highlight.length - 1).x;
        if (!cancelled && isFinite(a) && isFinite(b) && b > a) setMeasured({ x1: a, x2: b, row });
      } catch {
        /* keep estimate */
      }
    };
    measure();
    if (typeof document !== "undefined" && document.fonts?.ready) document.fonts.ready.then(measure);
    return () => {
      cancelled = true;
    };
  }, [view, highlight, layout]);

  let underline: { x1: number; x2: number; y: number; fs: number } | null = null;
  if (view === "back" && highlight && layout) {
    const row = layout.rows.findIndex((r) => r.text.includes(highlight));
    if (row >= 0) {
      const r = layout.rows[row];
      const idx = r.text.indexOf(highlight);
      const est = r.fs * 0.43;
      const full = r.text.length * est;
      let x1 = 200 - full / 2 + idx * est;
      let x2 = x1 + highlight.length * est;
      if (measured && measured.row === row) {
        x1 = measured.x1;
        x2 = measured.x2;
      }
      underline = { x1, x2, y: r.baseline + r.fs * 0.17, fs: r.fs };
    }
  }

  const aria =
    label ?? (view === "back" ? `Hoodie back: ${lines.join(" ")}` : "Hoodie front with small MISPRINT. chest mark");

  const HOOD_BACK = "M128 84 C124 44 160 30 200 30 C240 30 276 44 272 84 C274 112 246 130 200 132 C154 130 126 112 128 84Z";
  const HOOD_BACK_IN = "M142 86 C140 56 166 44 200 44 C234 44 260 56 258 86 C260 106 238 118 200 120 C162 118 140 106 142 86Z";
  const HOOD_FRONT = "M118 88 C120 60 158 48 200 48 C242 48 280 60 282 88 C284 116 252 140 200 142 C148 140 116 116 118 88Z";
  const HOOD_FRONT_IN = "M144 72 C148 108 252 108 256 72 C242 60 158 60 144 72Z";
  const ribPattern = (
    <pattern id={`${uid}p`} width="3.6" height="4" patternUnits="userSpaceOnUse">
      <rect width="1.3" height="4" fill={fold} />
    </pattern>
  );

  return (
    <svg
      viewBox={VIEWBOX[mode]}
      preserveAspectRatio={mode === "full" ? "xMidYMid meet" : "xMidYMid slice"}
      className={className ?? "h-full w-full"}
      role="img"
      aria-label={aria}
    >
      <defs>
        <clipPath id={`${uid}c`}>
          <path d={BODY} />
        </clipPath>
        {/* soft key light from upper-left, falloff to lower-right */}
        <linearGradient id={`${uid}k`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={light ? 0.16 : 0.1} />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`${uid}h`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="0.1" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.28" stopColor="#000" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity={light ? 0.08 : 0.04} />
          <stop offset="0.74" stopColor="#000" stopOpacity="0.02" />
          <stop offset="0.9" stopColor="#000" stopOpacity="0.14" />
          <stop offset="1" stopColor="#000" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={`${uid}v`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={light ? 0.1 : 0.05} />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.24" />
        </linearGradient>
        <radialGradient id={`${uid}f`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.38" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}r`} cx="0.5" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity={light ? 0.14 : 0.07} />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </radialGradient>
        {ribPattern}
        {texture && (
          <filter id={`${uid}n`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.6 -0.62" />
          </filter>
        )}
        {texture && (
          <filter id={`${uid}b`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves="2" seed="2" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.3 -0.55" />
          </filter>
        )}
      </defs>

      {/* floor contact shadow */}
      <ellipse cx="200" cy="424" rx="162" ry="14" fill={`url(#${uid}f)`} />

      {/* body */}
      <path d={BODY} fill={hex} />
      <g clipPath={`url(#${uid}c)`}>
        <rect x="0" y="0" width="400" height="450" fill={`url(#${uid}h)`} />
        <rect x="0" y="0" width="400" height="450" fill={`url(#${uid}v)`} />
        <rect x="0" y="0" width="400" height="450" fill={`url(#${uid}k)`} />

        {/* ribbed hem + cuffs */}
        <rect x="0" y="386" width="400" height="30" fill={bandTint} />
        <rect x="0" y="386" width="400" height="30" fill={`url(#${uid}p)`} />
        <path d="M0 386 H400" stroke={stitch} strokeWidth="1.2" />
        <path d="M0 390 H400" stroke={fold} strokeWidth="0.8" strokeDasharray="3 2" />
        <polygon points="0,350 104,360 104,420 0,420" fill={bandTint} />
        <polygon points="0,350 104,360 104,420 0,420" fill={`url(#${uid}p)`} />
        <polygon points="400,350 296,360 296,420 400,420" fill={bandTint} />
        <polygon points="400,350 296,360 296,420 400,420" fill={`url(#${uid}p)`} />
        <path d="M0 350 L104 360 M400 350 L296 360" stroke={stitch} strokeWidth="1.2" />

        {/* sleeve / torso separation + drop-shoulder armhole seams */}
        <path d="M98 216 L96 400 M302 216 L304 400" stroke={deep} strokeWidth="2.2" />
        <path d="M66 94 C80 132 92 172 98 216" stroke={stitch} strokeWidth="1.4" fill="none" />
        <path d="M66 94 C80 132 92 172 98 216" stroke={deep} strokeWidth="0.8" fill="none" transform="translate(1.6 0)" />
        <path d="M334 94 C320 132 308 172 302 216" stroke={stitch} strokeWidth="1.4" fill="none" />
        <path d="M334 94 C320 132 308 172 302 216" stroke={deep} strokeWidth="0.8" fill="none" transform="translate(-1.6 0)" />

        {/* sleeve bunching near cuffs */}
        <path d="M30 318 C52 326 74 328 92 322 M28 334 C50 342 72 344 92 338 M26 302 C48 308 70 310 90 304" stroke={fold} strokeWidth="2" fill="none" />
        <path d="M370 318 C348 326 326 328 308 322 M372 334 C350 342 328 344 308 338 M374 302 C352 308 330 310 310 304" stroke={fold} strokeWidth="2" fill="none" />
        {/* long sleeve drape */}
        <path d="M54 150 C58 214 52 276 44 330" stroke={fold} strokeWidth="2.2" fill="none" />
        <path d="M346 150 C342 214 348 276 356 330" stroke={fold} strokeWidth="2.2" fill="none" />
        <path d="M74 190 C78 240 76 290 70 336" stroke={deep} strokeWidth="1.4" fill="none" opacity="0.5" />
        <path d="M326 190 C322 240 324 290 330 336" stroke={deep} strokeWidth="1.4" fill="none" opacity="0.5" />
        {/* torso folds */}
        <path d="M104 222 C130 252 138 300 126 358" stroke={fold} strokeWidth="2.2" fill="none" />
        <path d="M296 222 C270 252 262 300 274 358" stroke={fold} strokeWidth="2.2" fill="none" />
        <path d="M126 384 C150 366 178 380 206 372 C234 364 258 380 280 384" stroke={fold} strokeWidth="2" fill="none" />
        <path d="M148 150 C140 190 150 232 140 266" stroke={fold} strokeWidth="1.6" fill="none" />
        <path d="M254 160 C264 196 256 236 266 270" stroke={fold} strokeWidth="1.6" fill="none" />

        {/* kangaroo pocket (front) */}
        {view === "front" && (
          <g>
            <path d="M118 392 L140 298 L260 298 L282 392" fill={bandTint} stroke={stitch} strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M146 306 L254 306" stroke={fold} strokeWidth="1" strokeDasharray="3 2" />
            <path d="M140 298 L260 298" stroke={deep} strokeWidth="2.4" />
            <path d="M140 298 C132 322 126 350 124 376 M260 298 C268 322 274 350 276 376" stroke={deep} strokeWidth="1.6" fill="none" opacity="0.6" />
          </g>
        )}

        {/* fleece texture */}
        {texture && (
          <>
            <rect x="0" y="0" width="400" height="450" filter={`url(#${uid}n)`} opacity={light ? 0.42 : 0.3} style={{ mixBlendMode: "overlay" }} />
            <rect x="0" y="0" width="400" height="450" filter={`url(#${uid}b)`} opacity={light ? 0.22 : 0.16} style={{ mixBlendMode: "overlay" }} />
          </>
        )}
      </g>
      <path d={BODY} fill="none" stroke={rim} strokeWidth="1.2" />

      {/* hood */}
      {view === "back" ? (
        <g>
          <path d="M150 62 C170 78 230 78 250 62 L256 92 C230 104 170 104 144 92Z" fill={deep} opacity="0.5" />
          <path d={HOOD_BACK} fill={hex} />
          <path d={HOOD_BACK} fill={`url(#${uid}r)`} />
          <path d={HOOD_BACK_IN} fill="none" stroke={stitch} strokeWidth="1.2" strokeDasharray="3 2" />
          <path d="M200 31 L200 131" stroke={stitch} strokeWidth="1.3" />
          <path d={HOOD_BACK} fill="none" stroke={rim} strokeWidth="1.4" />
          <path d="M134 108 C160 126 240 126 266 108" stroke={deep} strokeWidth="2" fill="none" opacity="0.6" />
        </g>
      ) : (
        <g>
          <path d={HOOD_FRONT} fill={hex} />
          <path d={HOOD_FRONT} fill={`url(#${uid}r)`} />
          <path d="M130 90 C132 66 164 58 200 58 C236 58 268 66 270 90 C272 112 246 132 200 134 C154 132 128 112 130 90Z" fill="none" stroke={stitch} strokeWidth="1.1" strokeDasharray="3 2" />
          <path d={HOOD_FRONT_IN} fill={deep} />
          <path d={HOOD_FRONT_IN} fill="rgba(0,0,0,0.3)" />
          <path d="M144 72 C148 108 252 108 256 72" stroke={rim} strokeWidth="1.6" fill="none" />
          <path d={HOOD_FRONT} fill="none" stroke={rim} strokeWidth="1.4" />
          <circle cx="178" cy="104" r="2.2" fill={deep} />
          <circle cx="222" cy="104" r="2.2" fill={deep} />
          <path d="M178 106 C176 138 173 162 175 190 M222 106 C224 138 227 164 225 192" stroke={string} strokeWidth="3" strokeLinecap="round" fill="none" />
          <rect x="172" y="188" width="6" height="12" rx="1.6" fill={light ? "#2a2a2a" : "#bdb7aa"} />
          <rect x="222" y="190" width="6" height="12" rx="1.6" fill={light ? "#2a2a2a" : "#bdb7aa"} />
        </g>
      )}

      {/* FRONT: only the tiny left-chest mark */}
      {view === "front" && (
        <g fill={ink} textAnchor="middle">
          <text x="262" y="139" fontSize="8.6" style={{ fontFamily: DISPLAY, fontWeight: 800, letterSpacing: "0.3px" }}>
            MISPRINT.
          </text>
          <text x="262" y="145.2" fontSize="2.25" style={{ fontFamily: MONO, fontWeight: 500, letterSpacing: "0.45px" }}>
            PRINTED ON PURPOSE
          </text>
        </g>
      )}

      {/* BACK: statement print */}
      {view === "back" && (
        <g fill={ink} textAnchor="middle" opacity="0.97">
          {isArabic ? (
            <>
              <text x="200" y="232" fontSize="64" direction="rtl" style={{ fontFamily: ARABIC, fontWeight: 700 }}>
                {lines.join(" ")}
              </text>
              {signoff && (
                <text x="200" y="262" fontSize="7.5" style={{ fontFamily: MONO, fontWeight: 500, letterSpacing: "1.6px" }}>
                  {signoff}
                </text>
              )}
            </>
          ) : (
            layout && (
              <>
                {layout.rows.map((r, i) => (
                  <text
                    key={i}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    x="200"
                    y={r.baseline}
                    fontSize={r.fs}
                    style={{ fontFamily: DISPLAY, fontWeight: 800, letterSpacing: "-0.2px" }}
                  >
                    {r.text}
                  </text>
                ))}
                {signoff && (
                  <text x="200" y={layout.bottom + 11} fontSize="7.2" style={{ fontFamily: MONO, fontWeight: 500, letterSpacing: "1.4px" }}>
                    {signoff}
                  </text>
                )}
              </>
            )
          )}
          {underline &&
            (highlightStyle === "wave" ? (
              <path
                d={wavePath(underline.x1, underline.x2, underline.y + 1, Math.max(1.3, underline.fs * 0.045), Math.max(5, underline.fs * 0.2))}
                fill="none"
                stroke="#D92626"
                strokeWidth={Math.max(1.6, underline.fs * 0.05)}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                className={animate ? "wave-draw" : "wave-static"}
                key={`${underline.x1.toFixed(0)}-${underline.x2.toFixed(0)}`}
              />
            ) : (
              <path
                d={`M${underline.x1} ${underline.y + 1} L${underline.x2} ${underline.y + 1}`}
                fill="none"
                stroke="#D92626"
                strokeWidth={Math.max(1.4, underline.fs * 0.035)}
                strokeLinecap="butt"
                pathLength={1}
                className={animate ? "wave-draw" : "wave-static"}
                key={`l-${underline.x1.toFixed(0)}-${underline.x2.toFixed(0)}`}
              />
            ))}
        </g>
      )}
    </svg>
  );
}
