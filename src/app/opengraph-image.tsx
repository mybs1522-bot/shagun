import { ImageResponse } from "next/og";

// The preview image shown when the site is shared on WhatsApp, LinkedIn, X, etc.
export const alt = "Ar. Shagun Yadav, Architect & Interior Designer in Gurugram, Delhi NCR";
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
          padding: "72px 80px",
          background: "#0b0b0d",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#a1a1aa" }}>
          ARCHBYSHA
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1.05 }}>
            Ar. Shagun Yadav
          </div>
          <div style={{ display: "flex", fontSize: 44, marginTop: 24, color: "#d4d4d8" }}>
            Architect &amp; Interior Designer
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa" }}>
          Home design · 3D interiors · Modular kitchens · Budgeting — Gurugram, Delhi NCR
        </div>
      </div>
    ),
    size
  );
}
