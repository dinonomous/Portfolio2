"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import type { Flow, FlowStep } from "@/content/flows";
import { FlowVisuals } from "./FlowVisuals";
import styles from "./FlowDiagram.module.css";

// Split view: one of a project's diagrams as a tree on the left, the highlighted step's numbers, clips and
// explainers on the right. Nodes sit on a 64×100 grid (FlowStep.x/y); edges use the same units.
const W = 64, H = 100, NW = 24, NH = 7;
const DWELL = 10; // seconds per step while autoplaying; a step with a clip waits for the clip

function edgeGeometry(a: FlowStep, b: FlowStep) {
  if (a.y === b.y) {
    const d = Math.sign(b.x - a.x) * (NW / 2);
    return { d: `M${a.x + d},${a.y} H${b.x - d}`, lx: (a.x + b.x) / 2, ly: a.y };
  }
  if (b.y < a.y) {
    // Loops back up: out the right side, up the margin, into the target's right side.
    const r = W - 2.5;
    return { d: `M${a.x + NW / 2},${a.y} H${r} V${b.y} H${b.x + NW / 2}`, lx: r, ly: (a.y + b.y) / 2, loop: true };
  }
  const y1 = a.y + NH / 2, y2 = b.y - NH / 2, m = (y1 + y2) / 2;
  return { d: `M${a.x},${y1} C${a.x},${m} ${b.x},${m} ${b.x},${y2}`, lx: (a.x + b.x) / 2, ly: m };
}

