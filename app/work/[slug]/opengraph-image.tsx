import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { getWork, work } from "@/content/work";

export const alt = `Case study by ${profile.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return work.map((w) => ({ slug: w.slug }));
}

// Same loader as app/opengraph-image.tsx: Bebas Neue if reachable as TTF, default font otherwise.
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

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const w = getWork((await params).slug);
  const fonts = await bebas();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#02020b", color: "#e5d4ed", padding: "56px 64px" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#f4e04d", letterSpacing: 2 }}>
            {w ? `${w.kind.toUpperCase()} · CASE STUDY` : "CASE STUDY"}
          </div>
          <div style={{ display: "flex", fontSize: 120, lineHeight: 0.95, fontWeight: 800, marginTop: 14, textShadow: "6px 6px 0 #5941a9" }}>
            {w?.name ?? profile.name}
          </div>
          <div style={{ display: "flex", fontSize: 36, lineHeight: 1.25, marginTop: 18, maxWidth: 1000 }}>
            {w?.tagline ?? profile.role}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 22 }}>
          <div style={{ display: "flex", gap: 22 }}>
            {(w?.metrics ?? []).slice(0, 3).map((m) => (
              <div key={m.label} style={{ display: "flex", flexDirection: "column", width: 300, background: "#e5d4ed", color: "#02020b", borderRadius: 22, padding: "16px 20px", boxShadow: "8px 8px 0 0 #5941a9" }}>
                <div style={{ display: "flex", fontSize: 60, fontWeight: 800, lineHeight: 1 }}>{m.value}</div>
                <div style={{ display: "flex", fontSize: 20, marginTop: 6, lineHeight: 1.2 }}>{m.label}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 24, opacity: 0.8 }}>dineshwar.me</div>
        </div>
      </div>
    ),
    { ...size, ...(fonts.length ? { fonts } : {}) },
  );
}
