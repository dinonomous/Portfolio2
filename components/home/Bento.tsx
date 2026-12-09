import { experience, profile } from "@/content/profile";
import { work } from "@/content/work";
import styles from "./Bento.module.css";

const featured = work.filter((w) => w.featured);
const companies = experience.slice(0, 3).map((r) => r.company.replace(/\s*\(.*\)$/, ""));

export function Bento() {
  return (
    <section aria-labelledby="overview-title" className={styles.section}>
      <h2 id="overview-title" className="visually-hidden">Overview</h2>
      <div className={styles.wave} aria-hidden="true" />
      <div className={`container ${styles.bento}`}>
        <a href="#work" className={`${styles.tile} ${styles.projects}`} data-intro="tile" data-cursor="dive">
          <h3>Projects</h3>
          <span className={styles.big}>{featured.length} shipped</span>
          <p>{featured.map((w) => w.name).join(", ")}</p>
          <span className="dive">Dive</span>
          <span className={styles.orn} aria-hidden="true" />
        </a>
        <a href="#skills" className={`${styles.tile} ${styles.skills}`} data-intro="tile" data-cursor="dive">
          <h3>Skills</h3>
          <span className="dive">Dive</span>
          <span className={styles.orn} aria-hidden="true" />
        </a>
        <a href="#experience" className={`${styles.tile} ${styles.exp}`} data-intro="tile" data-cursor="dive">
          <h3>Experience</h3>
          <p>{companies.join(" · ")}</p>
          <span className="dive">Dive</span>
        </a>
        <div className={`${styles.tile} ${styles.cv}`} data-intro="tile">
          <h3>Recruiter&apos;s CV</h3>
          <div className={styles.pdfs}>
            {[profile.resumes.sde, profile.resumes.ai].map((r) => (
              <a key={r.href} href={r.href} download data-cursor="download">{r.label} ↓</a>
            ))}
          </div>
          <span className={styles.orn} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
