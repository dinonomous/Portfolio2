"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { MOTION } from "@/lib/gsap";
import type { FlowVisual } from "@/content/flows";
import s from "./FlowVisuals.module.css";

// Bespoke explainers for the Narrator diagrams. Anything reconstructed (not a screenshot) says "Illustration".
const A = "/assets/work/narrator";

export function FlowVisuals({ kind }: { kind: FlowVisual }) {
  const V = { visionInput: VisionInput, visionLanes: VisionLanes, castVote: CastVote, ttsEngines: TtsEngines, llmCalls: LlmCalls, shortTimeline: ShortTimeline }[kind];
  return <V />;
}

function Box({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <figure className={s.box}>
      <figcaption className={s.boxTitle}>{title}</figcaption>
      {children}
      {note && <p className={s.note}>{note}</p>}
    </figure>
  );
}

// ---------- Vision: what one request carries, per panel vs grouped sheet ----------
const PANELS = [102, 406, 489, 439, 161, 109, 146].map((h, i) => ({ src: `${A}/panels/p${i}.webp`, h }));

function VisionInput() {
  const [sheet, setSheet] = useState(false);
  return (
    <Box title="What one vision call carries" note="Illustration built from a real chapter's panels. The app also draws a green name tag under every known face, so the model can say who speaks.">
      <div className={s.toggle} role="group" aria-label="Image layout">
        <button type="button" aria-pressed={!sheet} onClick={() => setSheet(false)}>One image per panel</button>
        <button type="button" aria-pressed={sheet} onClick={() => setSheet(true)}>Grouped sheet</button>
      </div>
      <ol className={s.request}>
        <li className={s.part}><b>System</b> speaker ladder, what to skip, the JSON shape</li>
        {sheet ? (
          <li className={s.sheet}>
            <span className={s.tag}>1 image</span>
            <Image src={`${A}/vision-sheet.webp`} width={900} height={887} alt="Seven panels on one sheet, each under a yellow label band: CONTEXT, Panel 1 to Panel 6" sizes="22rem" />
          </li>
        ) : (
          <li className={s.strip}>
            {PANELS.map((p, i) => (
              <span key={p.src} className={s.cell}>
                <code>{i === 0 ? "CONTEXT (do not return)" : `--- Panel ${i} ---`}</code>
                <Image src={p.src} width={400} height={p.h} alt="" sizes="6rem" />
              </span>
            ))}
          </li>
        )}
        <li className={s.part}><b>Tail</b> “Return one JSON object with a panels array.”</li>
      </ol>
      <p className={s.verdict}>
        {sheet
          ? <>1 image, labels drawn on. <b>At least 11% fewer tokens per call</b> than the per-panel method on the same chapter.</>
          : <>7 images, each introduced by a text label, 768 px wide. The context panel is the previous batch&apos;s last one.</>}
      </p>
    </Box>
  );
}

// ---------- Vision: 4 calls in flight ----------
// Greedy schedule of 10 batches over 4 workers; durations vary around the 10.1 s median call. Batch 6 fails and
// is retried after the fan-out, alone. Units: 1 = one median call.
const DUR = [1, 1.15, 0.9, 1.05, 0.95, 1.2, 0.85, 1, 1.1, 0.9];
const FAIL = 5;
const LANES = 4;
const schedule = (() => {
  const free = Array(LANES).fill(0);
  const bars = DUR.map((d, i) => {
    const lane = free.indexOf(Math.min(...free));
    const start = free[lane];
    free[lane] += d;
    return { i, lane, start, d };
  });
  const end = Math.max(...free);
  return { bars, retry: { start: end, d: 1 }, total: end + 1 };
})();

