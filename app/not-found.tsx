import Link from "next/link";

export const metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main id="main" className="band band--black" style={{ minHeight: "100svh", display: "grid", placeItems: "center", overflow: "hidden" }}>
      <div className="dots" aria-hidden="true" style={{ width: "26rem", left: "-8rem", top: "-6rem" }} />
      <div className="container" style={{ position: "relative" }}>
        <h1 style={{ fontSize: "clamp(8rem, 30vw, 18rem)", lineHeight: 0.85, textShadow: "8px 8px 0 var(--blue)" }}>404</h1>
        <p style={{ font: "400 clamp(1.3rem, 3.5vw, 2rem)/1.25 var(--baum)", marginTop: "1rem", maxWidth: "34rem" }}>
          This page went extinct. Even Dinonomous couldn&apos;t dig it up.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "2rem" }}>
          <Link className="btn btn--yellow" href="/">Back home</Link>
          <Link className="btn" href="/resume">See the résumé</Link>
        </div>
      </div>
    </main>
  );
}
