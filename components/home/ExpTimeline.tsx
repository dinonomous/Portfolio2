"use client";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Experience on GSAP ScrollTrigger. Big screens: the stage pins and you scroll through one stretch
// per role (snapped); a rail on the left fills with progress and the role panels crossfade in one
// fixed-size cell, so nothing reflows. Smaller screens: a plain vertical timeline whose cards rise in.
// Reduced motion / no JS: the same plain timeline, static.
const PINNED = "(min-width: 56rem) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const PLAIN = "not ((min-width: 56rem) and (min-height: 640px)) and (prefers-reduced-motion: no-preference)";

export function ExpTimeline({ stage }: { stage: string }) {
  useEffect(() => {
    const el = document.getElementById(stage);
    if (!el) return;
    const panels = [...el.querySelectorAll<HTMLElement>("[data-panel]")];
    const steps = [...el.querySelectorAll<HTMLButtonElement>("[data-step]")];
    const fill = el.querySelector<HTMLElement>("[data-fill]")!;
    const n = panels.length;
    const mm = gsap.matchMedia();

    mm.add(PINNED, () => {
      el.dataset.pinned = "";
      let active = 0;
      gsap.set(panels, { autoAlpha: (i) => (i === 0 ? 1 : 0) });
      const mark = (i: number) => steps.forEach((b, k) => {
        b.toggleAttribute("data-on", k === i);
        b.toggleAttribute("data-done", k < i);
        if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      mark(0);
      const show = (i: number) => {
        if (i === active) return;
        const dir = i > active ? 1 : -1;
        const out = panels[active], inn = panels[i];
        active = i;
        mark(i);
        gsap.to(out, { autoAlpha: 0, y: -40 * dir, duration: 0.35, ease: "power2.in", overwrite: true });
        gsap.fromTo(inn, { autoAlpha: 0, y: 56 * dir }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, ease: "power3.out", overwrite: true });
        gsap.fromTo(inn.querySelectorAll("header > *, p, li"), { autoAlpha: 0, y: 18 * dir },
          { autoAlpha: 1, y: 0, duration: 0.45, delay: 0.2, stagger: 0.025, ease: "power2.out", overwrite: true });
      };
      // Pull Education up by the dot area's height, so it slides over the dots during the last stretch
      // of the pin instead of leaving an empty band; re-measured on every refresh (resize).
      const area = el.querySelector<HTMLElement>("[data-fill-area]")!;
      const edu = document.querySelector<HTMLElement>("[data-edu]");
      const dots = area.querySelectorAll(".dots");
      const pull = () => edu && gsap.set(edu, { marginTop: -area.offsetHeight - 24 });
      pull();
      const st = ScrollTrigger.create({
        onRefreshInit: pull,
        trigger: el, pin: true, start: "top top+=104", end: () => `+=${(n - 1) * innerHeight * 0.6}`,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
        onUpdate: (self) => {
          gsap.set(fill, { scaleY: self.progress });
          gsap.set(dots, { rotate: (k) => (k ? -1 : 1) * self.progress * 90 });
          show(Math.round(self.progress * (n - 1)));
        },
      });
      const go = (e: MouseEvent) => {
        const b = (e.target as Element).closest<HTMLButtonElement>("[data-step]");
        if (!b) return;
        const i = Number(b.dataset.step);
        gsap.to(window, { scrollTo: st.start + (i / (n - 1)) * (st.end - st.start), duration: 0.8, ease: "power2.inOut" });
      };
      el.addEventListener("click", go);
      return () => {
        el.removeEventListener("click", go);
        delete el.dataset.pinned;
        steps.forEach((b) => { b.removeAttribute("data-on"); b.removeAttribute("data-done"); b.removeAttribute("aria-current"); });
        gsap.set(panels, { clearProps: "all" });
        if (edu) gsap.set(edu, { clearProps: "marginTop" });
        panels.forEach((p) => gsap.set(p.querySelectorAll("header > *, p, li"), { clearProps: "all" }));
      };
    });

    mm.add(PLAIN, () => {
      panels.forEach((p) => gsap.from(p, {
        autoAlpha: 0, y: 48, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: p, start: "top 88%", once: true },
      }));
    });
    return () => mm.revert();
  }, [stage]);
  return null;
}
