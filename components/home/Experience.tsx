import { education, experience } from "@/content/profile";
import { ExpTimeline } from "./ExpTimeline";
import styles from "./Sections.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title" className="band band--red">
      <div className="curve curve--white" aria-hidden="true" />
      <div className="container">
        <h2 id="exp-title" className="section-title">Experience</h2>
        <div id="exp-stage" className={styles.exp}>
          {/* Index rail: only shown in the pinned desktop scene (ExpTimeline.tsx). */}
          <div className={styles.rail}>
            <span className={styles.railFill} aria-hidden="true" data-fill />
            <ol aria-label="Roles">
            {experience.map((r, i) => (
              <li key={r.company}>
                <button type="button" className={styles.railBtn} data-step={i}>
                  <span className={styles.railWhen}>{r.period.split(",")[0]}</span>
                  <span className={styles.railCo}>{r.company}</span>
                </button>
              </li>
            ))}
            </ol>
          </div>
          <div className={styles.panels}>
            {experience.map((r, i) => (
              <article key={r.company} className={styles.panel} data-panel aria-labelledby={`role-${i}`}>
                <span className={styles.panelNo} aria-hidden="true">{pad(i + 1)}</span>
                <header className={styles.panelHead}>
                  <p className={styles.panelWhen}>{r.period}</p>
                  <h3 id={`role-${i}`} className={styles.roleTitle}>{r.title}</h3>
                  <p className={styles.company}>{r.company} <span className={styles.meta}>· {r.place}</span></p>
                </header>
                <p className={styles.lead}>{r.summary}</p>
                <ul className={styles.bullets}>
                  {r.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
                <ul className="chips" aria-label="Stack">
                  {r.stack.map((s) => <li key={s} className="chip">{s}</li>)}
                </ul>
              </article>
            ))}
          </div>
          {/* Fills the pinned stage below the cards on tall screens; Education slides up over it. */}
          <div className={styles.expFill} aria-hidden="true" data-fill-area>
            <span className="dots" />
            <span className="dots" />
          </div>
        </div>

        <ExpTimeline stage="exp-stage" />

        <div className={styles.eduWrap} data-edu>
        <h2 id="edu-title" className={styles.eduTitle}>Education</h2>
        <ul className={styles.edu} aria-labelledby="edu-title">
          {education.map((e) => (
            <li key={e.school} data-anim="rise">
              <p className={styles.eduWhen}>{e.period} · {e.place}</p>
              <h3>{e.school}</h3>
              <p>{e.detail}</p>
            </li>
          ))}
        </ul>
        </div>
      </div>
    </section>
  );
}
