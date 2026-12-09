"use client";
import { useEffect } from "react";

// Opens the <details> whose summary sits under a line 35% down the screen and closes the rest.
// The opened item is held in place (scroll compensation) so closing items above it doesn't yank the page.
export function ScrollOpen({ target }: { target: string }) {
  useEffect(() => {
    const root = document.getElementById(target);
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLDetailsElement>(":scope > details")];
    let frame = 0;
    const check = () => {
      const line = innerHeight * 0.35;
      const item = items.find((d) => {
        const r = d.querySelector("summary")!.getBoundingClientRect();
        return r.top <= line && r.bottom > line;
      });
      if (!item || items.every((d) => d.open === (d === item))) return;
      const before = item.getBoundingClientRect().top;
      items.forEach((d) => { d.open = d === item; });
      const shift = item.getBoundingClientRect().top - before;
      if (shift) window.scrollBy({ top: shift, behavior: "instant" });
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(check); };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", onScroll); };
  }, [target]);
  return null;
}
