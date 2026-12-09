"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, MOTION } from "@/lib/gsap";

// Off by default; only a click starts it (browsers block autoplay with sound anyway).
// The vinyl spins on a GSAP tween that eases up to speed and winds down instead of stopping dead.
export function MusicToggle({ className }: { className: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const disc = useRef<HTMLImageElement>(null);
  const spin = useRef<gsap.core.Tween | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!matchMedia(MOTION).matches || !disc.current) return;
    spin.current = gsap.to(disc.current, { rotate: 360, duration: 2.5, ease: "none", repeat: -1, paused: true });
    return () => { spin.current?.kill(); };
  }, []);

  useEffect(() => {
    const t = spin.current;
    if (!t) return;
    if (on) { t.timeScale(0).play(); gsap.to(t, { timeScale: 1, duration: 0.8, ease: "power2.in" }); }
    else gsap.to(t, { timeScale: 0, duration: 1, ease: "power2.out", onComplete: () => { t.pause(); } });
  }, [on]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (on) { a.pause(); setOn(false); return; }
    a.play().then(() => setOn(true), () => setOn(false));
  };

  return (
    <>
      <button type="button" className={className} aria-pressed={on} onClick={toggle} data-cursor={on ? "pause" : "play"}>
        <img ref={disc} src="/assets/vinyl-record-svgrepo-com.svg" alt="" width={22} height={22} />
        Music {on ? "on" : "off"}
      </button>
      <audio ref={audio} src="/assets/music/ahinunuga.mp4" preload="none" loop onEnded={() => setOn(false)} />
    </>
  );
}
