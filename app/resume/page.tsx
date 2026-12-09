import type { Metadata } from "next";
import Link from "next/link";
import { achievements, education, experience, featuredCert, profile, skills } from "@/content/profile";
import { work } from "@/content/work";
import s from "./resume.module.css";

export const metadata: Metadata = {
  title: "Résumé",
  description: `${profile.name}: ${profile.role}. Experience, projects, skills and education, with SDE and AI résumé PDFs.`,
  alternates: { canonical: "/resume" },
};

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 className={s.h2}>
      <a href={`#${id}`} className={s.anchor}>
        {children}
        <span className={s.hash} aria-hidden="true">#</span>
      </a>
    </h2>
  );
}

const links = [
  { label: "GitHub", href: profile.links.github },
  { label: "LinkedIn", href: profile.links.linkedin },
  { label: "LeetCode", href: profile.links.leetcode },
  { label: "HackerRank", href: profile.links.hackerrank },
];

export default function ResumePage() {
  return (
    <main id="main" className={s.page}>
      <div className="container">
        <Link href="/" className={`dive ${s.back}`}>Back home</Link>

        <header className={s.head}>
          <h1 className={s.name}>{profile.name}</h1>
          <p className={s.role}>{profile.role}</p>
          <p className={s.sticker}>{profile.availabilityLong}</p>
          <ul className={s.meta}>
            <li>{profile.location}</li>
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><a href={profile.site}>dineshwar.me</a></li>
            {links.map((l) => (
              <li key={l.href}><a href={l.href} rel="me noopener">{l.label}</a></li>
            ))}
          </ul>
          <div className={s.downloads}>
            {(["sde", "ai"] as const).map((k) => (
              <div key={k} className={s.dl}>
                <a className={`btn ${k === "sde" ? "btn--yellow" : ""} ${s.big}`} href={profile.resumes[k].href} download>
                  Download {profile.resumes[k].label}
                </a>
                <a className={s.open} href={profile.resumes[k].href} target="_blank" rel="noopener">
                  Open PDF<span className="visually-hidden"> ({profile.resumes[k].label}, new tab)</span>
                </a>
              </div>
            ))}
          </div>
        </header>

        <section id="experience" className={s.section} aria-labelledby="experience-h">
          <H2 id="experience"><span id="experience-h">Experience</span></H2>
          {experience.map((r) => (
            <article key={r.company} className={s.item}>
              <div className={s.itemHead}>
                <h3 className={s.h3}>{r.title} · {r.company}</h3>
                <p className={s.when}>{r.period} · {r.place}</p>
              </div>
              <ul className={s.bullets}>
                {r.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
              <ul className={`chips ${s.stack}`} aria-label="Stack">
                {r.stack.map((t) => <li key={t} className="chip">{t}</li>)}
              </ul>
            </article>
          ))}
        </section>

        <section id="projects" className={s.section} aria-labelledby="projects-h">
          <H2 id="projects"><span id="projects-h">Projects</span></H2>
          <div className={s.grid}>
            {work.map((w) => (
              <article key={w.slug} className={s.card}>
                <p className={s.kind}>{w.kind}</p>
                <h3 className={s.h3}>
                  <Link href={`/work/${w.slug}`}>{w.name}</Link>
                </h3>
                <p>{w.tagline}</p>
                {w.metrics.length > 0 && (
                  <dl className={s.metrics}>
                    {w.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <Link href={`/work/${w.slug}`} className={`dive ${s.more}`}>
                  Case study<span className="visually-hidden">: {w.name}</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className={s.section} aria-labelledby="skills-h">
          <H2 id="skills"><span id="skills-h">Skills</span></H2>
          <dl className={s.skills}>
            {skills.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>{g.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="education" className={s.section} aria-labelledby="education-h">
          <H2 id="education"><span id="education-h">Education</span></H2>
          {education.map((e) => (
            <article key={e.school} className={s.item}>
              <div className={s.itemHead}>
                <h3 className={s.h3}>{e.school}</h3>
                <p className={s.when}>{e.period} · {e.place}</p>
              </div>
              <p>{e.detail}</p>
            </article>
          ))}
        </section>

        <section id="certification" className={s.section} aria-labelledby="certification-h">
          <H2 id="certification"><span id="certification-h">Certification</span></H2>
          <article className={s.item}>
            <div className={s.itemHead}>
              <h3 className={s.h3}>{featuredCert.title}</h3>
              <p className={s.when}>{featuredCert.issuer} · {featuredCert.period}</p>
            </div>
            <a className={s.open} href={featuredCert.verify} target="_blank" rel="noopener">
              Verify on Credly<span className="visually-hidden"> (new tab)</span>
            </a>
          </article>
        </section>

        <section id="achievements" className={s.section} aria-labelledby="achievements-h">
          <H2 id="achievements"><span id="achievements-h">Achievements</span></H2>
          <ul className={s.bullets}>
            {achievements.map((a) => <li key={a.line}>{a.line}</li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}