export function FlowDiagram({ flows, name }: { flows: Flow[]; name: string }) {
  const [fi, setFi] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [dwell, setDwell] = useState(DWELL);
  const [canFs, setCanFs] = useState(false);
  const [motion, setMotion] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const touched = useRef(false); // any user input stops autoplay for good (until Play is pressed)

  const flow = flows[fi];
  const { steps } = flow;
  const order = Object.fromEntries(steps.map((s, i) => [s.id, i]));
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
  const cur = steps[step];
  const go = (i: number) => { setDwell(DWELL); setStep((i + steps.length) % steps.length); };
  const stop = () => { touched.current = true; setPlaying(false); };
  const pick = (i: number) => { stop(); go(i); };
  const openFlow = (id: string) => { stop(); setDwell(DWELL); setFi(Math.max(0, flows.findIndex((f) => f.id === id))); setStep(0); };

  // Autoplay while on screen, unless the visitor prefers reduced motion or has taken over.
  useEffect(() => {
    setCanFs(document.fullscreenEnabled);
    const el = root.current;
    if (!el || !matchMedia(MOTION).matches) return;
    setMotion(true);
    const io = new IntersectionObserver(([e]) => { if (!touched.current) setPlaying(e.isIntersecting); }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Step change: the info pane's blocks rise in one after another.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      if (pane.current) gsap.from(pane.current.children, { autoAlpha: 0, y: 18, duration: 0.5, stagger: 0.06, ease: "power3.out" });
    });
    return () => mm.revert();
  }, [step, fi]);

  // autoPlay only acts on insertion, and `motion` is known after mount: start the step's clips explicitly.
  useEffect(() => {
    if (motion) pane.current?.querySelectorAll("video").forEach((v) => v.play().catch(() => {}));
  }, [motion, step, fi]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") pick(step + 1);
    else if (e.key === "ArrowLeft") pick(step - 1);
    else return;
    e.preventDefault();
  };

  const media = cur.media ?? [];
  const firstVideo = media.findIndex((m) => m.kind === "video");

  return (
    <div ref={wrap} className={styles.wrap}>
      {flows.length > 1 && (
        <div className={styles.tabs} role="group" aria-label={`${name} diagrams`}>
          {flows.map((f, i) => (
            <button key={f.id} type="button" aria-pressed={i === fi} className={styles.tab} onClick={() => openFlow(f.id)}>
              {f.title}
            </button>
          ))}
        </div>
      )}
      <div ref={root} className={styles.flow} onKeyDown={onKey} role="group" aria-roledescription="pipeline walkthrough" aria-label={`${name}: ${flow.title}`}>
        <div className={styles.treeCol}>
          <div className={styles.tree} key={flow.id}>
            <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
              {flow.edges.map((e) => {
                const { d } = edgeGeometry(byId[e.from], byId[e.to]);
                const at = Math.max(order[e.from], order[e.to]);
                const state = at < step ? "done" : at === step ? "active" : "todo";
                return (
                  <g key={`${e.from}-${e.to}`} data-state={state} data-dashed={e.dashed || undefined}>
                    <path className={styles.rail} d={d} pathLength={1} />
                    <path className={styles.edge} d={d} pathLength={1} />
                    {state === "active" && <path className={styles.pulse} d={d} pathLength={1} />}
                  </g>
                );
              })}
            </svg>
            {flow.edges.filter((e) => e.label).map((e) => {
              const { lx, ly, loop } = edgeGeometry(byId[e.from], byId[e.to]);
              return (
                <span key={`${e.from}-${e.to}`} className={styles.edgeLabel} data-loop={loop || undefined} style={{ left: `${(lx / W) * 100}%`, top: `${ly}%` }} aria-hidden="true">
                  {e.label}
                </span>
              );
            })}
            {steps.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={styles.node}
                data-state={i < step ? "done" : i === step ? "active" : "todo"}
                aria-current={i === step ? "step" : undefined}
                onClick={() => pick(i)}
                style={{ left: `${(s.x / W) * 100}%`, top: `${s.y}%`, width: `${(NW / W) * 100}%`, height: `${NH}%` }}
              >
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.label}>{s.label}</span>
                <span className={styles.sub}>{s.sub}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.infoCol}>
          <div ref={pane} className={styles.pane} aria-live={playing ? "off" : "polite"}>
            <p className={styles.kicker}>{flow.title} · Step {step + 1} / {steps.length} · {cur.sub}</p>
            <h3 className={styles.title}>{cur.title}</h3>
            {cur.body.map((p) => <p key={p} className={styles.body}>{p}</p>)}
            <ul className={styles.metrics}>
              {cur.metrics.map((m) => <li key={m.label}><b>{m.value}</b><span>{m.label}</span></li>)}
            </ul>
            {media.length > 0 && (
              <div className={styles.shots} data-n={media.length}>
                {media.map((m, i) => (
                  <figure key={m.src} data-kind={m.kind} data-tall={m.h > m.w || undefined}>
                    {m.kind === "video" ? (
                      <video
                        src={m.src}
                        poster={m.poster}
                        width={m.w}
                        height={m.h}
                        aria-label={m.alt}
                        muted
                        playsInline
                        loop
                        autoPlay={motion}
                        controls={!motion || m.sound}
                        preload="metadata"
                        onLoadedMetadata={(e) => { if (i === firstVideo) setDwell(Math.max(DWELL, Math.ceil(e.currentTarget.duration))); }}
                      />
                    ) : (
                      <Image src={m.src} width={m.w} height={m.h} alt={m.alt} sizes="(max-width: 64rem) 92vw, 40rem" />
                    )}
                    {m.caption && <figcaption>{m.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
            {cur.visuals?.map((v) => <FlowVisuals key={v} kind={v} />)}
            {cur.sample && <pre className={styles.sample}>{cur.sample}</pre>}
            {cur.links && (
              <p className={styles.links}>
                {cur.links.map((l) => (
                  <button key={l.flow} type="button" className="btn btn--yellow" onClick={() => openFlow(l.flow)}>{l.label} →</button>
                ))}
              </p>
            )}
          </div>

          <div className={styles.controls}>
            <button type="button" className="btn" onClick={() => pick(step - 1)} aria-label="Previous step">←</button>
            <button type="button" className="btn" aria-pressed={playing} onClick={() => { touched.current = playing; setPlaying(!playing); }}>
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" className="btn" onClick={() => pick(step + 1)} aria-label="Next step">→</button>
            <span className={styles.track} aria-hidden="true">
              <span key={`${fi}-${step}-${dwell}`} className={styles.timer} data-on={playing} style={{ animationDuration: `${dwell}s` }} onAnimationEnd={() => go(step + 1)} />
            </span>
            {canFs && (
              <button type="button" className="btn" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : wrap.current?.requestFullscreen())}>
                Full screen
              </button>
            )}
          </div>
          <p className={styles.foot}>{flow.footnote}</p>
        </div>
      </div>
    </div>
  );
}
