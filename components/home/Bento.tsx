import { experience, profile, proof } from "@/content/profile";
import Link from "next/link";
import { work } from "@/content/work";
import styles from "./Bento.module.css";

const featured = work.filter((w) => w.featured);
const companies = experience.slice(0, 3).map((r) => r.company.replace(/\s*\(.*\)$/, ""));

export function Bento() {
  return (
    <section aria-labelledby="overview-title" className={styles.section}>
      <h2 id="overview-title" className="visually-hidden">Overview</h2>
      <svg className={styles.wave} viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 5 Q5 0 10 5 T20 5 T30 5 T40 5 T50 5 T60 5 T70 5 T80 5 T90 5 T100 5 T110 5 T120 5 T130 5 T140 5 T150 5 T160 5 T170 5 T180 5 T190 5 T200 5" />
      </svg>
      <div className={`container ${styles.bento}`}>
        <a href="#work" className={`${styles.tile} ${styles.projects}`} data-cursor="dive">
          <h3>Projects</h3>
          <span className={styles.big}>{featured.length} shipped</span>
          <p>{featured.map((w) => w.name).join(", ")}</p>
          <span className="dive">Dive</span>
          <span className={styles.orn} aria-hidden="true" />
        </a>
        <a href="#skills" className={`${styles.tile} ${styles.skills}`} data-cursor="dive">
          <h3>Skills</h3>
          <span className="dive">Dive</span>
          <span className={styles.orn} aria-hidden="true" />
        </a>
        <a href="#experience" className={`${styles.tile} ${styles.exp}`} data-cursor="dive">
          <h3>Experience</h3>
          <p>{companies.join(" · ")}</p>
          <span className="dive">Dive</span>
        </a>
        <div className={`${styles.tile} ${styles.cv}`}>
          <h3>Recruiter&apos;s CV</h3>
          <div className={styles.pdfs}>
            {[profile.resumes.sde, profile.resumes.ai].map((r) => (
              <a key={r.href} href={r.href} download data-cursor="download">{r.label} ↓</a>
            ))}
          </div>
          <span className={styles.orn} aria-hidden="true" />
        </div>
      </div>

      <ul className={`container ${styles.proof}`} aria-label="Results">
        {proof.map((p) => (
          <li key={p.value}>
            <Link href={`/work/${p.work}`} data-cursor="visit">
              <b>{p.value}</b>
              <span>{p.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
