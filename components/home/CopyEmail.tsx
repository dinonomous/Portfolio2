"use client";
import { useRef, useState } from "react";
import styles from "./Contact.module.css";

export function CopyEmail({ email }: { email: string }) {
  const text = useRef<HTMLAnchorElement>(null);
  const [msg, setMsg] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setMsg("Copied");
    } catch {
      // Clipboard blocked: select the address so the visitor can copy it themselves.
      const sel = getSelection();
      if (text.current && sel) { sel.selectAllChildren(text.current); setMsg("Selected, press Ctrl+C"); }
    }
    setTimeout(() => setMsg(""), 2500);
  };
  return (
    <p className={styles.email}>
      <a ref={text} href={`mailto:${email}`} className={styles.value} data-cursor="mail">{email}</a>
      <button type="button" className={styles.copy} onClick={copy} data-cursor="copy">Copy</button>
      <span role="status" className={styles.copied}>{msg}</span>
    </p>
  );
}
