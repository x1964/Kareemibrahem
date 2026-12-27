"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import { useGSAP } from "@gsap/react";
import {
  AppWindow,
  BrainCircuit,
  Database,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { clsx } from "clsx";
import { Container } from "@/components/ui/Container";
import { SectionKicker } from "@/components/ui/SectionKicker";
import { GlossyTile, type TileTone } from "@/components/ui/GlossyTile";
import { skillCategories } from "@/data/skills";
import { gsap } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";

const categoryIcons: LucideIcon[] = [AppWindow, Server, Database, Wrench, BrainCircuit];
const categoryTones: TileTone[] = ["blue", "violet", "cyan", "amber", "emerald"];
const chipColors = ["#60a5fa", "#a78bfa", "#22d3ee", "#fbbf24", "#34d399"];

const categoryNames = {
  en: ["Frontend", "Backend", "Database", "Tools", "Additional"],
  ar: ["واجهة المستخدم", "الخادم", "قواعد البيانات", "الأدوات", "مهارات إضافية"],
} as const;

/** 12-column bento rhythm: two hero cards, then three equal cards. */
const cardSpans = [
  "sm:col-span-2 lg:col-span-7",
  "sm:col-span-2 lg:col-span-5",
  "sm:col-span-1 lg:col-span-4",
  "sm:col-span-1 lg:col-span-4",
  "sm:col-span-2 lg:col-span-4",
] as const;

export function Expertise() {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const names = categoryNames[locale];

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const kicker = root.querySelector<HTMLElement>("[data-exp-kicker]");
      const lines = gsap.utils.toArray<HTMLElement>("[data-exp-line]", root);
      const desc = root.querySelector<HTMLElement>("[data-exp-desc]");
      const note = root.querySelector<HTMLElement>("[data-exp-note]");
      const items = gsap.utils.toArray<HTMLElement>("[data-exp-item]", root);
      const heading = root.querySelector<HTMLElement>("[data-exp-heading]");

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gsap.set([...lines, kicker, desc, note].filter(Boolean), { opacity: 1, y: 0, yPercent: 0 });
        gsap.set(items, { opacity: 1, y: 0 });
        gsap.set(root.querySelectorAll("[data-exp-tile]"), { scale: 1, rotate: 0, opacity: 1 });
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
          stagger: 0.12,
          ease: "power4.out",
          scrollTrigger: { trigger: heading, start: "top 82%", once: true },
        }
      );

      if (desc) {
        gsap.fromTo(
          desc,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            delay: 0.25,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 82%", once: true },
          }
        );
      }

      // Each card lifts in, then its glossy tile pops with a back-out bounce.
      items.forEach((item, i) => {
        const tile = item.querySelector<HTMLElement>("[data-exp-tile]");
        const trigger = { trigger: item, start: "top 88%", once: true };
        gsap.fromTo(
          item,
          { opacity: 0, y: 46 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            delay: (i % 3) * 0.06,
            ease: "power3.out",
            scrollTrigger: trigger,
          }
        );
        if (tile) {
          gsap.fromTo(
            tile,
            { scale: 0.55, rotate: i % 2 === 0 ? -16 : 16 },
            {
              scale: 1,
              rotate: 0,
              duration: 0.9,
              delay: 0.14 + (i % 3) * 0.05,
              ease: "back.out(1.7)",
              scrollTrigger: trigger,
            }
          );
        }
      });

      if (note) {
        gsap.fromTo(
          note,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: note, start: "top 92%", once: true },
          }
        );
      }
    },
    { scope: ref }
  );

  function handleCardMove(event: MouseEvent<HTMLElement>) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);

    if (
      rect.width > 0 &&
      rect.height > 0 &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.style.setProperty("--rx", `${((y / rect.height - 0.5) * -4).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x / rect.width - 0.5) * 5).toFixed(2)}deg`);
    }
  }

  function handleCardLeave(event: MouseEvent<HTMLElement>) {
    const el = event.currentTarget;
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
  }

  return (
    <section
      ref={ref}
      id="expertise"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#070c18] py-24 text-white sm:py-32"
      aria-labelledby="expertise-heading"
    >
      {/* Ambient backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_12%_0%,rgba(20,92,255,0.28),transparent_65%)]" />
        <div className="animate-aurora absolute -end-24 top-1/4 size-[420px] rounded-full bg-[#22d3ee]/[0.08] blur-[120px]" />
        <div className="animate-aurora-rev absolute -start-24 bottom-0 size-[380px] rounded-full bg-[#7c3aed]/[0.12] blur-[120px]" />
        <div className="bg-grid-dark absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_85%_85%_at_50%_20%,black,transparent)]" />
        <span className="pointer-events-none absolute -top-10 end-0 hidden select-none font-sans text-[19rem] font-black leading-none tracking-[-0.08em] text-white/[0.025] lg:block">
          03
        </span>
      </div>

      <Container className="relative z-10">
        <div data-exp-kicker>
          <SectionKicker index="03" label={t.expertise.eyebrow} tone="dark" />
        </div>

        <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-16">
          <h2
            id="expertise-heading"
            data-exp-heading
            className="font-display text-[clamp(2.5rem,5.7vw,5.2rem)] font-bold leading-[1.1] tracking-[-0.04em] rtl:leading-[1.28]"
          >
            {t.expertise.headline.map((line, i) => (
              <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
                <span
                  data-exp-line
                  className={clsx(
                    "block will-change-transform",
                    i === 1 &&
                      "bg-gradient-to-r from-[#8fb0ff] via-[#5b8cff] to-[#33d6f5] bg-clip-text text-transparent rtl:bg-gradient-to-l"
                  )}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p
            data-exp-desc
            className="max-w-md text-base leading-[1.95] text-white/60 lg:pb-2"
            style={{ opacity: 0 }}
          >
            {t.expertise.description}
          </p>
        </div>

        {/* Bento stack */}
        <div className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {skillCategories.map((cat, i) => {
            const Icon = categoryIcons[i];
            const tone = categoryTones[i];
            const featured = i < 2;

            return (
              <div
                key={cat.title}
                data-exp-item
                className={clsx("min-w-0", cardSpans[i])}
                style={{ opacity: 0 }}
              >
                <article
                  data-exp-card
                  onMouseMove={handleCardMove}
                  onMouseLeave={handleCardLeave}
                  className="stack-card group relative flex h-full flex-col overflow-hidden rounded-[1.9rem] border border-white/10 bg-white/[0.045] p-6 backdrop-blur-sm sm:p-7 lg:p-8"
                >
                  {/* Cursor spotlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(125,162,255,0.15), transparent 70%)",
                    }}
                  />
                  {/* Oversized ghost index */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-8 -end-2 select-none font-sans text-[8.5rem] font-black leading-none tracking-[-0.08em] text-white/[0.035] transition-colors duration-500 group-hover:text-white/[0.06]"
                  >
                    {cat.index}
                  </span>

                  <div className="relative flex items-start justify-between gap-4">
                    <span className="relative inline-flex">
                      <span
                        aria-hidden="true"
                        className="absolute -inset-3 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-70"
                        style={{
                          background:
                            tone === "blue"
                              ? "rgba(37,99,235,0.8)"
                              : tone === "violet"
                                ? "rgba(124,58,237,0.75)"
                                : tone === "cyan"
                                  ? "rgba(8,145,178,0.75)"
                                  : tone === "amber"
                                    ? "rgba(217,119,6,0.7)"
                                    : "rgba(5,150,105,0.7)",
                        }}
                      />
                      <span data-exp-tile className="relative inline-flex will-change-transform">
                        <GlossyTile
                          icon={Icon}
                          tone={tone}
                          className={clsx(
                            "transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105",
                            featured ? "size-20 sm:size-24" : "size-16 sm:size-[4.5rem]"
                          )}
                        />
                      </span>
                    </span>
                    <span className="relative font-mono text-[11px] font-bold tracking-[0.18em] text-white/25 transition-colors duration-300 group-hover:text-white/55">
                      {cat.index}
                    </span>
                  </div>

                  <div className="relative mt-6">
                    <h3
                      className={clsx(
                        "font-display font-bold tracking-tight text-white",
                        featured ? "text-[1.85rem] sm:text-[2.15rem]" : "text-[1.55rem] sm:text-[1.7rem]"
                      )}
                    >
                      {names[i]}
                    </h3>
                    <p
                      className={clsx(
                        "mt-2 max-w-md leading-[1.85] text-white/50",
                        featured ? "text-sm sm:text-[0.95rem]" : "text-sm"
                      )}
                    >
                      {t.expertise.blurbs[i]}
                    </p>
                  </div>

                  <ul className="relative mt-6 flex flex-wrap gap-2">
                    {cat.items.map((item, chipIndex) => (
                      <li
                        key={item}
                        className="stack-chip inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-3.5 py-2 text-[0.78rem] font-medium text-white/80"
                        style={{ "--chip-i": chipIndex } as CSSProperties}
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: chipColors[i] }}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            );
          })}
        </div>

        <div
          data-exp-note
          className="mt-8 flex items-start gap-3 text-sm text-white/40"
          style={{ opacity: 0 }}
        >
          <span
            aria-hidden="true"
            className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-white/15 font-mono text-[10px] font-bold text-white/60"
          >
            *
          </span>
          <p className="max-w-3xl leading-relaxed">{t.expertise.note}</p>
        </div>
      </Container>
    </section>
  );
}
