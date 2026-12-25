"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Copy, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Container";
import { ContactForm } from "./ContactForm";
import { FacebookIcon, GithubIcon, InstagramIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";
import { clsx } from "clsx";

const socialLinkCls =
  "group inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white/75 transition-all hover:border-white/30 hover:bg-white/[0.09] hover:text-white";

export function Contact() {
  const { locale, t } = useLocale();
  const emailServiceEnabled = Boolean(process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY);
  const [copied, setCopied] = useState(false);
  const isAr = locale === "ar";

  const labelCls = isAr
    ? "text-sm font-medium"
    : "font-mono text-[10px] uppercase tracking-[0.25em]";

  function handleCardMove(event: MouseEvent<HTMLDivElement>) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — the mailto link remains the fallback.
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-20 bg-white py-20 sm:py-28" aria-labelledby="contact-heading">
      <Container>
        <div
          onMouseMove={handleCardMove}
          className="group/contact relative isolate overflow-hidden rounded-[2.5rem] bg-[#070c18] px-5 py-16 text-white sm:px-10 sm:py-20 lg:px-14"
        >
          {/* Ambient backdrop */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_15%_0%,rgba(20,92,255,0.4),transparent_60%)]" />
            <div className="animate-aurora-rev absolute -end-32 bottom-0 size-[460px] rounded-full bg-[#22d3ee]/10 blur-[130px]" />
            <div className="animate-aurora absolute -start-20 top-1/3 size-[360px] rounded-full bg-[#145cff]/15 blur-[120px]" />
            <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_75%_75%_at_40%_15%,black,transparent)]" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/contact:opacity-100"
            style={{
              background:
                "radial-gradient(480px circle at var(--mx, 50%) var(--my, 50%), rgba(125,162,255,0.12), transparent 65%)",
            }}
          />

          <div className="relative">
            <SectionHeading
              tone="dark"
              index="05"
              eyebrow={t.contact.eyebrow}
              title={t.contact.title}
            />

            <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
              <div className="flex flex-col gap-10">
                {/* Direct email */}
                <Reveal>
                  <div>
                    <p className={clsx(labelCls, "text-white/40")}>{t.contact.email}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-4">
                      <a
                        href={`mailto:${site.email}`}
                        className="group inline-flex items-center gap-3 break-all font-display text-2xl font-medium tracking-tight text-white transition-colors hover:text-[#9db9ff] sm:text-3xl"
                      >
                        {site.email}
                        <ArrowUpRight className="size-6 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                      </a>
                      <button
                        type="button"
                        onClick={copyEmail}
                        className={clsx(
                          "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                          copied
                            ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                            : "border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35 hover:text-white"
                        )}
                        aria-live="polite"
                      >
                        {copied ? (
                          <Check className="size-4" aria-hidden="true" />
                        ) : (
                          <Copy className="size-4" aria-hidden="true" />
                        )}
                        {copied ? t.contact.copied : t.contact.copy}
                      </button>
                    </div>
                  </div>
                </Reveal>

                {/* Social links */}
                <Reveal delay={0.1}>
                  <div>
                    <p className={clsx(labelCls, "text-white/40")}>{t.contact.elsewhere}</p>
                    <ul className="mt-4 flex flex-wrap gap-3">
                      {[
                        { href: site.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
                        { href: site.github, label: "GitHub", Icon: GithubIcon },
                        { href: site.instagram, label: "Instagram", Icon: InstagramIcon },
                        { href: site.facebook, label: "Facebook", Icon: FacebookIcon },
                      ].map(({ href, label, Icon }) => (
                        <li key={label}>
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={socialLinkCls}
                          >
                            <Icon className="size-4 text-white/50 transition-colors group-hover:text-[#9db9ff]" />
                            {label}
                            <ArrowUpRight className="size-3.5 text-white/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#9db9ff] rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>

                {/* Open-to card */}
                <Reveal delay={0.2}>
                  <div className="flex items-start gap-4 rounded-2xl border border-[#8fb0ff]/20 bg-[#8fb0ff]/[0.07] p-5">
                    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#8fb0ff]/15 text-[#9db9ff]">
                      <Sparkles className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className={clsx(labelCls, "text-[#9db9ff]")}>{t.contact.openTo}</p>
                      <p className="mt-2 text-sm leading-relaxed text-white/65">
                        {t.contact.openText}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </div>

              {/* Form card */}
              <Reveal delay={0.15}>
                <div className="rounded-[1.75rem] bg-white p-6 text-fg shadow-[0_35px_90px_-30px_rgba(0,0,0,0.65)] sm:p-8">
                  <p className={clsx(labelCls, "mb-6 text-fg-3")}>{t.contact.send}</p>
                  <ContactForm emailServiceEnabled={emailServiceEnabled} />
                  <div className="mt-6 border-t border-line pt-5">
                    <Link
                      href="/start"
                      className="group inline-flex items-center gap-2 text-sm font-medium text-fg-2 transition-colors hover:text-accent"
                    >
                      {isAr ? "أو املأ استبيان سريع عن مشروعك" : "Or take the quick project questionnaire"}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
