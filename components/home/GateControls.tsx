"use client";
import { useLayoutEffect } from "react";
import { gsap, MOTION } from "@/lib/gsap";

// The intro, rebuilt on a GSAP timeline like v2's preloader: spinners turn, the gate lifts after a beat
// (or on the first input), then the hero and tiles come in. Returning visitors skip the gate but still
// get the entrance. The CSS lift on the gate is only the no-JS fallback; it's switched off here.
// Read once per page load, so a re-run of the effect (React dev double-invoke) keeps the same answer.
let seenBefore: boolean | null = null;

export function GateControls({ className }: { className: string }) {
  useLayoutEffect(() => {
    const gate = document.getElementById("intro-gate");
    if (!gate) return;
    if (seenBefore === null) {
      seenBefore = gate.hidden;
      try { seenBefore ||= !!localStorage.getItem("dn-intro"); localStorage.setItem("dn-intro", "1"); } catch {}
    }
    const seen = seenBefore;

    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const entrance = () =>
        gsap.timeline({ defaults: { ease: "power3.out", clearProps: "all" } })
          .from("[data-intro='text']", { xPercent: -8, autoAlpha: 0, duration: 0.6, stagger: 0.08 })
          .from("[data-intro='photo']", { xPercent: 10, autoAlpha: 0, scale: 0.92, duration: 0.6 }, "<0.1")
          .from("[data-intro='rule']", { scaleX: 0, transformOrigin: "0 50%", duration: 0.5 }, "<")
          .from("[data-intro='icon']", { x: 12, autoAlpha: 0, duration: 0.35, stagger: 0.06 }, "<0.1")
          .from("[data-intro='tile']", { y: 40, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, "<0.1");

      if (seen) { gate.hidden = true; entrance(); return; }

      gate.style.animation = "none";
      gsap.to(gate.querySelectorAll("[data-spin]"), { rotate: (i) => (i === 1 ? -360 : 360), duration: (i) => (i === 2 ? 2.4 : 18), ease: "none", repeat: -1 });
      const lift = gsap.timeline({ paused: true })
        .to(gate, { yPercent: -100, duration: 0.9, ease: "power4.inOut" })
        .set(gate, { autoAlpha: 0 })
        .add(entrance(), "-=0.35");
      const go = () => { off(); auto.kill(); lift.play(); };
      const auto = gsap.delayedCall(1.5, go);
      const events = ["keydown", "wheel", "touchmove", "pointerdown"] as const;
      const off = () => events.forEach((e) => window.removeEventListener(e, go));
      events.forEach((e) => window.addEventListener(e, go, { passive: true }));
      return off;
    });
    mm.add("(prefers-reduced-motion: reduce)", () => { gate.hidden = true; });
    return () => mm.revert();
  }, []);

  return <button type="button" tabIndex={-1} className={className}>dive</button>;
}
