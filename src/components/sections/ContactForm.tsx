"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Loader2, MailWarning } from "lucide-react";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";

type Status = "idle" | "sending" | "success" | "error" | "mailto";

export function ContactForm({ emailServiceEnabled }: { emailServiceEnabled: boolean }) {
  const { t } = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      setStatus("error");
      setError(t.form.required);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setError(t.form.invalidEmail);
      return;
    }

    if (!emailServiceEnabled) {
      // Fallback: open the visitor's mail client with a prefilled message.
      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
      setStatus("mailto");
      return;
    }

    setStatus("sending");
    setError("");
    try {
      const formData = new FormData();
      formData.append("access_key", process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? "");
      formData.append("subject", `Portfolio inquiry from ${name}`);
      formData.append("from_name", name);
      formData.append("email", email);
      formData.append("message", message);

      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
      if (!res.ok || !data?.success) throw new Error("Request failed");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
      setError(t.form.failed);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="contact-form">
      <div className="contact-field">
        <label htmlFor="contact-name" className="contact-label">
          {t.form.name}
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          placeholder={t.form.namePlaceholder}
          className="contact-input"
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-email" className="contact-label">
          {t.form.email}
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          dir="ltr"
          placeholder="you@company.com"
          className="contact-input contact-input-ltr"
        />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-message" className="contact-label">
          {t.form.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={2}
          placeholder={t.form.messagePlaceholder}
          className="contact-input contact-textarea"
        />
      </div>

      <button type="submit" disabled={status === "sending"} className="contact-submit">
        <span className="contact-submit-label">
          {status === "sending" ? (
            <Loader2 className="contact-submit-spinner" aria-hidden="true" />
          ) : null}
          {status === "sending" ? t.form.sending : t.form.send}
        </span>
        <ArrowUpRight className="contact-submit-arrow" strokeWidth={2.2} aria-hidden="true" />
      </button>

      <div className="contact-note" aria-live="polite">
        {status === "success" ? (
          <span className="contact-note-success" role="status">
            <Check aria-hidden="true" />
            {t.form.sent}
          </span>
        ) : null}
        {status === "mailto" ? (
          <span className="contact-note-mailto" role="status">
            <MailWarning aria-hidden="true" />
            {t.form.mailto}
          </span>
        ) : null}
        {status === "error" ? (
          <span className="contact-note-error" role="alert">
            {error}
          </span>
        ) : null}
        {status === "idle" ? (
          <span>{emailServiceEnabled ? t.form.delivered : t.form.fallback}</span>
        ) : null}
      </div>
    </form>
  );
}
