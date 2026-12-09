"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import styles from "./Hero.module.css";

// The maroon alter-ego layer is clipped to a circle (--mask-r at --mask-x/--mask-y). GSAP eases the
// circle after a fine pointer, grows it with an elastic pop over the text block ([data-mask-big]),
// and the button sweeps it open to full screen for keyboard and touch users.
const R = { off: 0, dot: 20, big: 208 };

export function HeroMask({ base, alt }: { base: ReactNode; alt: ReactNode }) {
  const hero = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [revealed, setRevealed] = useState(false);
  const state = useRef({ revealed: false, hover: R.off });

  const radius = (r: number, ease = r > state.current.hover ? "elastic.out(1, 0.55)" : "power3.out") => {
    const dur = matchMedia(MOTION).matches ? (ease.startsWith("elastic") ? 0.9 : 0.4) : 0;
    gsap.to(hero.current, { "--mask-r": `${r}px`, duration: dur, ease, overwrite: "auto" });
  };

  useEffect(() => {
    const el = hero.current;
    if (!el) return;
    gsap.set(el, { "--mask-r": "0px", "--mask-x": "50%", "--mask-y": "50%" });
    const mq = matchMedia(`(hover: hover) and (pointer: fine) and ${MOTION}`);
    if (!mq.matches) return;
    const pos = { x: 0, y: 0 };
    const apply = () => { gsap.set(el, { "--mask-x": `${pos.x}px`, "--mask-y": `${pos.y}px` }); };
    const qx = gsap.quickTo(pos, "x", { duration: 0.45, ease: "power3", onUpdate: apply });
    const qy = gsap.quickTo(pos, "y", { duration: 0.45, ease: "power3", onUpdate: apply });
    let entered = false;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (!entered) { entered = true; qx(x, x); qy(y, y); } else { qx(x); qy(y); } // jump on entry, ease after
      const want = (e.target as Element).closest("[data-mask-big]") ? R.big : R.dot;
      if (want !== state.current.hover) {
        state.current.hover = want;
        if (!state.current.revealed) radius(want);
      }
    };
    const leave = () => {
      entered = false;
      state.current.hover = R.off;
      if (!state.current.revealed) radius(R.off);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  const toggle = () => {
    const el = hero.current!;
    const next = !state.current.revealed;
    state.current.revealed = next;
    setRevealed(next);
    if (next) {
      if (state.current.hover === R.off) {
        // Sweep open from the button itself.
        const h = el.getBoundingClientRect(), b = btn.current!.getBoundingClientRect();
        gsap.set(el, { "--mask-x": `${b.left + b.width / 2 - h.left}px`, "--mask-y": `${b.top + b.height / 2 - h.top}px` });
      }
      radius(Math.hypot(el.offsetWidth, el.offsetHeight) * 1.05, "power3.inOut");
    } else radius(state.current.hover, "power3.inOut");
  };

  return (
    <div ref={hero} className={styles.hero}>
      {base}
      <div className={styles.altWrap} aria-hidden="true" inert>{alt}</div>
      <button ref={btn} type="button" className={styles.reveal} aria-pressed={revealed} onClick={toggle}>
        {revealed ? "Back to Dineshwar" : "Reveal Dinonomous"}
      </button>
    </div>
  );
}
