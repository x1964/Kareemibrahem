"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { site } from "@/lib/site";
import { submitContact } from "@/lib/contact";
import { useLocale } from "@/lib/i18n";

type Status = "idle" | "sending" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const { locale, t } = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [canMailto, setCanMailto] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const website = String(data.get("website") || "");

    if (!name || !email || !message) {
      setStatus("error");
      setError(t.form.required);
      setCanMailto(false);
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setStatus("error");
      setError(t.form.invalidEmail);
      setCanMailto(false);
      return;
    }

    setStatus("sending");
    setError("");
    setCanMailto(false);

    const result = await submitContact({
      name,
      email,
      message,
      website,
      subject:
        locale === "ar"
          ? `رسالة جديدة من ${name} — الموقع الشخصي`
          : `New message from ${name} — Portfolio`,
    });

    if (result.ok) {
      form.reset();
      setStatus("success");
      return;
    }

    setStatus("error");
    setCanMailto(true);
    setError(result.code === "rate_limited" ? t.form.rateLimited : t.form.failed);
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

      {/* Honeypot field for bots — hidden from real visitors and screen readers. */}
      <div className="contact-hp" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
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
        {status === "error" ? (
          <span className="contact-note-error" role="alert">
            {error}
            {canMailto ? (
              <>
                {" "}
                <a href={`mailto:${site.email}`} className="contact-note-link">
                  {t.form.directEmail}
                </a>
              </>
            ) : null}
          </span>
        ) : null}
        {status === "idle" ? <span>{t.form.delivered}</span> : null}
      </div>
    </form>
  );
}
