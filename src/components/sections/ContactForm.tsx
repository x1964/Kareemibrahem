"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Loader2, Mail, MailWarning } from "lucide-react";
import { clsx } from "clsx";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";

type Status = "idle" | "sending" | "success" | "error" | "mailto";

const inputCls =
  "w-full rounded-none border-0 border-b border-line bg-transparent px-0 pb-3 pt-2 text-base text-fg placeholder:text-fg-3/70 transition-[border-color] duration-300 focus:border-accent focus:outline-none";

export function ContactForm({ emailServiceEnabled }: { emailServiceEnabled: boolean }) {
  const { locale, t } = useLocale();
  const isAr = locale === "ar";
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

  const labelCls = isAr
    ? "mb-2 block text-xs font-medium text-fg-2"
    : "mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-fg-2";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelCls}>
            {t.form.name}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder={t.form.namePlaceholder}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className={labelCls}>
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
            placeholder="you@example.com"
            className={clsx(inputCls, "text-start rtl:text-right")}
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className={labelCls}>
          {t.form.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={4}
          placeholder={t.form.messagePlaceholder}
          className={clsx(inputCls, "resize-y")}
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="group/btn relative mt-1 flex w-full items-center justify-between gap-4 overflow-hidden rounded-full bg-[#070c18] py-2 pe-2 ps-6 text-start text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#070c18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-y-full bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-y-0 group-focus-visible/btn:translate-y-0"
        />
        <span className="relative z-10 inline-flex items-center gap-2 py-1.5">
          {status === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {status === "sending" ? t.form.sending : t.form.send}
        </span>
        <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-white text-[#070c18] transition-transform duration-500 group-hover/btn:rotate-45 rtl:group-hover/btn:-rotate-45">
          <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </span>
      </button>

      <div className="min-h-5" aria-live="polite">
        {status === "success" ? (
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600" role="status">
            <Check className="size-4" aria-hidden="true" /> {t.form.sent}
          </p>
        ) : null}
        {status === "mailto" ? (
          <p className="inline-flex items-center gap-2 text-xs font-medium text-fg-2" role="status">
            <MailWarning className="size-4" aria-hidden="true" /> {t.form.mailto}
          </p>
        ) : null}
        {status === "error" ? (
          <p className="text-xs font-semibold text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-line pt-4">
        <p className="inline-flex items-start gap-2 text-xs leading-relaxed text-fg-3">
          <Mail className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
          <span>{emailServiceEnabled ? t.form.delivered : t.form.fallback}</span>
        </p>
        <a
          href={`mailto:${site.email}`}
          className="group inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-fg-2 transition-colors hover:text-accent"
        >
          {t.form.preferEmail}
          <ArrowUpRight
            className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </form>
  );
}
