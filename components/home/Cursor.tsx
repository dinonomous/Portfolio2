"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Cursor.module.css";

// Lilac dot that trails a fine pointer and grows into a label over [data-cursor] elements.
// Label text: data-cursor-label when data-cursor="label", otherwise the data-cursor value itself.
// The native cursor stays visible.
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = dot.current;
    const mq = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!el || !mq.matches) return;
    const ctx = gsap.context(() => {
      const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        el.dataset.visible = "true";
        x(e.clientX); y(e.clientY);
        const target = (e.target as Element).closest<HTMLElement>("[data-cursor]");
        const raw = target?.dataset.cursor;
        const label = raw === "label" ? target?.dataset.cursorLabel ?? "" : raw ?? "";
        if (text.current && text.current.textContent !== label) text.current.textContent = label;
        el.dataset.label = label ? "true" : "false";
      };
      const hide = () => { el.dataset.visible = "false"; };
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
    <div ref={dot} className={styles.cursor} aria-hidden="true" data-visible="false" data-label="false">
      <span ref={text} />
    </div>
  );
}
