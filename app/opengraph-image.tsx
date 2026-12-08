import { ImageResponse } from "next/og";
import { profile, proof } from "@/content/profile";

export const alt = `${profile.name}: ${profile.role}. ${profile.availability}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Bebas Neue from Google Fonts at build time (becomes the only font, so no fontFamily needed);
// any failure (offline, slow, woff2) falls back to next/og's default font.
async function bebas() {
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Bebas+Neue", { signal: AbortSignal.timeout(3000) })).text();
    const url = css.match(/src: url\(([^)]+)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return [];
    const data = await (await fetch(url, { signal: AbortSignal.timeout(3000) })).arrayBuffer();
    return [{ name: "Bebas", data, weight: 400 as const, style: "normal" as const }];
  } catch {
    return [];
  }
}

export default async function Image() {
  const fonts = await bebas();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#02020b", color: "#e5d4ed", padding: "56px 64px" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, lineHeight: 0.95, fontWeight: 800, textShadow: "6px 6px 0 #5941a9" }}>
            {profile.name}
          </div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 18 }}>{profile.role}</div>
          <div style={{ display: "flex", marginTop: 26 }}>
            <div style={{ display: "flex", background: "#f4e04d", color: "#02020b", fontSize: 34, fontWeight: 700, padding: "10px 18px", borderRadius: 10, boxShadow: "5px 5px 0 0 #e5d4ed", transform: "rotate(-2deg)" }}>
              {profile.availability}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 22 }}>
          {proof.map((p) => (
            <div key={p.value} style={{ display: "flex", flexDirection: "column", flex: 1, background: "#02020b", color: "#e5d4ed", border: "3px solid #e5d4ed", borderRadius: 22, padding: "16px 20px", boxShadow: "8px 8px 0 0 #5941a9" }}>
              <div style={{ display: "flex", fontSize: 60, fontWeight: 800, lineHeight: 1, color: "#f4e04d" }}>{p.value}</div>
              <div style={{ display: "flex", fontSize: 20, marginTop: 6, lineHeight: 1.2 }}>{p.label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, ...(fonts.length ? { fonts } : {}) },
  );
}
