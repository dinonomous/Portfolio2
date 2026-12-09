"use client";
import { gsap, MOTION } from "@/lib/gsap";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { profile } from "@/content/profile";
import s from "./CommandPalette.module.css";

type Cmd = { id: string; group: string; label: string; run: () => void };

// projects come in as a prop so the client bundle never carries the case-study bodies from content/work.ts
export function CommandPalette({ projects }: { projects: { slug: string; name: string }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = (from: Element | null) => {
      const d = dialog.current;
      if (!d || d.open) return;
      trigger.current = from instanceof HTMLElement ? from : null;
      d.showModal();
      setOpen(true);
      if (matchMedia(MOTION).matches) gsap.fromTo(d, { autoAlpha: 0, x: -6, y: -6, scale: 0.98 }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.22, ease: "back.out(2)", clearProps: "all" });
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else show(document.activeElement);
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = (e.target as Element | null)?.closest?.("[data-cmdk-trigger]");
      if (t) {
        e.preventDefault();
        show(t);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-label="Command palette"
      onClose={() => {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      {open && <Palette projects={projects} close={() => dialog.current?.close()} />}
    </dialog>
  );
}

function Palette({ projects, close }: { projects: { slug: string; name: string }[]; close: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [note, setNote] = useState("");
  const list = useRef<HTMLUListElement>(null);

  const go = (href: string) => () => {
    close();
    router.push(href);
  };
  const ext = (href: string) => () => {
    close();
    window.open(href, "_blank", "noopener");
  };
  const download = (href: string) => () => {
    const a = document.createElement("a");
    a.href = href;
    a.download = "";
    a.click();
    close();
  };

  const cmds: Cmd[] = [
    ...(
      [
        ["work", "Work"],
        ["skills", "Skills"],
        ["certifications", "Certifications"],
        ["experience", "Experience"],
        ["contact", "Contact"],
      ] as const
    ).map(([id, label]) => ({ id: `sec-${id}`, group: "Section", label, run: go(`/#${id}`) })),
    ...projects.flatMap((p) => [
      { id: `work-${p.slug}`, group: "Case study", label: p.name, run: go(`/work/${p.slug}`) },
      { id: `present-${p.slug}`, group: "Interview mode", label: `${p.name}: interview mode`, run: go(`/work/${p.slug}/present`) },
    ]),
    { id: "resume", group: "Résumé", label: "Résumé page", run: go("/resume") },
    { id: "dl-sde", group: "Résumé", label: `Download ${profile.resumes.sde.label}`, run: download(profile.resumes.sde.href) },
    { id: "dl-ai", group: "Résumé", label: `Download ${profile.resumes.ai.label}`, run: download(profile.resumes.ai.href) },
    {
      id: "email",
      group: "Contact",
      label: "Copy email",
      run: () =>
        Promise.resolve()
          .then(() => navigator.clipboard.writeText(profile.email))
          .then(() => setNote(`Copied ${profile.email}`))
          .catch(() => setNote(`Couldn't copy. Email: ${profile.email}`)),
    },
    { id: "github", group: "Elsewhere", label: "GitHub", run: ext(profile.links.github) },
    { id: "linkedin", group: "Elsewhere", label: "LinkedIn", run: ext(profile.links.linkedin) },
  ];

  const needle = q.trim().toLowerCase();
  const shown = needle ? cmds.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(needle)) : cmds;
  const cur = Math.min(active, Math.max(shown.length - 1, 0));
  const optId = (c: Cmd) => `cmdk-${c.id}`;

  useEffect(() => {
    list.current?.children[cur]?.scrollIntoView({ block: "nearest" });
  }, [cur]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (shown.length) setActive((cur + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length);
    } else if (e.key === "Enter" && shown[cur]) {
      e.preventDefault();
      shown[cur].run();
    }
  };

  return (
    <div className={s.panel}>
      <label htmlFor="cmdk-input" className="visually-hidden">Search pages and actions</label>
      <input
        id="cmdk-input"
        className={s.input}
        role="combobox"
        aria-expanded="true"
        aria-controls="cmdk-list"
        aria-autocomplete="list"
        aria-activedescendant={shown[cur] ? optId(shown[cur]) : undefined}
        placeholder="Jump to…"
        autoComplete="off"
        spellCheck={false}
        autoFocus
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setNote("");
        }}
        onKeyDown={onKeyDown}
      />
      <ul id="cmdk-list" ref={list} role="listbox" aria-label="Results" className={s.list}>
        {shown.map((c, i) => (
          <li
            key={c.id}
            id={optId(c)}
            role="option"
            aria-selected={i === cur}
            className={s.option}
            onMouseMove={() => i !== cur && setActive(i)}
            onClick={c.run}
          >
            <span className={s.label}>{c.label}</span>
            <span className={s.group}>{c.group}</span>
          </li>
        ))}
      </ul>
      {!shown.length && <p className={s.empty}>Nothing here. Try “resume” or a project name.</p>}
      <p className={s.foot} role="status">
        {note || "↑↓ to move · Enter to run · Esc to close"}
      </p>
    </div>
  );
}
