"use client";

import { useRef, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import {
  Braces,
  Code2,
  GraduationCap,
  Languages,
  Layers,
  MapPin,
  Quote,
  Rocket,
  Sparkles,
} from "lucide-react";
import { clsx } from "clsx";
import { Container } from "@/components/ui/Container";
import { SectionKicker } from "@/components/ui/SectionKicker";
import { GlossyTile, type TileTone } from "@/components/ui/GlossyTile";
import { gsap } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";

const chapterIcons = [Code2, Layers, Sparkles] as const;
const chapterTones: TileTone[] = ["blue", "violet", "emerald"];

const factMeta: { icon: typeof MapPin; tone: TileTone }[] = [
  { icon: MapPin, tone: "blue" },
  { icon: Layers, tone: "violet" },
  { icon: GraduationCap, tone: "cyan" },
  { icon: Languages, tone: "emerald" },
];

const floatTiles = [
  {
    icon: Braces,
    tone: "violet" as TileTone,
    position: "end-[3%] top-[17%]",
    size: "size-12",
    rotate: "13deg",
    speed: "0.7",
    delay: "0.2s",
  },
  {
    icon: Sparkles,
    tone: "amber" as TileTone,
    position: "start-[2.5%] top-[47%]",
    size: "size-10",
    rotate: "-12deg",
    speed: "-0.5",
    delay: "1.1s",
  },
  {
    icon: Rocket,
    tone: "cyan" as TileTone,
    position: "end-[2%] bottom-[9%]",
    size: "size-11",
    rotate: "9deg",
    speed: "0.45",
    delay: "1.8s",
  },
] as const;

function bobStyle(rotate: string, delay: string) {
  return { "--bob-r": rotate, "--bob-delay": delay } as CSSProperties;
}

export function About() {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const isAr = locale === "ar";

  const facts = [
    { ...factMeta[0], label: t.about.facts.location, value: t.about.values[0] },
    { ...factMeta[1], label: t.about.facts.focus, value: t.about.values[1] },
    { ...factMeta[2], label: t.about.facts.education, value: t.about.values[2] },
    { ...factMeta[3], label: t.about.facts.languages, value: t.about.values[3] },
  ];

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lines = gsap.utils.toArray<HTMLElement>("[data-about-line]", root);
      const tiles = gsap.utils.toArray<HTMLElement>("[data-about-headline] .glossy-tile", root);
      const chapters = gsap.utils.toArray<HTMLElement>("[data-about-chapter]", root);
      const factsEls = gsap.utils.toArray<HTMLElement>("[data-about-fact]", root);
      const kicker = root.querySelector<HTMLElement>("[data-about-kicker]");
      const quote = root.querySelector<HTMLElement>("[data-about-quote]");
      const floats = gsap.utils.toArray<HTMLElement>("[data-about-float]", root);

      if (reduce) {
        gsap.set([...lines, ...tiles, ...chapters, ...factsEls, ...floats, kicker, quote].filter(Boolean), {
          opacity: 1,
          y: 0,
          yPercent: 0,
          scale: 1,
          rotate: 0,
          clearProps: "transform",
        });
        return;
      }

      const headline = root.querySelector<HTMLElement>("[data-about-headline]");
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

      // Masked line-by-line headline reveal, then the inline icon sticker pops in.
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
          scrollTrigger: { trigger: headline, start: "top 82%", once: true },
        }
      );
      gsap.fromTo(
        tiles,
        { scale: 0.35, rotate: -28, opacity: 0 },
        {
          scale: 1,
          rotate: 0,
          opacity: 1,
          duration: 0.85,
          delay: 0.42,
          stagger: 0.12,
          ease: "back.out(1.8)",
          scrollTrigger: { trigger: headline, start: "top 82%", once: true },
        }
      );

      // Narrative chapters rise in one by one as the reader moves down the column.
      chapters.forEach((chapter, i) => {
        gsap.fromTo(
          chapter,
          { opacity: 0, y: 34 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            delay: (i % 2) * 0.04,
            ease: "power3.out",
            scrollTrigger: { trigger: chapter, start: "top 86%", once: true },
          }
        );
      });

      // Fact grid settles with a tiny alternating tilt for a tactile, sticker-like entry.
      factsEls.forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 28, rotate: i % 2 === 0 ? -2.5 : 2.5, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            rotate: 0,
            scale: 1,
            duration: 0.85,
            delay: 0.06 * i,
            ease: "back.out(1.45)",
            scrollTrigger: { trigger: card, start: "top 90%", once: true },
          }
        );
      });

      if (quote) {
        gsap.fromTo(
          quote,
          { opacity: 0, y: 34, scale: 0.965 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: quote, start: "top 88%", once: true },
          }
        );
      }

      // Background tiles drift at different speeds while the section scrolls past.
      floats.forEach((el) => {
        const speed = Number(el.dataset.speed ?? 0.5);
        gsap.to(el, {
          y: speed * -110,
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

  const labelCls = isAr
    ? "text-sm font-medium"
    : "font-mono text-[10px] font-semibold uppercase tracking-[0.22em]";

  return (
    <section
      ref={ref}
      id="about"
      className="relative isolate scroll-mt-20 overflow-x-clip bg-white py-24 text-fg sm:py-32"
      aria-labelledby="about-heading"
    >
      {/* Ambient backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line to-transparent" />
        <div className="bg-grid-fine absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_55%_45%_at_78%_12%,black,transparent)]" />
        <div className="animate-aurora absolute -start-32 top-32 size-[420px] rounded-full bg-accent/[0.06] blur-[120px]" />
        <div className="animate-aurora-rev absolute -end-24 bottom-10 size-[360px] rounded-full bg-cyan-400/[0.07] blur-[110px]" />
        <span className="pointer-events-none absolute -top-10 end-0 hidden select-none font-sans text-[19rem] font-black leading-none tracking-[-0.08em] text-fg/[0.028] lg:block">
          01
        </span>
      </div>

      {/* Drifting glossy tiles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 hidden xl:block">
        {floatTiles.map((tile, i) => (
          <div
            key={i}
            data-about-float
            data-speed={tile.speed}
            className={clsx("absolute", tile.position)}
          >
            <span className="animate-icon-bob block" style={bobStyle(tile.rotate, tile.delay)}>
              <GlossyTile icon={tile.icon} tone={tile.tone} className={clsx(tile.size, "opacity-90")} />
            </span>
          </div>
        ))}
      </div>

      <Container className="relative z-10">
        {/* Kicker */}
        <div data-about-kicker className="flex flex-wrap items-center justify-between gap-4">
          <SectionKicker index="01" label={t.about.eyebrow} className="min-w-[220px] flex-1" />
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-4 py-2 text-xs font-medium text-fg-2 shadow-[0_8px_24px_-18px_rgba(12,18,34,0.35)] backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {t.about.since}
          </span>
        </div>

        {/* Statement headline */}
        <h2
          id="about-heading"
          data-about-headline
          className="mt-8 max-w-5xl font-display text-[clamp(2.7rem,7.2vw,6.3rem)] font-bold leading-[1.12] tracking-[-0.04em] text-fg rtl:leading-[1.3] sm:mt-10"
        >
          {t.about.headline.map((line, i) => (
            <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <span
                data-about-line
                className="flex flex-wrap items-center gap-x-3 gap-y-2 will-change-transform sm:gap-x-5"
                style={{ opacity: 0 }}
              >
                <span className={clsx(i === 2 && "text-accent")}>{line}</span>
                {i === 1 ? (
                  <GlossyTile
                    icon={Sparkles}
                    tone="blue"
                    className="size-[0.72em] shrink-0 -rotate-6"
                  />
                ) : null}
              </span>
            </span>
          ))}
        </h2>

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-14 xl:gap-20">
          {/* Narrative chapters */}
          <ol className="relative">
            {t.about.paragraphs.map((paragraph, i) => {
              const Icon = chapterIcons[i];
              return (
                <li
                  key={i}
                  data-about-chapter
                  className="group relative grid grid-cols-[auto_minmax(0,1fr)] gap-5 border-t border-line py-8 first:border-t-0 first:pt-0 sm:gap-7 sm:py-10"
                >
                  <div className="flex flex-col items-center gap-3">
                    <span
                      className={clsx(
                        "inline-flex size-8 items-center justify-center rounded-full border font-mono text-[10px] font-bold transition-colors duration-300",
                        i === 0
                          ? "border-accent/25 bg-accent text-white"
                          : "border-line bg-white text-fg-3 group-hover:border-accent/30 group-hover:text-accent"
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="w-px flex-1 bg-gradient-to-b from-line to-transparent"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <GlossyTile
                        icon={Icon}
                        tone={chapterTones[i]}
                        className="size-10 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105 sm:size-11"
                      />
                      <span
                        className={clsx(
                          "font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-fg-3",
                          isAr && "text-sm"
                        )}
                      >
                        {t.about.chapters[i]}
                      </span>
                    </div>
                    <p
                      className={clsx(
                        "mt-5",
                        i === 0
                          ? "text-xl font-medium leading-[1.85] text-fg sm:text-[1.5rem] sm:leading-[1.8]"
                          : "text-base leading-[1.95] text-fg-2 sm:text-[1.07rem]"
                      )}
                    >
                      {paragraph}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Fact deck + quote */}
          <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4">
              {facts.map((fact, i) => (
                <div
                  key={fact.label}
                  data-about-fact
                  className="about-fact group relative h-full overflow-hidden rounded-[1.75rem] border border-line bg-white/85 p-5 backdrop-blur transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1.5 hover:border-accent/25 hover:shadow-[0_28px_55px_-30px_rgba(20,92,255,0.4)] sm:p-6"
                  style={{ opacity: 0 }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -end-8 -top-8 size-28 rounded-full bg-accent/[0.06] blur-2xl transition-colors duration-500 group-hover:bg-accent/15"
                  />
                  <GlossyTile
                    icon={fact.icon}
                    tone={fact.tone}
                    className="size-11 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:size-12"
                  />
                  <p className={clsx(labelCls, "relative mt-5 text-fg-3")}>{fact.label}</p>
                  <p className="relative mt-1.5 text-[0.95rem] font-semibold leading-[1.8] text-fg">
                    {fact.value}
                  </p>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-4 end-5 font-mono text-[10px] font-semibold text-fg-3/50"
                  >
                    0{i + 1}
                  </span>
                </div>
              ))}
            </div>

            <div
              data-about-quote
              className="relative overflow-hidden rounded-[1.9rem] bg-[#070c18] p-7 text-white shadow-[0_34px_80px_-34px_rgba(7,12,24,0.65)] sm:p-8"
              style={{ opacity: 0 }}
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_10%_0%,rgba(20,92,255,0.38),transparent_65%)]" />
                <div className="animate-aurora-rev absolute -end-16 bottom-0 size-48 rounded-full bg-[#22d3ee]/15 blur-[70px]" />
                <div className="bg-grid-dark absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_80%_80%_at_20%_10%,black,transparent)]" />
              </div>
              <Quote className="relative size-8 text-[#7da2ff] rtl:-scale-x-100" aria-hidden="true" />
              <blockquote className="relative mt-5 font-display text-[1.55rem] font-medium leading-[1.6] text-white sm:text-[1.75rem]">
                &ldquo;{t.about.quote}&rdquo;
              </blockquote>
              <div className="relative mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                <GlossyTile icon={Code2} tone="blue" className="size-9" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {isAr ? "كريم إبراهيم" : "Kareem Ibrahem"}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                    {isAr ? "مطوّر متكامل" : "Full-stack developer"}
                  </p>
                </div>
                <Sparkles className="ms-auto size-5 shrink-0 text-[#7da2ff]" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
