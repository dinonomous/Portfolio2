import styles from "./Pipeline.module.css";

// Draws a project's architecture as ordered stages. Used by the homepage lens and case studies.
export function Pipeline({ stages, label }: { stages: readonly string[]; label: string }) {
  return (
    <ol className={styles.pipeline} aria-label={label}>
      {stages.map((s, i) => (
        <li key={s}>
          <span className={styles.stage}>{s}</span>
          {i < stages.length - 1 && <span className={styles.arrow} aria-hidden="true">→</span>}
        </li>
      ))}
    </ol>
  );
}
