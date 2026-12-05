import { ImageResponse } from "next/og";
import { hero, siteTitle } from "../content/portfolio-copy";

export const alt = siteTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function SocialImage() {
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 84,
        background:
          "radial-gradient(circle at 84% 42%, #2b4057 0%, #10151c 43%, #0b0d10 75%)",
        color: "#ebebeb",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 23,
          letterSpacing: 4,
          color: "#b8cce0",
        }}
      >
        CYBERSECURITY · SOFTWARE · INFRASTRUCTURE
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 107,
          letterSpacing: -8,
          marginTop: 18,
        }}
      >
        Tom Kapon
      </div>
      <div style={{ display: "flex", fontSize: 37, marginTop: 14 }}>
        {hero.headline}
      </div>
      <div
        style={{
          display: "flex",
          width: "100%",
          height: 1,
          marginTop: 72,
          background: "#526679",
        }}
      />
      <div
        style={{
          display: "flex",
          fontSize: 23,
          marginTop: 22,
          color: "#aebdcb",
        }}
      >
        Proxmox homelab · DNS troubleshooting · Portfolio CI and security checks
      </div>
    </div>,
    size,
  );
}
