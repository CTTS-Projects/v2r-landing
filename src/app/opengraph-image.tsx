import { ImageResponse } from "next/og";

export const alt = "Vision to Reality: turn imagination into experience";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "radial-gradient(60% 80% at 78% 40%, #f0a46e 0%, #7b5fa0 38%, #1c1320 62%, #0c0b0a 85%)",
          color: "#ece5d8",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30 }}>
          <div style={{ width: 34, height: 34, borderRadius: 999, border: "3px solid #ece5d8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#e58f5b" }} />
          </div>
          Vision to Reality
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, lineHeight: 0.95, letterSpacing: -3 }}>
          <span>Turn imagination</span>
          <span>into experience.</span>
        </div>
      </div>
    ),
    size,
  );
}
