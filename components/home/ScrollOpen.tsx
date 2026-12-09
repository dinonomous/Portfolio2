"use client";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Experience scrollytelling on GSAP ScrollTrigger. On big enough screens the list is pinned while
// you scroll through one stretch per role (with snap, like v2's pinned scene); progress picks the open
// role, which GSAP expands while the previous one collapses. Opening and closing happen inside the
// pinned, fixed-height stage, so the page never shifts. Elsewhere it's a click accordion whose
// open/close is still animated with GSAP. Reduced motion: plain <details>, no GSAP.
const PINNED = "(min-width: 48rem) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";
const PLAIN = "not ((min-width: 48rem) and (min-height: 680px)) and (prefers-reduced-motion: no-preference)";

export function ScrollOpen({ stage }: { stage: string }) {
  useEffect(() => {
    const el = document.getElementById(stage);
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLDetailsElement>(":scope > details")];
    const part = (d: HTMLDetailsElement, name: string) => d.querySelector<HTMLElement>(`[data-${name}]`)!;

    const expand = (d: HTMLDetailsElement) => {
      d.open = true;
      gsap.fromTo(part(d, "body"), { height: 0, paddingBottom: 0, autoAlpha: 0 },
        { height: "auto", paddingBottom: "1.5rem", autoAlpha: 1, duration: 0.55, ease: "power3.out", overwrite: true, clearProps: "height,paddingBottom" });
      gsap.to(part(d, "toggle"), { rotate: -90, duration: 0.4, ease: "back.out(2)", overwrite: true });
    };
    const collapse = (d: HTMLDetailsElement) => {
      gsap.to(part(d, "toggle"), { rotate: 0, duration: 0.3, overwrite: true });
      gsap.to(part(d, "body"), {
        height: 0, paddingBottom: 0, autoAlpha: 0, duration: 0.35, ease: "power2.in", overwrite: true,
        onComplete: () => { d.open = false; gsap.set(part(d, "body"), { clearProps: "height,paddingBottom,opacity,visibility" }); },
      });
    };

    const mm = gsap.matchMedia();
    mm.add(PINNED, () => {
      const n = items.length;
      let active = -1;
      const show = (i: number) => {
        if (i === active) return;
        active = i;
        items.forEach((d, k) => (k === i ? expand(d) : d.open && collapse(d)));
      };
      items.forEach((d, k) => { d.open = k === 0; gsap.set(part(d, "toggle"), { rotate: k === 0 ? -90 : 0 }); });
      active = 0;
      const st = ScrollTrigger.create({
        trigger: el, pin: true, start: "top top+=96", end: () => `+=${(n - 1) * innerHeight * 0.55}`,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
        onUpdate: (self) => show(Math.round(self.progress * (n - 1))),
      });
      // A click on a role scrolls to its stretch of the pin instead of toggling it.
      const onClick = (e: MouseEvent) => {
        const s = (e.target as Element).closest("summary");
        if (!s) return;
        e.preventDefault();
        const i = items.indexOf(s.parentElement as HTMLDetailsElement);
        gsap.to(window, { scrollTo: st.start + (i / (n - 1)) * (st.end - st.start), duration: 0.8, ease: "power2.inOut" });
      };
      el.addEventListener("click", onClick);
      return () => el.removeEventListener("click", onClick);
    });
    mm.add(PLAIN, () => {
      items.forEach((d) => gsap.set(part(d, "toggle"), { rotate: d.open ? -90 : 0 }));
      const onClick = (e: MouseEvent) => {
        const s = (e.target as Element).closest("summary");
        if (!s) return;
        e.preventDefault();
        const d = s.parentElement as HTMLDetailsElement;
        if (d.open) collapse(d); else expand(d);
        gsap.delayedCall(0.6, () => ScrollTrigger.refresh());
      };
      el.addEventListener("click", onClick);
      return () => el.removeEventListener("click", onClick);
    });
    return () => mm.revert();
  }, [stage]);
  return null;
}
