"use client";
import { useRef, type ReactNode } from "react";
import styles from "./Work.module.css";

// Scroll-snap list; the arrows are a shortcut, every card is also reachable by scroll and Tab.
export function Rail({ label, children }: { label: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => {
    const el = list.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: smooth ? "smooth" : "auto" });
  };
  return (
    <div className={styles.railWrap}>
      <ul ref={list} className={styles.rail} aria-label={label}>{children}</ul>
      <div className={styles.arrows}>
        <button type="button" className={styles.arrow} onClick={() => go(-1)} aria-label="Previous project" data-cursor="prev">
          <img src="/assets/components/prev.svg" alt="" width={24} height={24} />
        </button>
        <button type="button" className={styles.arrow} onClick={() => go(1)} aria-label="Next project" data-cursor="next">
          <img src="/assets/components/next.svg" alt="" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}
