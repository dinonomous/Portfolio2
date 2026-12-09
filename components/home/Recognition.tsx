import Image from "next/image";
import { achievements, featuredCert } from "@/content/profile";
import certs from "@/public/assets/certificates.json";
import styles from "./Sections.module.css";

type Cert = { imgSrc: string; title: string; verify: string | null };
const all: Cert[] = certs.jsonData.flatMap((g) => g.certificates as Cert[]);

const SHOWN = 4;

function CertCard({ c }: { c: Cert }) {
  return (
    <li className={styles.cert} data-anim="rise">
      <div className={styles.certImg}>
        <Image src={encodeURI(c.imgSrc.replace(/^\./, ""))} alt={`${c.title} certificate`} fill
          sizes="(max-width: 40rem) 90vw, (max-width: 64rem) 45vw, 18rem" />
      </div>
      <p>{c.title}</p>
      {c.verify && (
        <a href={c.verify} target="_blank" rel="noreferrer" className={styles.verify} data-cursor="verify">
          Verify<span className="visually-hidden"> {c.title} (opens in a new tab)</span>
        </a>
      )}
    </li>
  );
}

export function Recognition() {
  return (
    <section id="certifications" aria-labelledby="cert-title" className="band band--white">
      <div className="curve curve--yellow" aria-hidden="true" />
      <div className="container">
        <h2 id="cert-title" className="section-title">Recognition</h2>

        <article className={styles.featured} data-anim="rise">
          <span className={`dots ${styles.featuredDots}`} aria-hidden="true" />
          <p className={styles.eyebrow}>{featuredCert.issuer} · {featuredCert.period}</p>
          <h3>{featuredCert.title}</h3>
          <a className="btn btn--yellow" href={featuredCert.verify} target="_blank" rel="noreferrer" data-cursor="verify">
            Verify on Credly<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </article>

        <h3 className={styles.subhead}>Hackathons &amp; leadership</h3>
        <ul className={styles.achievements}>
          {achievements.map((a) => (
            <li key={a.line} data-anim="rise">
              <p className={styles.achStat}>{a.stat} <span>{a.of}</span></p>
              <p>{a.text}</p>
            </li>
          ))}
        </ul>

        <h3 className={styles.subhead}>Certificates</h3>
        <ul className={styles.certGrid}>{all.slice(0, SHOWN).map((c) => <CertCard key={c.title} c={c} />)}</ul>
        <details className="more">
          <summary className="btn btn--yellow">
            <span className="more-open">View {all.length - SHOWN} more certificates</span>
            <span className="more-close">View less</span>
          </summary>
          <ul className={styles.certGrid}>{all.slice(SHOWN).map((c) => <CertCard key={c.title} c={c} />)}</ul>
        </details>
      </div>
    </section>
  );
}
