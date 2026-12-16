import { ImageResponse } from "next/og";

export const dynamic = "force-static";
// A real .png address, so WhatsApp and any host treat it as a picture
const size = { width: 1200, height: 630 };

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "linear-gradient(135deg,#0b1230 0%,#101a45 55%,#17255f 100%)", color: "#eef2ff", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 34, color: "#8fb0ff", fontWeight: 700, letterSpacing: 2 }}>TALLER MECÁNICO</div>
        <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1.02, marginTop: 18 }}>Rapido 74</div>
        <div style={{ fontSize: 46, marginTop: 26, color: "#c9d6ff", fontWeight: 600 }}>Tu taller de confianza en el Garraf.</div>
        <div style={{ marginTop: 44, display: "flex", fontSize: 34, fontWeight: 700, background: "#8fb0ff", color: "#0b1230", padding: "18px 34px", borderRadius: 18, alignSelf: "flex-start" }}>Reservar cita</div>
      </div>
    ),
    size,
  );
}
