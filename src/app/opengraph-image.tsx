import { ImageResponse } from "next/og";

export const alt = "MISPRINT. — Printed On Purpose";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0A0A0A", color: "#F4F1EC", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6 }}>DROP 01 — LIVE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 150, fontWeight: 900, lineHeight: 0.95 }}>
            MISPRINT<span style={{ color: "#D92626" }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: 44, letterSpacing: 10, marginTop: 20 }}>PRINTED ON PURPOSE</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#9a968e" }}>Clean front. Loud back. Heavyweight oversized hoodies born in Egypt.</div>
      </div>
    ),
    size,
  );
}
