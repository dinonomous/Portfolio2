"use client";
import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ContactState } from "@/app/actions/contact";
import styles from "./Contact.module.css";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) form.current?.reset(); }, [state]);
  return (
    <form ref={form} action={action} className={styles.form} data-anim="rise" aria-labelledby="form-title">
      <span className={styles.formIcon} aria-hidden="true"><img src="/assets/letter-svgrepo-com.svg" alt="" width={28} height={28} /></span>
      <h3 id="form-title" className={styles.formTitle}>Drop me a line</h3>
      <label className={styles.field}>
        <span>Name</span>
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <label className={styles.field}>
        <span>Email</span>
        <input name="email" type="email" required maxLength={200} autoComplete="email" />
      </label>
      <label className={`${styles.field} ${styles.grow}`}>
        <span>Your note</span>
        <textarea name="message" required minLength={10} maxLength={5000} rows={5}
          placeholder="Role, team, or what you'd like to build" />
      </label>
      {/* Honeypot, hidden from people and screen readers. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.trap} />
      <div className={styles.formFoot}>
        <button type="submit" className="btn btn--yellow" disabled={pending} data-cursor="send">
          {pending ? "Sending…" : "Send it →"}
        </button>
        <p role="status" className={state?.ok ? styles.sent : styles.failed}>{state?.msg}</p>
      </div>
    </form>
  );
}
