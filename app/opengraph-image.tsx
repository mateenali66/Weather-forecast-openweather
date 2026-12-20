import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const alt = "AviationWx: METAR, TAF and VFR for Canadian airports";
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
          padding: "72px",
          backgroundColor: "#0b2545",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, opacity: 0.7 }}>Mateen Ali Anjum</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700 }}>AviationWx</div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 20, opacity: 0.85 }}>METAR, TAF and a Cessna 172 VFR check</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, opacity: 0.6 }}>metar.mateen.tech</div>
      </div>
    ),
    size,
  );
}
