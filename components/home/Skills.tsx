import { skills } from "@/content/profile";
import styles from "./Sections.module.css";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="band band--yellow">
      <div className="curve curve--blue" aria-hidden="true" />
      <div className="container">
        <h2 id="skills-title" className="section-title">Skills</h2>
        <dl className={styles.sheet}>
          {skills.map((g) => (
            <div key={g.group} className={styles.row} data-anim="rise">
              <dt>{g.group}</dt>
              <dd>
                <ul className={styles.tags}>
                  {g.items.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
