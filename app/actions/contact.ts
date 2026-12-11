"use server";
import { profile } from "@/content/profile";

export type ContactState = { ok: boolean; msg: string } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sends the contact form to the inbox through Resend's REST API (no SDK needed).
// Env: RESEND_API_KEY (required), CONTACT_TO (defaults to profile.email),
// CONTACT_FROM (defaults to Resend's test sender, which can only mail the Resend account owner).
export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  if (get("company")) return { ok: true, msg: "Thanks, message sent." }; // honeypot: bots fill it, people never see it
  const name = get("name"), email = get("email"), message = get("message");
  if (!name || name.length > 100) return { ok: false, msg: "Please add your name." };
  if (!EMAIL.test(email) || email.length > 200) return { ok: false, msg: "That email doesn't look right." };
  if (message.length < 10 || message.length > 5000) return { ok: false, msg: "Message should be 10 to 5,000 characters." };

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("contact: RESEND_API_KEY is not set");
    return { ok: false, msg: `Mail isn't set up yet. Write to ${profile.email} directly.` };
  }
  // ponytail: no rate limit beyond the honeypot; add one (e.g. Upstash, Vercel firewall) if spam shows up.
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || profile.email],
      reply_to: email,
      subject: `Portfolio: message from ${name.replace(/[\r\n]+/g, " ")}`,
      text: `${message}\n\n— ${name} <${email}>`,
    }),
  }).catch(() => null);
  if (!res?.ok) {
    console.error("contact: Resend failed", res?.status, await res?.text().catch(() => ""));
    return { ok: false, msg: `Couldn't send right now. Write to ${profile.email} directly.` };
  }
  return { ok: true, msg: "Thanks, message sent. I'll reply by email." };
}
