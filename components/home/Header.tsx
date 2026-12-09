import Link from "next/link";
import { profile } from "@/content/profile";
import { MusicToggle } from "./MusicToggle";
import styles from "./Header.module.css";

const socials = [
  { href: profile.links.github, icon: "/assets/components/github.svg", label: "GitHub", shape: styles.round },
  { href: profile.links.linkedin, icon: "/assets/components/linkedin.svg", label: "LinkedIn", shape: styles.square },
  { href: `mailto:${profile.email}`, icon: "/assets/letter-svgrepo-com.svg", label: "Email", shape: styles.round },
];

export function Header() {
  return (
    <header className={`container ${styles.header}`}>
      <span className={styles.rule} aria-hidden="true" data-intro="rule" />
      <ul className={styles.socials}>
        {socials.map((s) => (
          <li key={s.label} data-intro="icon">
            <a href={s.href} className={`${styles.ico} ${s.shape}`} data-cursor="visit"
              {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
              <img src={s.icon} alt={s.label} width={22} height={22} />
            </a>
          </li>
        ))}
      </ul>
      <nav aria-label="Primary" className={styles.nav} data-intro="icon">
        <a href="#work">Work</a>
        <a href="#experience">Experience</a>
        <Link href="/resume">Resume</Link>
      </nav>
      <div className={styles.tools} data-intro="icon">
        <button type="button" data-cmdk-trigger aria-label="Open command palette" className={styles.cmdk}>⌘K</button>
        <MusicToggle className={styles.vinyl} />
      </div>
    </header>
  );
}
