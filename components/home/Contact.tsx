import { profile } from "@/content/profile";
import { CopyEmail } from "./CopyEmail";
import { ContactForm } from "./ContactForm";
import styles from "./Contact.module.css";

const more = [
  { name: "LeetCode", href: profile.links.leetcode },
  { name: "HackerRank", href: profile.links.hackerrank },
  { name: "GitHub", href: profile.links.github },
  { name: "LinkedIn", href: profile.links.linkedin },
];

function Fact({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <li className={styles.fact}>
      <span className={styles.round}><img src={icon} alt="" width={24} height={24} /></span>
      <div className={styles.factBody}>
        <h3>{title}</h3>
        {children}
      </div>
    </li>
  );
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className={`band band--black ${styles.section}`}>
      <div className="curve curve--red" aria-hidden="true" />
      <span className={`dots ${styles.dots}`} aria-hidden="true" />
      <div className="container">
        <h2 id="contact-title" className="section-title">Let&apos;s talk</h2>
        <div className={styles.grid}>
          <div className={styles.info} data-anim="rise">
            <p className={styles.status}><span className={styles.pulse} aria-hidden="true" />{profile.availability}</p>
            <p className={styles.lede}>{profile.availabilityLong} Send a note here or mail me directly.</p>
            <ul className={styles.facts}>
              <Fact icon="/assets/letter-svgrepo-com.svg" title="Email">
                <CopyEmail email={profile.email} />
              </Fact>
              <Fact icon="/assets/point-on-map-svgrepo-com.svg" title="Based in">
                <p className={styles.value}>{profile.location}</p>
              </Fact>
              <Fact icon="/assets/computer-svgrepo-com.svg" title="Elsewhere">
                <p className={styles.sites}>
                  {more.map((m) => (
                    <a key={m.name} href={m.href} target="_blank" rel="noreferrer" data-cursor="visit">{m.name}</a>
                  ))}
                </p>
              </Fact>
            </ul>
            <div className={styles.cta}>
              <a className="btn" href={profile.resumes.sde.href} download data-cursor="download">{profile.resumes.sde.label} ↓</a>
              <a className="btn" href={profile.resumes.ai.href} download data-cursor="download">{profile.resumes.ai.label} ↓</a>
            </div>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footInner}`}>
        <p>© {new Date().getFullYear()} {profile.name} · {profile.alias}</p>
        <ul className={styles.footLinks}>
          <li><a href={profile.links.instagram} target="_blank" rel="noreferrer" className={styles.footIco} data-cursor="visit">
            <img src="/assets/components/instagram.svg" alt="Instagram" width={22} height={22} /></a></li>
          <li><a href={profile.links.telegram} target="_blank" rel="noreferrer" className={styles.footIco} data-cursor="visit">
            <img src="/assets/components/telegram.svg" alt="Telegram" width={22} height={22} /></a></li>
        </ul>
      </div>
      <a href="#top" className={styles.toTop} data-cursor="scroll up" data-anim="totop">
        <img src="/assets/alt-arrow-up-svgrepo-com.svg" alt="" width={24} height={24} />
        <span className="visually-hidden">Back to top</span>
      </a>
    </footer>
  );
}
