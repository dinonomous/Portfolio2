"use client";
import { useRef, useState } from "react";

// Off by default; only a click starts it (browsers block autoplay with sound anyway).
export function MusicToggle({ className, spinClass }: { className: string; spinClass: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (on) { a.pause(); setOn(false); return; }
    a.play().then(() => setOn(true), () => setOn(false));
  };

  return (
    <>
      <button type="button" className={className} aria-pressed={on} onClick={toggle} data-cursor={on ? "pause" : "play"}>
        <img src="/assets/vinyl-record-svgrepo-com.svg" alt="" width={22} height={22} className={on ? spinClass : undefined} />
        Music {on ? "on" : "off"}
      </button>
      <audio ref={audio} src="/assets/music/ahinunuga.mp4" preload="none" loop onEnded={() => setOn(false)} />
    </>
  );
}
