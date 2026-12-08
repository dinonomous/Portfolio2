import Link from "next/link";
import { work } from "@/content/work";
import { Rail } from "./Rail";
import { Lens } from "./Lens";
import styles from "./Work.module.css";

const earlier = [
  { name: "SRMLaunchPad", href: "https://github.com/dinonomous/SRMLaunchPad" },
  { name: "Spotify Clone", href: "https://github.com/dinonomous/Spotify-Clone" },
  { name: "Netflix Clone", href: "https://github.com/dinonomous/Netflix-Clone" },
  { name: "Mess menu", href: "https://github.com/dinonomous/Java-Script-Projects" },
];
const statusText = { live: "Live", private: "Private client build", offline: "Offline" } as const;

export function Work() {
  const featured = work.filter((w) => w.featured);
  const more = work.filter((w) => !w.featured);
  return (
    <section id="work" aria-labelledby="work-title" className="band band--blue">
      <div className="wave" style={{ "--wave": "var(--black)" } as React.CSSProperties} aria-hidden="true" />
      <div className="container">
        <h2 id="work-title" className="section-title">Projects</h2>
        <Rail label="Featured projects">
          {featured.map((w) => (
            <li key={w.slug} className={styles.card}>
              <article aria-labelledby={`w-${w.slug}`}>
                <p className={styles.kind}>{w.kind}{w.period ? ` · ${w.period}` : ""}</p>
                <h3 id={`w-${w.slug}`} className={styles.name}>{w.name}</h3>
                <p className={styles.stackLine}>{w.stack.join(" · ")}</p>
                <p>{w.tagline}</p>
                <Lens work={{ slug: w.slug, name: w.name, pipeline: w.pipeline, media: w.media }} />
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
              </article>
            </li>
          ))}
        </Rail>

        <h3 className={styles.subhead}>More work</h3>
        <ul className={styles.more}>
          {more.map((w) => (
            <li key={w.slug}>
              <Link href={`/work/${w.slug}`} data-cursor="dive">
                <span className={styles.moreName}>{w.name}</span>
                <span className={styles.moreKind}>{w.kind} · {statusText[w.status]}</span>
                <span>{w.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className={styles.earlier}>
          Earlier work:{" "}
          {earlier.map((e, i) => (
            <span key={e.href}>
              <a href={e.href} target="_blank" rel="noreferrer" data-cursor="visit">{e.name}</a>
              {i < earlier.length - 1 ? " · " : ""}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
