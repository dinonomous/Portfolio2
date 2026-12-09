"use client";
import { useEffect } from "react";

// Pinned scrollytelling for the experience list. The track has a fixed height and the list is sticky
// inside it, so scroll progress through the track picks which <details> is open. Opening and closing
// items never changes the page height, so there is nothing to compensate and nothing can jump.
// Below the media query (phones, short screens, reduced motion) it stays a plain click accordion.
const PINNED = "(min-width: 48rem) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

export function ScrollOpen({ track }: { track: string }) {
  useEffect(() => {
    const el = document.getElementById(track);
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLDetailsElement>("details")];
    const mq = matchMedia(PINNED);
    let frame = 0;

    const span = () => el.offsetHeight - el.firstElementChild!.clientHeight; // scrollable distance
    const sync = () => {
      const p = Math.min(Math.max(-el.getBoundingClientRect().top / span(), 0), 0.999);
      const i = Math.floor(p * items.length);
      items.forEach((d, k) => { d.open = k === i; });
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(sync); };
    // A click on a summary scrolls to that item's stretch of the track instead of toggling.
    const onClick = (e: MouseEvent) => {
      const s = (e.target as Element).closest("summary");
      if (!s) return;
      e.preventDefault();
      const i = items.indexOf(s.parentElement as HTMLDetailsElement);
      const top = el.getBoundingClientRect().top + scrollY + ((i + 0.5) / items.length) * span();
      window.scrollTo({ top, behavior: "smooth" });
    };

    const setup = () => {
      cleanup();
      if (!mq.matches) return;
      addEventListener("scroll", onScroll, { passive: true });
      el.addEventListener("click", onClick);
      sync();
    };
    const cleanup = () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      el.removeEventListener("click", onClick);
    };
    setup();
    mq.addEventListener("change", setup);
    return () => { cleanup(); mq.removeEventListener("change", setup); };
  }, [track]);
  return null;
}
