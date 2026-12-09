import Link from "next/link";
import { work, type Work as W } from "@/content/work";
import { Lens } from "./Lens";
import styles from "./Work.module.css";

const statusText = { live: "Live", private: "Private client build", offline: "Offline" } as const;
const SHOWN = 3; // the rest sit behind "View more" so the section stays short

function Card({ w }: { w: W }) {
  return (
    <li className={styles.card}>
      <article aria-labelledby={`w-${w.slug}`}>
        <div className={styles.text}>
          <p className={styles.kind}>{w.kind}{w.period ? ` · ${w.period}` : ""}</p>
          <h3 id={`w-${w.slug}`} className={styles.name}>{w.name}</h3>
          <p className={styles.stackLine}>{w.stack.join(" · ")}</p>
          <p>{w.tagline}</p>
          <dl className={styles.stats}>
            {w.metrics.map((m) => (
              <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>
            ))}
          </dl>
          <div className={styles.links}>
            <Link className="btn" href={`/work/${w.slug}`} data-cursor="dive">Case study</Link>
            {w.links.live ? (
              <a className="btn btn--yellow" href={w.links.live} target="_blank" rel="noreferrer" data-cursor="visit">
                Live site<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : (
              <span className={styles.status}>{statusText[w.status]}</span>
            )}
          </div>
        </div>
        <div className={styles.visual}>
          <Lens work={{ slug: w.slug, name: w.name, pipeline: w.pipeline, media: w.media }} />
        </div>
      </article>
    </li>
  );
}

export function Work() {
  // Featured first, then the rest, in content order.
  const all = [...work.filter((w) => w.featured), ...work.filter((w) => !w.featured)];
  return (
    <section id="work" aria-labelledby="work-title" className={`band band--blue ${styles.section}`}>
      <div className="curve curve--black" aria-hidden="true" />
      <div className="container">
        <h2 id="work-title" className={`section-title ${styles.title}`}>Projects</h2>
        <ul className={styles.list}>
          {all.slice(0, SHOWN).map((w) => <Card key={w.slug} w={w} />)}
        </ul>
        <details className={styles.more}>
          <summary className="btn btn--yellow">
            <span className={styles.open}>View {all.length - SHOWN} more</span>
            <span className={styles.close}>View less</span>
          </summary>
          <ul className={styles.list}>
            {all.slice(SHOWN).map((w) => <Card key={w.slug} w={w} />)}
          </ul>
        </details>
      </div>
    </section>
  );
}