function VisionLanes() {
  const { bars, retry, total } = schedule;
  const pos = (start: number, d: number) => ({ left: `${(start / total) * 100}%`, width: `${(d / total) * 100}%`, "--s": start, "--d": d } as React.CSSProperties);
  return (
    <Box title="Parallel calls: 10 batches, 4 in flight" note="Illustration of the schedule. Wall time is estimated from the 10.1 s median call, not timed end to end.">
      <p className={s.chain}><span>plan batches</span>→<span>Send × 4 at a time</span>→<span>retry failed, one by one</span>→<span>finalize</span></p>
      <div className={s.lanes}>
        {Array.from({ length: LANES }, (_, l) => (
          <div key={l} className={s.lane}>
            <span className={s.laneName}>call {l + 1}</span>
            <div className={s.track}>
              {bars.filter((b) => b.lane === l).map((b) => (
                <span key={b.i} className={s.bar} data-fail={b.i === FAIL || undefined} style={pos(b.start, b.d)}>
                  B{b.i + 1}{b.i === FAIL && " ✕"}
                </span>
              ))}
            </div>
          </div>
        ))}
        <div className={s.lane}>
          <span className={s.laneName}>retry</span>
          <div className={s.track}>
            <span className={s.bar} data-retry style={pos(retry.start, retry.d)}>B{FAIL + 1}</span>
          </div>
        </div>
      </div>
      <p className={s.verdict}>About <b>{Math.round(total * 10.1)} s</b> for the chapter&apos;s vision instead of ~{Math.round(DUR.length * 10.1 + 10.1)} s one after another.</p>
    </Box>
  );
}

// ---------- Cast ID: retrieval then vote ----------
const GALLERY = [
  ...[1, 2, 3].map((i) => ({ src: `${A}/pepper-${i}.webp`, who: "Pepper", near: true })),
  ...[0, 1, 2, 3].map((i) => ({ src: `${A}/cayenne-${i}.webp`, who: "Cayenne", near: false })),
  ...[0, 1, 2, 3].map((i) => ({ src: `${A}/thyme-${i}.webp`, who: "Thyme", near: false })),
];

function CastVote() {
  return (
    <Box title="Retrieve, then vote" note="Illustration with real faces from the gallery; the actual vote uses the 10 nearest of every labelled face in the series.">
      <div className={s.rag}>
        <div className={s.query}>
          <Image src={`${A}/pepper-0.webp`} width={320} height={320} alt="A new, unnamed face" sizes="5rem" />
          <span>new face</span>
        </div>
        <div className={s.vec} aria-label="Embedded as a vector">
          {[5, 9, 3, 7, 10, 4, 8, 2, 6, 9, 5, 7].map((h, i) => <i key={i} style={{ height: `${h * 8}%`, "--i": i } as React.CSSProperties} />)}
          <span>CLIP-ArcFace vector, centred</span>
        </div>
        <ul className={s.gallery} aria-label="Face index">
          {GALLERY.map((g, i) => (
            <li key={g.src} data-near={g.near || undefined} style={{ "--i": i } as React.CSSProperties}>
              <Image src={g.src} width={320} height={320} alt={g.who} sizes="3.5rem" />
            </li>
          ))}
        </ul>
        <p className={s.decision}>
          <b>Pepper</b> holds ≥ 90% of the nearest votes (CSLS-ranked) → named.
          <span>No majority → centroid gap rule → otherwise left unnamed for a person.</span>
        </p>
      </div>
    </Box>
  );
}

// ---------- TTS: four engines, one gate ----------
const ENGINES = [
  { name: "Kokoro", where: "On this computer · free", detail: "ONNX in a worker pool, voice blends" },
  { name: "ElevenLabs", where: "Online · per character", detail: "66 lines in the call ledger" },
  { name: "OpenRouter", where: "Online · per line", detail: "e.g. Fish Audio S2.1 · 142 lines" },
  { name: "Sarvam", where: "Developer override", detail: "Bulbul v3" },
];

function TtsEngines() {
  return (
    <Box title="Pluggable speech engines">
      <ul className={s.engines}>
        {ENGINES.map((e, i) => (
          <li key={e.name} style={{ "--i": i } as React.CSSProperties}>
            <b>{e.name}</b><span>{e.where}</span><small>{e.detail}</small>
          </li>
        ))}
      </ul>
      <div className={s.funnel} aria-hidden="true" />
      <ol className={s.gate}>
        <li><code>synthesizeWaveform</code> the one gate every voicing passes</li>
        <li>per-emotion pacing: speed, tension, pause before the line</li>
        <li>24 kHz mono WAV + its duration → how long the panel stays on screen</li>
      </ol>
    </Box>
  );
}

