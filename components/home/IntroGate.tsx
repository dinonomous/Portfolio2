import { GateControls } from "./GateControls";
import styles from "./IntroGate.module.css";

// Server-rendered overlay; the page renders underneath it. GSAP lifts it (GateControls); a CSS
// animation lifts it anyway if JS never loads. The inline script hides it before paint for returning visitors.
const seen = `try{if(localStorage.getItem("dn-intro"))document.getElementById("intro-gate").hidden=true}catch(e){}`;

export function IntroGate() {
  return (
    <>
      <div id="intro-gate" className={styles.gate} aria-hidden="true" suppressHydrationWarning>
        <span className={`dots ${styles.dotsA}`} data-spin />
        <span className={`dots ${styles.dotsB}`} data-spin />
        <p className={styles.name}>DINESHWAR</p>
        <span className={styles.spinner} data-spin />
        <GateControls className={styles.dive} />
      </div>
      <script dangerouslySetInnerHTML={{ __html: seen }} />
    </>
  );
}
