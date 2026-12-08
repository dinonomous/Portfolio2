import { GateControls } from "./GateControls";
import styles from "./IntroGate.module.css";

// Server-rendered overlay; the page renders underneath it. A CSS animation lifts it after ~1.5s
// even if JS never loads. The inline script hides it before paint for returning visitors.
const seen = `try{if(localStorage.getItem("dn-intro"))document.getElementById("intro-gate").hidden=true}catch(e){}`;

export function IntroGate() {
  return (
    <>
      <div id="intro-gate" className={styles.gate} aria-hidden="true" suppressHydrationWarning>
        <span className={`dots ${styles.dotsA}`} />
        <span className={`dots ${styles.dotsB}`} />
        <p className={styles.name}>DINESHWAR</p>
        <span className={styles.spinner} />
        <GateControls className={styles.dive} liftClass={styles.lifted} />
      </div>
      <script dangerouslySetInnerHTML={{ __html: seen }} />
    </>
  );
}
