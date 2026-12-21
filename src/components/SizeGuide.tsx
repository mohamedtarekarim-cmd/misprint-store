"use client";

import { useState } from "react";
import { Ruler } from "lucide-react";
import { SIZES, type SizeKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Modal } from "./ui";

export const MEASUREMENTS: Record<SizeKey, { chest: number; length: number; shoulder: number; sleeve: number }> = {
  S: { chest: 62, length: 70, shoulder: 20, sleeve: 58 },
  M: { chest: 64, length: 72, shoulder: 21, sleeve: 60 },
  L: { chest: 66, length: 74, shoulder: 22, sleeve: 62 },
  XL: { chest: 68, length: 76, shoulder: 23, sleeve: 64 },
  XXL: { chest: 71, length: 78, shoulder: 24, sleeve: 66 },
};

export function recommendSize(heightCm: number, weightKg: number): SizeKey {
  const w = weightKg < 62 ? 0 : weightKg < 72 ? 1 : weightKg < 82 ? 2 : weightKg < 92 ? 3 : 4;
  const h = heightCm < 165 ? 0 : heightCm < 175 ? 1 : heightCm < 183 ? 2 : heightCm < 190 ? 3 : 4;
  return SIZES[Math.min(4, Math.round(w * 0.6 + h * 0.4))];
}

export function FitFinder({ onPick, current }: { onPick?: (s: SizeKey) => void; current?: SizeKey | null }) {
  const [h, setH] = useState("");
  const [w, setW] = useState("");
  const [rec, setRec] = useState<SizeKey | null>(null);
  const [err, setErr] = useState("");

  const find = (e: React.FormEvent) => {
    e.preventDefault();
    const hh = Number(h);
    const ww = Number(w);
    if (!(hh >= 140 && hh <= 215) || !(ww >= 40 && ww <= 160)) {
      setErr("Enter height in cm (140–215) and weight in kg (40–160).");
      setRec(null);
      return;
    }
    setErr("");
    setRec(recommendSize(hh, ww));
  };

  return (
    <div className="space-y-8">
      <form onSubmit={find} className="border border-ink p-4 md:p-5" noValidate>
        <p className="label mb-4">FIT FINDER</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label mb-1.5 block text-[10px] text-ink/60">HEIGHT (CM)</span>
            <input className="field" inputMode="numeric" value={h} onChange={(e) => setH(e.target.value)} placeholder="178" />
          </label>
          <label className="block">
            <span className="label mb-1.5 block text-[10px] text-ink/60">WEIGHT (KG)</span>
            <input className="field" inputMode="numeric" value={w} onChange={(e) => setW(e.target.value)} placeholder="74" />
          </label>
        </div>
        <button type="submit" className="btn mt-4 w-full">FIND MY SIZE</button>
        {err && <p className="mt-3 text-xs text-spell" role="alert">{err}</p>}
        {rec && (
          <div className="mt-4 border-t border-stone pt-4" role="status">
            <p className="label text-[10px] text-ink/60">WE RECOMMEND</p>
            <p className="display mt-1 text-6xl">{rec}</p>
            <p className="mt-2 text-sm text-ink/70">
              Cut oversized and boxy, so this lands roomy with a dropped shoulder. Prefer a closer fit? Go one size down
              {rec !== "S" ? ` (${SIZES[SIZES.indexOf(rec) - 1]})` : ""}.
            </p>
            {onPick && (
              <button className="btn btn-ghost mt-3" type="button" onClick={() => onPick(rec)}>
                SELECT SIZE {rec}
              </button>
            )}
          </div>
        )}
      </form>

      <div>
        <p className="label mb-3">MEASUREMENTS (CM, FLAT)</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-left font-mono text-[12px] uppercase">
            <thead>
              <tr className="border-y border-ink">
                <th className="py-2.5 pr-3 font-medium">Size</th>
                <th className="py-2.5 pr-3 font-medium">Chest width</th>
                <th className="py-2.5 pr-3 font-medium">Length</th>
                <th className="py-2.5 pr-3 font-medium">Shoulder drop</th>
                <th className="py-2.5 font-medium">Sleeve</th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map((s) => (
                <tr key={s} className={cn("border-b border-stone", (rec === s || current === s) && "bg-ink text-bone")}>
                  <td className="py-3 pl-1 pr-3 font-medium">{s}</td>
                  <td className="py-3 pr-3">{MEASUREMENTS[s].chest}</td>
                  <td className="py-3 pr-3">{MEASUREMENTS[s].length}</td>
                  <td className="py-3 pr-3">{MEASUREMENTS[s].shoulder}</td>
                  <td className="py-3">{MEASUREMENTS[s].sleeve}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink/60">Measured laid flat, ±1–2 cm. Our hoodies are intentionally oversized — between sizes, or after a closer fit? Size down.</p>
      </div>
    </div>
  );
}

export function SizeGuideButton({ onPick, current, className }: { onPick?: (s: SizeKey) => void; current?: SizeKey | null; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("label flex items-center gap-2 text-[10.5px] underline underline-offset-4", className)}>
        <Ruler size={14} /> SIZE GUIDE &amp; FIT FINDER
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="SIZE GUIDE & FIT FINDER">
        <div className="p-5">
          <FitFinder
            current={current}
            onPick={
              onPick
                ? (s) => {
                    onPick(s);
                    setOpen(false);
                  }
                : undefined
            }
          />
        </div>
      </Modal>
    </>
  );
}
