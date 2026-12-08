"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Hero.module.css";

// The maroon alter-ego layer is clipped to a circle that follows a fine pointer.
// The button reveals it fully for keyboard and touch users.
export function HeroMask({ base, alt }: { base: ReactNode; alt: ReactNode }) {
  const hero = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = hero.current;
    const mq = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!el || !mq.matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mask-x", `${e.clientX - r.left}px`);
        el.style.setProperty("--mask-y", `${e.clientY - r.top}px`);
        el.dataset.hover = (e.target as Element).closest("[data-mask-big]") ? "big" : "on";
      });
    };
    const leave = () => { cancelAnimationFrame(frame); delete el.dataset.hover; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { leave(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  return (
    <div ref={hero} className={styles.hero} data-reveal={revealed}>
      {base}
      <div className={styles.altWrap} aria-hidden="true" inert>{alt}</div>
      <button type="button" className={styles.reveal} aria-pressed={revealed} onClick={() => setRevealed((v) => !v)}>
        {revealed ? "Back to Dineshwar" : "Reveal Dinonomous"}
      </button>
    </div>
  );
}
