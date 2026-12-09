"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, MOTION } from "@/lib/gsap";

// Page-wide GSAP: smooth in-page navigation (ScrollToPlugin), rise-in reveals (ScrollTrigger.batch),
// sticky section titles that shrink as you scroll in, "View more" reveals, and the back-to-top button.
// Everything is set up inside gsap.matchMedia, so reduced-motion users get none of it and a clean revert.
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      // 1. Smooth scrolling to same-page anchors (like v2's scrollTo helpers).
      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = (e.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
        if (!a || a.origin !== location.origin || a.pathname !== location.pathname || !a.hash) return;
        const id = decodeURIComponent(a.hash.slice(1));
        const target = id === "top" ? 0 : document.getElementById(id);
        if (target === null) return;
        e.preventDefault();
        gsap.to(window, {
          scrollTo: { y: target, autoKill: true }, duration: 1.1, ease: "power3.inOut",
          onComplete: () => {
            history.pushState(null, "", a.hash);
            if (target instanceof HTMLElement) {
              if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
              target.focus({ preventScroll: true });
            }
          },
        });
      };
      document.addEventListener("click", onClick);

      // 2. Rise-in reveals, batched so cards entering together stagger (v2: opacity + scale on enter).
      const rise = gsap.utils.toArray<HTMLElement>("[data-anim='rise']").filter((el) => !el.closest("details:not([open])"));
      gsap.set(rise, { autoAlpha: 0, y: 48, scale: 0.96 });
      ScrollTrigger.batch(rise, {
        start: "top 88%", once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out", stagger: 0.09, overwrite: true }),
      });

      // 3. Section titles stick (CSS) and shrink into a sticker with a fading band-colored strip (GSAP scrub).
      gsap.utils.toArray<HTMLElement>(".band:not(.band--black) > .container > .section-title").forEach((t) => {
        const band = t.closest(".band");
        gsap.fromTo(t, { scale: 1 }, {
          scale: 0.45, ease: "none", transformOrigin: "0 0",
          scrollTrigger: { trigger: band, start: "top+=80 top", end: "top+=224 top", scrub: 0.4 },
        });
        // The strip is fully opaque early, before content can slide under a half-faded strip.
        gsap.fromTo(t, { "--fade": 0 }, {
          "--fade": 1, ease: "none",
          scrollTrigger: { trigger: band, start: "top+=80 top", end: "top+=130 top", scrub: true },
        });
      });

      // 4. "View more": stagger the newly shown cards in, then re-measure every trigger below.
      const onToggle = (e: Event) => {
        const d = e.target as HTMLDetailsElement;
        if (!d.classList?.contains("more")) return;
        if (d.open) {
          gsap.fromTo(d.querySelectorAll(":scope > ul > li"), { autoAlpha: 0, y: 36 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.06, clearProps: "transform" });
        }
        ScrollTrigger.refresh();
      };
      document.addEventListener("toggle", onToggle, true);

      // 5. Back-to-top button fades in after the first screen.
      const toTop = document.querySelector<HTMLElement>("[data-anim='totop']");
      if (toTop) {
        gsap.set(toTop, { autoAlpha: 0, y: 16 });
        ScrollTrigger.create({
          start: () => innerHeight * 0.6, end: "max",
          onToggle: (self) => gsap.to(toTop, { autoAlpha: self.isActive ? 1 : 0, y: self.isActive ? 0 : 16, duration: 0.3, overwrite: true }),
        });
      }

      return () => {
        document.removeEventListener("click", onClick);
        document.removeEventListener("toggle", onToggle, true);
      };
    });
    return () => mm.revert();
  }, [pathname]);

  return null;
}
