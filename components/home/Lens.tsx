"use client";
import { useEffect, useRef, useState } from "react";
import { Pipeline } from "@/components/Pipeline";
import type { Work } from "@/content/work";
import { gsap, MOTION } from "@/lib/gsap";
import styles from "./Work.module.css";

// "Under the hood": GSAP crossfades the visual panel to the project's pipeline diagram,
// then drops the pipeline stages in one after another.
export function Lens({ work: w }: { work: Pick<Work, "slug" | "name" | "pipeline" | "media"> }) {
  const [on, setOn] = useState(false);
  const shot = useRef<HTMLDivElement>(null);
  const arch = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const id = `lens-${w.slug}`;

  useEffect(() => {
    const d = first.current || !matchMedia(MOTION).matches ? 0 : 0.35;
    first.current = false;
    gsap.to(shot.current, { autoAlpha: on ? 0 : 1, scale: on ? 1.04 : 1, duration: d, ease: "power2.out", overwrite: true });
    gsap.to(arch.current, { autoAlpha: on ? 1 : 0, duration: d, ease: "power2.out", overwrite: true });
    if (on && d) {
      gsap.fromTo(arch.current!.querySelectorAll("li"), { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: "back.out(2)", stagger: 0.07, delay: 0.12, clearProps: "all" });
    }
  }, [on]);

  return (
    <>
      <div id={id} className={styles.lens}>
        <div ref={shot} className={styles.shot} aria-hidden={on}>
          {w.media?.video ? <LazyVideo src={w.media.video} poster={w.media.poster} /> : <span className={styles.shotName}>{w.name}</span>}
        </div>
        <div ref={arch} className={styles.arch} aria-hidden={!on}>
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