// ---------- Narration: every paid call in a chapter ----------
// naratorApp llm_calls, provider openrouter/gemini, ok, cost > 0, 2026-09-28 to 2026-10-24: median $ per chapter.
const CALLS = [
  { label: "vision", slot: "vision", model: "Gemini 3.8 Flash", usd: 0.154, n: 27 },
  { label: "narrate", slot: "narrate", model: "GLM-5.3 · Kimi K2.5", usd: 0.108, n: 26 },
  { label: "tag", slot: "general", model: "Gemini Flash", usd: 0.048, n: 26 },
  { label: "castResolve", slot: "general", model: "Gemini Flash", usd: 0.0074, n: 26 },
  { label: "summary", slot: "general", model: "Gemini 3.8 Flash", usd: 0.0034, n: 21 },
];

function LlmCalls() {
  const max = CALLS[0].usd;
  return (
    <Box title="Every paid LLM call in a chapter" note="Median cost per chapter from the app's call ledger, paid API runs, Sep 28 – Oct 24 2026. n = chapters.">
      <ul className={s.calls}>
        {CALLS.map((c, i) => (
          <li key={c.label}>
            <span className={s.callName}><code>{c.label}</code><small>{c.slot} slot · {c.model}</small></span>
            <span className={s.callBar}><i style={{ width: `${Math.max(2, (c.usd / max) * 100)}%`, "--i": i } as React.CSSProperties} /></span>
            <span className={s.callUsd}>${c.usd < 0.01 ? c.usd.toFixed(4) : c.usd.toFixed(3)}<small>n={c.n}</small></span>
          </li>
        ))}
      </ul>
    </Box>
  );
}

// ---------- Shorts: shots cut on words, snapped to beats ----------
// Illustration: one line, word times and beats made up to show the rules (snap ≤ 0.12 s, captions of 1–3 words).
const WORDS = ["Before", "Pepper", "can", "turn,", "the", "older", "witch", "drives", "a", "pillar", "of", "flame."];
const STARTS = [0, 0.34, 0.7, 0.86, 1.3, 1.46, 1.82, 2.12, 2.5, 2.6, 2.98, 3.12];
const T = 3.7;
const BEAT = 0.55;
const SHOTS = [0, 4, 7]; // a shot starts on these words
const CAPS = [[0, 1], [2, 3], [4, 5, 6], [7, 8, 9], [10, 11]];
const snap = (t: number) => {
  const b = Math.round(t / BEAT) * BEAT;
  return Math.abs(b - t) <= 0.12 ? b : t;
};

function ShortTimeline() {
  const [t, setT] = useState(1.9);
  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    const id = setInterval(() => setT((v) => (v + 0.05) % T), 50);
    return () => clearInterval(id);
  }, []);
  const pct = (x: number) => `${(x / T) * 100}%`;
  const word = STARTS.findLastIndex((st) => st <= t);
  const cap = CAPS.find((c) => c.includes(word)) ?? CAPS[0];
  return (
    <Box title="Cut on the word, land on the beat" note="Illustration: real rules, made-up timings for one line. A yellow shot had its cut moved onto the beat.">
      <div className={s.tl}>
        <div className={s.tlRow} aria-hidden="true">
          {Array.from({ length: Math.floor(T / BEAT) + 1 }, (_, i) => <i key={i} className={s.beat} style={{ left: pct(i * BEAT) }} />)}
          <span className={s.tlLabel}>beats</span>
        </div>
        <div className={s.tlRow}>
          {SHOTS.map((w, i) => {
            const a = snap(STARTS[w]);
            const b = i + 1 < SHOTS.length ? snap(STARTS[SHOTS[i + 1]]) : T;
            return <span key={w} className={s.shot} data-moved={a !== STARTS[w] || undefined} style={{ left: pct(a), width: pct(b - a) }}>shot {i + 1}</span>;
          })}
          <span className={s.tlLabel}>shots</span>
        </div>
        <div className={s.tlRow}>
          {WORDS.map((w, i) => <span key={i} className={s.word} data-on={i === word || undefined} style={{ left: pct(STARTS[i]) }}>{w}</span>)}
          <span className={s.tlLabel}>words</span>
        </div>
        <i className={s.head} style={{ left: pct(t) }} aria-hidden="true" />
      </div>
      <p className={s.caption} aria-hidden="true">
        {cap.map((i) => <span key={i} data-on={i === word || undefined}>{WORDS[i].toUpperCase()} </span>)}
      </p>
    </Box>
  );
}
