"use client";
import { useEffect, useRef, useState } from "react";
import { Pipeline } from "@/components/Pipeline";
import type { Work } from "@/content/work";
import styles from "./Work.module.css";

// "Under the hood": swaps the visual panel for the project's pipeline diagram.
export function Lens({ work: w }: { work: Pick<Work, "slug" | "name" | "pipeline" | "media"> }) {
  const [on, setOn] = useState(false);
  const id = `lens-${w.slug}`;
  return (
    <>
      <div id={id} className={styles.lens} data-on={on}>
        <div className={styles.shot} aria-hidden={on}>
          {w.media?.video ? <LazyVideo src={w.media.video} poster={w.media.poster} /> : <span className={styles.shotName}>{w.name}</span>}
        </div>
        <div className={styles.arch} aria-hidden={!on}>
          <Pipeline stages={w.pipeline} label={`${w.name} architecture`} />
        </div>
      </div>
      <button type="button" className={`btn ${styles.lensBtn}`} aria-pressed={on} aria-controls={id} onClick={() => setOn((v) => !v)}>
        Under the hood
      </button>
    </>
  );
}

function LazyVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={styles.video} src={src} poster={poster} muted loop playsInline preload="none" />;
}
