import { education, experience } from "@/content/profile";
import { ScrollOpen } from "./ScrollOpen";
import styles from "./Sections.module.css";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title" className="band band--red">
      <div className="curve curve--white" aria-hidden="true" />
      <div className="container">
        <h2 id="exp-title" className="section-title">Experience</h2>
        <div id="exp-stage" className={`${styles.accordion} ${styles.stage}`}>
          {experience.map((r, i) => (
            <details key={r.company} className={styles.item} open={i === 0}>
              <summary>
                <span className={styles.sumMain}>
                  <span className={styles.roleTitle}>{r.title}</span>
                  <span className={styles.company}>{r.company}</span>
                  <span className={styles.meta}>{r.period} · {r.place}</span>
                  <span className={styles.sumText}>{r.summary}</span>
                </span>
                <span className={styles.toggle} aria-hidden="true" data-toggle />
              </summary>
              <div className={styles.body} data-body>
                <ul className={styles.bullets}>
                  {r.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
                <ul className="chips" aria-label="Stack">
                  {r.stack.map((s) => <li key={s} className="chip">{s}</li>)}
                </ul>
              </div>
            </details>
          ))}
        </div>

        <ScrollOpen stage="exp-stage" />

        <h2 id="edu-title" className={styles.eduTitle}>Education</h2>
        <ul className={styles.edu} aria-labelledby="edu-title">
          {education.map((e) => (
            <li key={e.school} data-anim="rise">
              <p className={styles.eduWhen}>{e.period}</p>
              <div>
                <h3>{e.school}</h3>
                <p className={styles.meta}>{e.place}</p>
                <p>{e.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
