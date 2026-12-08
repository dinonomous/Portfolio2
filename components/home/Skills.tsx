import { skills } from "@/content/profile";
import styles from "./Sections.module.css";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="band band--yellow">
      <div className="wave" style={{ "--wave": "var(--blue)" } as React.CSSProperties} aria-hidden="true" />
      <div className="container">
        <h2 id="skills-title" className="section-title">Skills</h2>
        <ul className={styles.skillGrid}>
          {skills.map((g) => (
            <li key={g.group} className={`reveal ${styles.skillCard}`}>
              <h3>{g.group}</h3>
              <ul className="chips">
                {g.items.map((s) => <li key={s} className="chip">{s}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
