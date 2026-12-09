"use client";
import { useEffect, useRef } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import styles from "./Cursor.module.css";

// Lilac dot that trails a fine pointer with v2's elastic follow and pops open into a label over
// [data-cursor] elements. Label text: data-cursor-label when data-cursor="label", else the data-cursor
// value. The dot is a 4.5rem circle scaled down, so growing it is one GSAP scale tween.
const DOT = 10 / 72;

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = dot.current, span = text.current;
    if (!el || !span || !matchMedia(`(hover: hover) and (pointer: fine) and ${MOTION}`).matches) return;
    const ctx = gsap.context(() => {
      gsap.set(el, { scale: DOT, autoAlpha: 0 });
      gsap.set(span, { autoAlpha: 0 });
      const x = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.6)" });
      const y = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.6)" });
      let label = "", shown = false;
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) { shown = true; gsap.set(el, { x: e.clientX, y: e.clientY }); gsap.to(el, { autoAlpha: 0.85, duration: 0.2 }); }
        x(e.clientX); y(e.clientY);
        const target = (e.target as Element).closest<HTMLElement>("[data-cursor]");
        const raw = target?.dataset.cursor;
        const next = raw === "label" ? target?.dataset.cursorLabel ?? "" : raw ?? "";
        if (next === label) return;
        label = next;
        if (label) span.textContent = label;
        gsap.to(el, { scale: label ? 1 : DOT, duration: label ? 0.5 : 0.3, ease: label ? "back.out(2.2)" : "power3.out", overwrite: "auto" });
        gsap.to(span, { autoAlpha: label ? 1 : 0, duration: 0.15, delay: label ? 0.08 : 0, overwrite: true });
      };
      const hide = () => { shown = false; gsap.to(el, { autoAlpha: 0, duration: 0.2 }); };
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", hide);
      return () => {
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", hide);
      };
    });
    return () => ctx.revert();
  }, []);

  return (
    <div ref={dot} className={styles.cursor} aria-hidden="true">
      <span ref={text} />
    </div>
  );
}
