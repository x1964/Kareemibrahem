"use client";

import { useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  Send,
  Share2,
  Sparkles,
} from "lucide-react";
import { clsx } from "clsx";
import { Container } from "@/components/ui/Container";
import { SectionKicker } from "@/components/ui/SectionKicker";
import { GlossyTile } from "@/components/ui/GlossyTile";
import { ContactForm } from "./ContactForm";
import {
  FacebookIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
} from "@/components/ui/BrandIcons";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";
import { gsap } from "@/lib/gsap";

const copyButtonCls =
  "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-300";

export function Contact() {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const emailServiceEnabled = Boolean(process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY);
  const [copied, setCopied] = useState(false);
  const isAr = locale === "ar";

  const labelCls = isAr
    ? "text-sm font-medium"
    : "font-mono text-[10px] font-semibold uppercase tracking-[0.22em]";

  const socials = [
    { href: site.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
    { href: site.github, label: "GitHub", Icon: GithubIcon },
    { href: site.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.facebook, label: "Facebook", Icon: FacebookIcon },
  ];

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const kicker = root.querySelector<HTMLElement>("[data-contact-kicker]");
      const heading = root.querySelector<HTMLElement>("[data-contact-heading]");
      const lines = gsap.utils.toArray<HTMLElement>("[data-contact-line]", root);
      const blocks = gsap.utils.toArray<HTMLElement>("[data-contact-block]", root);
      const formWrap = root.querySelector<HTMLElement>("[data-contact-form-wrap]");
      const floats = gsap.utils.toArray<HTMLElement>("[data-contact-float]", root);

      if (reduce) {
        gsap.set(
          [...lines, ...blocks, ...floats, kicker, formWrap].filter(Boolean) as Element[],
          { opacity: 1, x: 0, y: 0, yPercent: 0, rotate: 0, scale: 1, clearProps: "transform" }
        );
        return;
      }

      if (kicker) {
        gsap.fromTo(
          kicker,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: kicker, start: "top 88%", once: true },
          }
        );
      }

      gsap.fromTo(
        lines,
        { yPercent: 116, rotate: 2.5, opacity: 0 },
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.11,
          ease: "power4.out",
          scrollTrigger: { trigger: heading, start: "top 82%", once: true },
        }
      );

      blocks.forEach((block, i) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            delay: i * 0.05,
            ease: "power3.out",
            scrollTrigger: { trigger: block, start: "top 89%", once: true },
          }
        );
      });

      if (formWrap) {
        gsap.fromTo(
          formWrap,
          { opacity: 0, x: isAr ? -46 : 46, y: 22, rotate: isAr ? -1.2 : 1.2 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotate: 0,
            duration: 1.05,
            delay: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: formWrap, start: "top 86%", once: true },
          }
        );
      }

      floats.forEach((el) => {
        const speed = Number(el.dataset.speed ?? 0.5);
        gsap.to(el, {
          y: speed * -90,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.1,
          },
        });
      });
    },
    { scope: ref }
  );

  async function copyEmail() {
    const markCopied = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    };

    try {
      await navigator.clipboard.writeText(site.email);
      markCopied();
      return;
    } catch {
      // Clipboard API can be blocked (permissions, older browsers) — try the
      // legacy selection path before leaving the mailto link as the fallback.
    }

    try {
      const field = document.createElement("textarea");
      field.value = site.email;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      if (ok) markCopied();
    } catch {
      // Nothing left to do — the email link right above stays clickable.
    }
  }

  return (
    <section
      ref={ref}
      id="contact"
      className="relative isolate scroll-mt-20 overflow-hidden bg-white py-24 text-fg sm:py-32"
      aria-labelledby="contact-heading"
    >
      {/* Ambient backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line to-transparent" />
        <div className="bg-grid-fine absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_50%_50%_at_78%_25%,black,transparent)]" />
        <div className="animate-aurora absolute -start-28 top-20 size-[420px] rounded-full bg-accent/[0.06] blur-[120px]" />
        <div className="animate-aurora-rev absolute -end-24 bottom-0 size-[380px] rounded-full bg-emerald-400/[0.07] blur-[120px]" />
        <span className="pointer-events-none absolute -top-10 end-0 hidden select-none font-sans text-[19rem] font-black leading-none tracking-[-0.08em] text-fg/[0.028] lg:block">
          05
        </span>
      </div>

      {/* Drifting glossy tiles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 hidden xl:block">
        <div data-contact-float data-speed="0.6" className="absolute end-[2.5%] top-[18%]">
          <span
            className="animate-icon-bob block"
            style={{ "--bob-r": "12deg", "--bob-delay": "0.4s" } as CSSProperties}
          >
            <GlossyTile icon={Send} tone="violet" className="size-11 opacity-90" />
          </span>
        </div>
        <div data-contact-float data-speed="-0.45" className="absolute bottom-[10%] start-[2%]">
          <span
            className="animate-icon-bob block"
            style={{ "--bob-r": "-10deg", "--bob-delay": "1.4s" } as CSSProperties}
          >
            <GlossyTile icon={Sparkles} tone="amber" className="size-10 opacity-90" />
          </span>
        </div>
      </div>

      <Container className="relative z-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-14 xl:gap-20">
          {/* Contact details — first in DOM, so it sits on the right in RTL like the reference */}
          <div className="flex min-w-0 flex-col">
            <div data-contact-kicker style={{ opacity: 0 }}>
              <SectionKicker index="05" label={t.contact.eyebrow} />
            </div>

            <h2
              id="contact-heading"
              data-contact-heading
              className="mt-8 font-display text-[clamp(2.7rem,5.5vw,5.15rem)] font-bold leading-[1.12] tracking-[-0.04em] rtl:leading-[1.32]"
            >
              {t.contact.headline.map((line, i) => (
                <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
                  <span
                    data-contact-line
                    className={clsx("block will-change-transform", i === 1 && "text-accent")}
                    style={{ opacity: 0 }}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>

            {/* Email */}
            <div data-contact-block className="mt-10 border-t border-line pt-8" style={{ opacity: 0 }}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GlossyTile icon={Mail} tone="blue" className="size-9" />
                  <p className={clsx(labelCls, "text-fg-3")}>{t.contact.email}</p>
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-live="polite"
                  className={clsx(
                    copyButtonCls,
                    copied
                      ? "border-emerald-500/30 bg-emerald-50 text-emerald-700"
                      : "border-line bg-white text-fg-2 hover:border-fg/20 hover:text-fg"
                  )}
                >
                  {copied ? (
                    <Check className="size-4" aria-hidden="true" />
                  ) : (
                    <Copy className="size-4" aria-hidden="true" />
                  )}
                  {copied ? t.contact.copied : t.contact.copy}
                </button>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <a
                  href={`mailto:${site.email}`}
                  dir="ltr"
                  className="group inline-flex min-w-0 items-center gap-2.5 font-display text-[clamp(1rem,4.5vw,1.3rem)] font-bold tracking-tight text-fg transition-colors hover:text-accent xl:text-[1.6rem] 2xl:text-[1.8rem]"
                >
                  <span className="break-all">{site.email}</span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-white transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                </a>
              </div>
            </div>

            {/* Social links */}
            <div data-contact-block className="mt-8 border-t border-line pt-8" style={{ opacity: 0 }}>
              <div className="flex items-center gap-3">
                <GlossyTile icon={Share2} tone="violet" className="size-9" />
                <p className={clsx(labelCls, "text-fg-3")}>{t.contact.elsewhere}</p>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-fg-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#070c18] hover:bg-[#070c18] hover:text-white hover:shadow-[0_16px_28px_-16px_rgba(7,12,24,0.65)]"
                    >
                      <Icon className="size-4 transition-colors group-hover:text-[#9db9ff]" />
                      {label}
                      <ArrowUpRight
                        className="size-3.5 opacity-40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Availability */}
            <div
              data-contact-block
              className="relative mt-8 flex items-start gap-4 overflow-hidden rounded-[1.6rem] border border-emerald-500/15 bg-emerald-50/60 p-5 sm:p-6"
              style={{ opacity: 0 }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -end-10 -top-12 size-36 rounded-full bg-emerald-400/15 blur-3xl"
              />
              <span className="relative mt-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-[1.1rem] bg-emerald-500 text-white shadow-[0_14px_24px_-10px_rgba(16,185,129,0.8)]">
                <Sparkles className="size-5" aria-hidden="true" />
                <span className="absolute -end-1 -top-1 flex size-3">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-3 rounded-full border-2 border-emerald-50 bg-emerald-500" />
                </span>
              </span>
              <div className="relative min-w-0">
                <p className={clsx(labelCls, "text-emerald-700")}>{t.contact.openTo}</p>
                <p className="mt-1.5 text-sm font-medium leading-[1.9] text-fg sm:text-[0.95rem]">
                  {t.contact.openText}
                </p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-fg-3">
                  <MapPin className="size-3.5 text-emerald-600" aria-hidden="true" />
                  {isAr ? "مصر · عن بُعد عالميًا" : "Egypt · Remote worldwide"}
                </p>
              </div>
            </div>
          </div>

          {/* Form card */}
          <div
            data-contact-form-wrap
            className="relative min-w-0 lg:pt-2"
            style={{ opacity: 0 }}
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-white p-6 shadow-[0_40px_100px_-48px_rgba(12,18,34,0.38)] sm:p-8 lg:p-9">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent via-[#4f8cff] to-cyan-400 rtl:bg-gradient-to-l"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -end-16 -top-16 size-48 rounded-full bg-accent/[0.07] blur-3xl"
              />

              <div className="relative flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <GlossyTile icon={Send} tone="blue" className="size-10" />
                  <div>
                    <p className="font-display text-xl font-bold tracking-tight text-fg sm:text-[1.4rem]">
                      {t.contact.send}
                    </p>
                    <p className="mt-0.5 text-xs text-fg-3">
                      {isAr ? "أخبرني عن الفكرة، وسأعود إليك قريبًا." : "Tell me about the idea — I'll get back to you soon."}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden items-center gap-2 rounded-full border border-line bg-ink-2 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-fg-3 sm:inline-flex"
                >
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  {isAr ? "متاح الآن" : "Open now"}
                </span>
              </div>

              <div className="relative mt-7">
                <ContactForm emailServiceEnabled={emailServiceEnabled} />
              </div>

              <div className="relative mt-6 border-t border-line pt-5">
                <Link
                  href="/start"
                  className="group inline-flex items-center gap-2.5 text-sm font-semibold text-fg-2 transition-colors hover:text-accent"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-white transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                    <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                  {t.contact.questionnaire}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
