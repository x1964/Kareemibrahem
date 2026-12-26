"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowUp, ArrowUpRight, Download, MapPin } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { site, navLinks } from "@/lib/site";
import { scrollToHash } from "@/lib/scroll";
import { projects } from "@/data/projects";
import { FacebookIcon, GithubIcon, InstagramIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { Container } from "@/components/ui/Container";
import { CurrentYear } from "@/components/ui/CurrentYear";
import { useLocale } from "@/lib/i18n";

const socialIconCls =
  "inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/60 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9db9ff]/50 hover:bg-[#145cff]/15 hover:text-white";

const footerLinkCls =
  "relative inline-flex w-fit items-center text-sm text-white/60 transition-colors duration-300 after:absolute after:-bottom-1 after:start-0 after:h-px after:w-0 after:bg-[#7da2ff] after:transition-[width] after:duration-300 hover:text-white hover:after:w-full";

export function Footer() {
  const { locale, t } = useLocale();
  const isAr = locale === "ar";
  const footerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mark = footerRef.current?.querySelector<HTMLElement>("[data-footer-mark]");
      if (!mark) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(mark, { opacity: 1 });
        return;
      }
      gsap.fromTo(
        mark,
        { yPercent: 55, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.3,
          ease: "power4.out",
          scrollTrigger: { trigger: mark.parentElement, start: "top 96%", once: true },
        }
      );
    },
    { scope: footerRef }
  );

  const labelCls = isAr
    ? "text-xs font-medium text-white/40"
    : "font-mono text-[11px] uppercase tracking-[0.25em] text-white/40";

  const socials = [
    { href: site.github, label: "GitHub", Icon: GithubIcon },
    { href: site.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
    { href: `mailto:${site.email}`, label: isAr ? "أرسل بريدًا" : "Send email", Icon: ArrowUpRight },
    { href: site.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.facebook, label: "Facebook", Icon: FacebookIcon },
  ];

  return (
    <footer
      ref={footerRef}
      className="relative isolate overflow-hidden border-t border-white/10 bg-[#070c18] text-white"
    >
      {/* Ambient backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_65%_100%_at_50%_0%,rgba(20,92,255,0.2),transparent_70%)]" />
        <div className="bg-grid-dark absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_85%_65%_at_50%_0%,black,transparent)]" />
        <div className="animate-aurora absolute -bottom-52 start-1/2 size-[560px] -translate-x-1/2 rounded-full bg-[#145cff]/10 blur-[140px] rtl:translate-x-1/2" />
        <div className="animate-aurora-rev absolute -end-24 top-24 size-[320px] rounded-full bg-[#22d3ee]/[0.07] blur-[110px]" />
      </div>

      <Container className="relative pb-8 pt-16 sm:pb-10 sm:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:gap-x-8 md:gap-y-14 lg:grid-cols-[minmax(0,1.82fr)_minmax(0,0.72fr)_minmax(0,0.82fr)_minmax(0,1.3fr)] lg:gap-x-8 xl:gap-x-10">
          {/* Brand */}
          <div className="col-span-2 min-w-0 md:col-span-1 md:col-start-1 md:row-start-1 lg:col-start-1">
            <p className={labelCls}>{isAr ? "ملف الأعمال" : "Portfolio"}</p>
            <div className="mt-3 font-display text-[clamp(1.75rem,9vw,2.25rem)] font-medium leading-[1.15] tracking-tight text-white xl:text-5xl">
              {isAr ? (
                <>
                  كريم <span className="text-[#7da2ff]">إبراهيم</span>
                </>
              ) : (
                <>
                  KAREEM<span className="text-[#7da2ff]">.</span>IBRAHEM
                </>
              )}
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              {isAr
                ? "مطور متكامل يبني تطبيقات ويب حديثة ومنتجات SaaS وتجارب مدعومة بالذكاء الاصطناعي."
                : site.description}
            </p>

            {/* Availability pill */}
            <span className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3.5 py-2 text-xs font-medium text-emerald-100/90">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              {t.hero.available}
            </span>

            {/* Socials */}
            <ul className="mt-7 flex flex-wrap items-center gap-2.5">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                    aria-label={label}
                    className={socialIconCls}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigate */}
          <nav aria-label={t.footer.navigate} className="md:col-start-1 md:row-start-2 lg:col-start-2 lg:row-start-1">
            <p className={labelCls}>{t.footer.navigate}</p>
            <ul className="mt-6 space-y-3.5">
              {navLinks.map((link, i) => (
                <li key={link.href}>
                  <Link href={link.href.startsWith("/") ? link.href : `/${link.href}`} className={footerLinkCls}>
                    {[t.nav.work, t.nav.about, t.nav.expertise, t.nav.contact][i]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Selected work */}
          <nav aria-label={t.footer.work} className="md:col-start-2 md:row-start-2 lg:col-start-3 lg:row-start-1">
            <p className={labelCls}>{t.footer.work}</p>
            <ul className="mt-6 space-y-3.5">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`} className={footerLinkCls}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="col-span-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1 lg:col-start-4 lg:row-start-1">
            <p className={labelCls}>{t.footer.contact}</p>
            <ul className="mt-6 space-y-4 text-sm">
              <li>
                <a
                  href={`mailto:${site.email}`}
                  dir="ltr"
                  className="inline-block whitespace-nowrap font-sans text-white/80 underline decoration-white/15 underline-offset-4 transition-colors hover:text-white hover:decoration-[#7da2ff]"
                >
                  {site.email}
                </a>
              </li>
              <li className="flex items-center gap-2 whitespace-nowrap text-white/60">
                <MapPin className="size-4 shrink-0 text-[#7da2ff]" aria-hidden="true" />
                {isAr ? "مصر · عن بُعد عالميًا" : "Egypt · Remote worldwide"}
              </li>
            </ul>
            <a
              href={site.cvPath}
              download="Kareem-Ibrahem-CV.pdf"
              className="mt-6 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white/80 transition-all duration-300 hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
            >
              <Download className="size-3.5" aria-hidden="true" />
              {isAr ? "تحميل السيرة الذاتية" : "Download CV"}
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-start gap-5 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-white/45">
            <span dir="ltr" className="font-mono">
              © <CurrentYear />
            </span>
            <span>{isAr ? "كريم إبراهيم" : site.name}</span>
            <span className="text-white/20" aria-hidden="true">
              ·
            </span>
            <span>{t.footer.rights}</span>
          </p>
          <button
            type="button"
            onClick={() => scrollToHash("#top")}
            aria-label={isAr ? "العودة إلى أعلى الصفحة" : "Back to top of page"}
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-white/60 transition-all duration-300 hover:border-white/30 hover:bg-white/[0.07] hover:text-white"
          >
            {t.footer.top}
            <ArrowUp className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
          </button>
        </div>

        {/* Giant signature wordmark */}
        <div className="pointer-events-none mt-12 select-none overflow-hidden sm:mt-16" aria-hidden="true">
          <div
            data-footer-mark
            style={{ opacity: 0 }}
            className={
              isAr
                ? "footer-wordmark whitespace-nowrap text-center font-display text-[clamp(2.25rem,15vw,12rem)] font-medium leading-[0.95] tracking-[-0.02em]"
                : "footer-wordmark whitespace-nowrap text-center font-display text-[clamp(2rem,10vw,8.5rem)] font-medium leading-[0.95] tracking-[-0.02em]"
            }
          >
            {isAr ? "كريم إبراهيم" : "KAREEM IBRAHEM"}
          </div>
        </div>
      </Container>
    </footer>
  );
}
