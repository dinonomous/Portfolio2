"use client";
import { useLayoutEffect } from "react";

// Skip-on-input and the "seen" flag. The lift itself is CSS, so the gate never traps the page.
// Also hides the gate on client-side navigation back to "/", where the inline script doesn't run.
export function GateControls({ className, liftClass }: { className: string; liftClass: string }) {
  useLayoutEffect(() => {
    const gate = document.getElementById("intro-gate");
    if (!gate || gate.hidden) return;
    try {
      if (localStorage.getItem("dn-intro")) { gate.hidden = true; return; }
      localStorage.setItem("dn-intro", "1");
    } catch {}
    const lift = () => { gate.classList.add(liftClass); off(); };
    const events = ["keydown", "wheel", "touchmove", "pointerdown"] as const;
    const off = () => events.forEach((e) => window.removeEventListener(e, lift));
    events.forEach((e) => window.addEventListener(e, lift, { passive: true }));
    return off;
  }, [liftClass]);

  return <button type="button" tabIndex={-1} className={className}>dive</button>;
}
