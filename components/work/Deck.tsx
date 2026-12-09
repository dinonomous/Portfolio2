"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import { Pipeline } from "@/components/Pipeline";
import type { Work } from "@/content/work";
import styles from "./work.module.css";

const KICKER: Record<string, string> = {
  problem: "The problem",
  constraints: "Constraints",
  architecture: "Architecture",
  decision: "Key decision",
  results: "Results",
  next: "Next",
};

const clampTo = (n: number, total: number) => Math.min(Math.max(n, 0), total - 1);

export function Deck({ w }: { w: Work }) {
  const router = useRouter();
  const back = `/work/${w.slug}`;
  const total = w.sections.length + 2; // title + sections + questions
  const [i, setI] = useState(0);
  const [ready, setReady] = useState(false);

  const body = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const prev = useRef(-1);

  const go = useCallback(
    (to: (cur: number) => number) => setI((cur) => clampTo(to(cur), total)),
    [total],
  );

  // Slide change: GSAP pushes the new content in from the side you're moving toward and staggers its parts.
  useEffect(() => {
    const motion = matchMedia(MOTION).matches;
    const dir = i >= prev.current ? 1 : -1;
    const first = prev.current < 0;
    prev.current = i;
    gsap.to(fill.current, { width: `${((i + 1) / total) * 100}%`, duration: motion && !first ? 0.45 : 0, ease: "power3.out" });
    if (!motion || first || !body.current) return;
    gsap.fromTo(body.current.children, { autoAlpha: 0, x: 48 * dir }, { autoAlpha: 1, x: 0, duration: 0.5, ease: "power3.out", stagger: 0.05, overwrite: true, clearProps: "transform" });
  }, [i, total]);

  // Hash is 1-based (#3). Read on mount and on manual edits; must run before the write effect below.
  useEffect(() => {
    const read = () => {
      const n = parseInt(location.hash.slice(1), 10);
      setI(Number.isFinite(n) ? clampTo(n - 1, total) : 0);
    };
    read();
    setReady(true);
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [total]);

  useEffect(() => {
    if (ready) history.replaceState(null, "", `#${i + 1}`);
  }, [i, ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
      const k = e.key;
      if (k === "ArrowRight" || k === "PageDown" || (k === " " && !e.shiftKey)) go((c) => c + 1);
      else if (k === "ArrowLeft" || k === "PageUp" || (k === " " && e.shiftKey)) go((c) => c - 1);
      else if (k === "Home") go(() => 0);
      else if (k === "End") go(() => total - 1);
      else if (k === "Escape") router.push(back);
      else if (/^[0-9]$/.test(k)) go(() => (k === "0" ? 9 : Number(k) - 1));
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, total, router, back]);

  const s = i > 0 && i <= w.sections.length ? w.sections[i - 1] : null;

  return (
    <main id="main" className={styles.deck}>
      <h1 className="visually-hidden">{w.name}, interview mode</h1>
      <section
        className={styles.slide}
        data-c={i % 4}
        aria-roledescription="slide"
        aria-label={`${i + 1} of ${total}`}
        aria-live="polite"
      >
        <span className={styles.orn} aria-hidden="true" />
        <div className={styles.bar}>
          <span>{w.name}</span>
          <span>{i + 1} / {total}</span>
        </div>

        <div ref={body} className={styles.body}>
          {i === 0 && (
            <>
              <span className={styles.k}>{w.kind}{w.period ? ` · ${w.period}` : ""}</span>
              <h2 className={`${styles.slideTitle} ${styles.big}`}>{w.name}</h2>
              <p>{w.tagline}</p>
              <ul className={styles.metrics}>
                {w.metrics.map((m) => (
                  <li key={m.label}><b>{m.value}</b><span>{m.label}</span></li>
                ))}
              </ul>
            </>
          )}
          {s && (
            <>
              <span className={styles.k}>{KICKER[s.kind]}</span>
              <h2 className={styles.slideTitle}>{s.title}</h2>
              {s.pipeline && (
                <div className={styles.pipeBox}>
                  <Pipeline stages={s.pipeline} label={`${w.name} architecture`} />
                </div>
              )}
              {s.body.map((p) => <p key={p}>{p}</p>)}
            </>
          )}
          {i === total - 1 && (
            <>
              <span className={styles.k}>Thanks</span>
              <h2 className={`${styles.slideTitle} ${styles.big}`}>Questions?</h2>
              <div className={styles.slideLinks}>
                {w.links.live && <a className="btn" href={w.links.live} target="_blank" rel="noopener">Live site ↗</a>}
                {w.links.repo && <a className="btn" href={w.links.repo} target="_blank" rel="noopener">Source ↗</a>}
                <Link className="btn" href={back}>Case study</Link>
                <Link className="btn" href="/#work">All work</Link>
              </div>
            </>
          )}
        </div>

        <div className={styles.bar}>
          <span>← → move · Esc exit</span>
          <span>dineshwar.me</span>
        </div>
      </section>

      <nav className={styles.controls} aria-label="Slides">
        <button type="button" className="btn" onClick={() => go((c) => c - 1)} disabled={i === 0} aria-label="Previous slide">←</button>
        <div className={styles.progress}>
          <span>{i + 1} / {total}</span>
          <div className={styles.track} aria-hidden="true">
            <div ref={fill} className={styles.fill} />
          </div>
        </div>
        <button type="button" className="btn" onClick={() => go((c) => c + 1)} disabled={i === total - 1} aria-label="Next slide">→</button>
        <Link className="btn btn--yellow" href={back}>Exit</Link>
      </nav>
    </main>
  );
}
