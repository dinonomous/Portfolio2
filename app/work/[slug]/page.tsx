import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pipeline } from "@/components/Pipeline";
import { FlowDiagram } from "@/components/work/FlowDiagram";
import { PresentHotkey } from "@/components/work/PresentHotkey";
import styles from "@/components/work/work.module.css";
import { getWork, work, type Work } from "@/content/work";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => work.map((w) => ({ slug: w.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWork((await params).slug);
  if (!w) return {};
  return { title: w.name, description: w.tagline, alternates: { canonical: `/work/${w.slug}` } };
}

// Section bands cycle through the site colors; each wave takes the previous band's color.
const BANDS = ["blue", "yellow", "white", "red", "black"] as const;
const KICKER: Record<Work["sections"][number]["kind"], string> = {
  problem: "Problem",
  constraints: "Constraints",
  architecture: "Architecture",
  decision: "Decision",
  results: "Results",
  next: "Next",
};

export default async function CaseStudy({ params }: Props) {
  const w = getWork((await params).slug);
  if (!w) notFound();
  const idx = work.indexOf(w);
  const prev = work[(idx - 1 + work.length) % work.length];
  const next = work[(idx + 1) % work.length];
  const present = `/work/${w.slug}/present`;
  const lastBand = w.sections.length ? BANDS[(w.sections.length - 1) % BANDS.length] : "red";
  const pagerBand = lastBand === "yellow" ? "white" : "yellow";

  return (
    <>
      <PresentHotkey href={present} />
      <header className={`band band--black ${styles.header}`}>
        <span className="dots" aria-hidden="true" />
        <div className="container">
          <Link className={styles.back} href="/#work">← All work</Link>
          <p className={styles.kicker}>Case study</p>
          <h1 className={styles.title}>{w.name}</h1>
          <div className={styles.meta}>
            <span className="chip">{w.kind}</span>
            {w.period && <span className="chip">{w.period}</span>}
            {w.status === "private" && (
              <span className={styles.note}>Private · {w.kind === "Internship" ? "internship" : "client"} work</span>
            )}
            {w.status === "offline" && <span className={styles.note}>Offline</span>}
          </div>
          <div className={styles.actions}>
            <Link className="btn btn--yellow" href={present} aria-keyshortcuts="p">
              Present · <kbd>P</kbd>
            </Link>
            {w.status === "live" && w.links.live && (
              <a className="btn" href={w.links.live} target="_blank" rel="noopener">Visit live ↗</a>
            )}
            {w.links.repo && <a className="btn" href={w.links.repo} target="_blank" rel="noopener">Source ↗</a>}
          </div>
          <ul className="chips" aria-label="Stack">
            {w.stack.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
          {w.media?.image && (
            <div className={styles.heroShot}>
              <Image src={w.media.image} alt={`${w.name} home page`} fill priority sizes="(max-width: 64rem) 92vw, 70rem" />
            </div>
          )}
        </div>
      </header>

      <main id="main">
        <section className="band band--red" aria-labelledby="tldr">
          <div className="curve curve--black" aria-hidden="true" />
          <div className={`container ${styles.tldr}`}>
            <h2 id="tldr" className="dive">TL;DR</h2>
            <p>{w.tagline}</p>
            <ul className={styles.metrics}>
              {w.metrics.map((m) => (
                <li key={m.label}><b>{m.value}</b><span>{m.label}</span></li>
              ))}
            </ul>
          </div>
        </section>

        {w.sections.map((s, n) => {
          const band = BANDS[n % BANDS.length];
          const before = n === 0 ? "red" : BANDS[(n - 1) % BANDS.length];
          const id = `s-${n}`;
          return (
            <section key={id} className={`band band--${band}`} aria-labelledby={id}>
              <div className={`curve curve--${before}`} aria-hidden="true" />
              <div className="container">
                <p className="dive">{String(n + 1).padStart(2, "0")} · {KICKER[s.kind]}</p>
                <h2 id={id} className={styles.sectionTitle}>{s.title}</h2>
                {s.flows ? (
                  <FlowDiagram flows={s.flows} name={w.name} />
                ) : s.pipeline && (
                  <div className={styles.pipeBox}>
                    <Pipeline stages={s.pipeline} label={`${w.name} architecture`} />
                  </div>
                )}
                <div className={styles.prose}>
                  {s.body.map((p) => <p key={p}>{p}</p>)}
                </div>
              </div>
            </section>
          );
        })}
      </main>

      <nav className={`band band--${pagerBand}`} aria-label="More work">
        <div className={`curve curve--${lastBand}`} aria-hidden="true" />
        <div className={`container ${styles.pager}`}>
          <Link href={`/work/${prev.slug}`} rel="prev">
            <span>← Previous</span>
            <b>{prev.name}</b>
          </Link>
          <Link href={`/work/${next.slug}`} rel="next" className={styles.next}>
            <span>Next →</span>
            <b>{next.name}</b>
          </Link>
        </div>
      </nav>
    </>
  );
}
