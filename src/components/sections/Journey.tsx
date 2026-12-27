"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  GraduationCap,
  Languages,
  Rocket,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { clsx } from "clsx";
import { Container } from "@/components/ui/Container";
import { SectionKicker } from "@/components/ui/SectionKicker";
import { GlossyTile, type TileTone } from "@/components/ui/GlossyTile";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";

type MilestoneBar = { label: string; value: number; display: string };

type Milestone = {
  icon: LucideIcon;
  tone: TileTone;
  mark: string;
  period: string;
  title: string;
  body: string;
  tags?: string[];
  bars?: MilestoneBar[];
};

export function Journey() {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const isAr = locale === "ar";

  const [mark2020, markNow, mark2028, markLang] = t.journey.marks;

  const milestones: Milestone[] = isAr
    ? [
        {
          icon: Sparkles,
          tone: "blue",
          mark: mark2020,
          period: "2020",
          title: "البداية",
          body: "بدأت تعلّم تطوير الويب ذاتيًا: HTML وCSS وJavaScript، ثم توسّعت تدريجيًا في الأطر البرمجية والواجهات الخلفية.",
          tags: ["HTML", "CSS", "JavaScript"],
        },
        {
          icon: Rocket,
          tone: "violet",
          mark: markNow,
          period: "الحالي",
          title: "إطلاق منتجات حقيقية",
          body: "نفّذت منصة Narqa Academy التعليمية ثنائية اللغة عميلًا، وأعمل حاليًا على EduMind للأدوات الذكية وTribblly للمجتمعات.",
          tags: ["Narqa Academy", "EduMind", "Tribblly"],
        },
        {
          icon: GraduationCap,
          tone: "cyan",
          mark: mark2028,
          period: "2028",
          title: "التعليم",
          body: "أدرس التعليم الثانوي العام في مصر، ومتوقع التخرج عام 2028. التعلّم الأساسي لدي قائم على البناء والتطبيق العملي.",
          tags: ["التعليم الثانوي", "دفعة 2028"],
        },
        {
          icon: Languages,
          tone: "emerald",
          mark: markLang,
          period: "اللغات",
          title: "العربية · الإنجليزية",
          body: "العربية — لغة أم. الإنجليزية — مستوى B2، أستخدمها يوميًا في البرمجة والتوثيق والتعاون الدولي.",
          bars: [
            { label: "العربية", value: 100, display: "لغة أم" },
            { label: "الإنجليزية", value: 72, display: "B2" },
          ],
        },
      ]
    : [
        {
          icon: Sparkles,
          tone: "blue",
          mark: mark2020,
          period: "2020",
          title: "The beginning",
          body: "Started teaching myself web development — HTML, CSS, JavaScript — by building small projects and gradually going deeper into frameworks and backends.",
          tags: ["HTML", "CSS", "JavaScript"],
        },
        {
          icon: Rocket,
          tone: "violet",
          mark: markNow,
          period: "Present",
          title: "Shipping real products",
          body: "Delivered Narqa Academy — a full bilingual educational platform — for a client, and I'm now building EduMind (AI-powered study tools) and Tribblly (interest-based communities).",
          tags: ["Narqa Academy", "EduMind", "Tribblly"],
        },
        {
          icon: GraduationCap,
          tone: "cyan",
          mark: mark2028,
          period: "2028",
          title: "Education",
          body: "General Secondary Education in Egypt, expected graduation 2028. My learning happens primarily through building.",
          tags: ["General Secondary", "Class of 2028"],
        },
        {
          icon: Languages,
          tone: "emerald",
          mark: markLang,
          period: "Languages",
          title: "Arabic · English",
          body: "Arabic — native. English — B2 (self-assessed), used daily for documentation, code, and international collaboration.",
          bars: [
            { label: "Arabic", value: 100, display: "Native" },
            { label: "English", value: 72, display: "B2" },
          ],
        },
      ];

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const items = gsap.utils.toArray<HTMLElement>("[data-journey-item]", root);
      const visuals = gsap.utils.toArray<HTMLElement>("[data-journey-visual]", root);
      const segments = gsap.utils.toArray<HTMLElement>("[data-journey-seg]", root);
      const sticky = root.querySelector<HTMLElement>("[data-journey-sticky]");
      const count = root.querySelector<HTMLElement>("[data-journey-count]");
      const kicker = root.querySelector<HTMLElement>("[data-journey-kicker]");
      const heading = root.querySelector<HTMLElement>("[data-journey-heading]");
      const lines = gsap.utils.toArray<HTMLElement>("[data-journey-line]", root);
      const hint = root.querySelector<HTMLElement>("[data-journey-hint]");

      function setActive(index: number) {
        const safe = Math.max(0, Math.min(milestones.length - 1, index));
        items.forEach((el, i) => el.classList.toggle("is-active", i === safe));
        visuals.forEach((el, i) => el.classList.toggle("is-active", i === safe));
        segments.forEach((el, i) => el.classList.toggle("is-filled", i <= safe));
        if (count) count.textContent = String(safe + 1).padStart(2, "0");
        if (sticky) sticky.dataset.tone = milestones[safe].tone;
      }

      const wrappers = gsap.utils.toArray<HTMLElement>("[data-journey-card-wrap]", root);

      // Pick the milestone whose card is already crossing the reading line
      // (e.g. when arriving via an anchor or swapping locale).
      let initial = 0;
      const readingLine = window.innerHeight * 0.58;
      wrappers.forEach((wrapper, i) => {
        const rect = wrapper.getBoundingClientRect();
        if (rect.top + rect.height / 2 <= readingLine) initial = i;
      });
      setActive(initial);

      // The card crossing the reading line claims focus for both the sticky
      // chapter visual and the timeline card itself.
      wrappers.forEach((wrapper, i) => {
        ScrollTrigger.create({
          trigger: wrapper,
          start: "center 58%",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
      });

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gsap.set(wrappers, { opacity: 1, y: 0 });
        gsap.set([...lines, kicker, hint].filter(Boolean) as Element[], { opacity: 1, y: 0, yPercent: 0 });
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

      if (hint) {
        gsap.fromTo(
          hint,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: 0.25,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 82%", once: true },
          }
        );
      }

      // Each chapter card rises as it enters the viewport. The sticky visual
      // column stays fixed while the cards scroll by and hand focus between them.
      wrappers.forEach((wrapper, i) => {
        gsap.fromTo(
          wrapper,
          { opacity: 0, y: 46 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            delay: (i % 2) * 0.05,
            ease: "power3.out",
            scrollTrigger: { trigger: wrapper, start: "top 88%", once: true },
          }
        );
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
      id="journey"
      className="relative scroll-mt-20 overflow-x-clip bg-white py-24 text-fg sm:py-32"
      aria-labelledby="journey-heading"
    >
      {/* Ambient backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line to-transparent" />
        <div className="bg-grid-fine absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_50%_40%_at_25%_15%,black,transparent)]" />
        <div className="animate-aurora absolute -start-24 top-24 size-[380px] rounded-full bg-accent/[0.05] blur-[120px]" />
        <div className="animate-aurora-rev absolute -end-28 top-1/2 size-[360px] rounded-full bg-cyan-400/[0.06] blur-[120px]" />
      </div>

      <Container className="relative z-10">
        <div data-journey-kicker>
          <SectionKicker index="04" label={t.journey.eyebrow} />
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-6 sm:mt-10">
          <h2
            id="journey-heading"
            data-journey-heading
            className="font-display text-[clamp(2.6rem,6.2vw,5.5rem)] font-bold leading-[1.1] tracking-[-0.04em] rtl:leading-[1.28]"
          >
            {t.journey.headline.map((line, i) => (
              <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
                <span
                  data-journey-line
                  className={clsx("block will-change-transform", i === 1 && "text-accent")}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p
            data-journey-hint
            className={clsx(
              "mb-2 inline-flex items-center gap-2.5 rounded-full border border-line bg-white/80 px-4 py-2.5 text-fg-2 shadow-[0_8px_24px_-18px_rgba(12,18,34,0.35)] backdrop-blur",
              isAr ? "text-sm font-medium" : "font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
            )}
            style={{ opacity: 0 }}
          >
            <ArrowDown className="size-4 text-accent motion-safe:animate-bounce" aria-hidden="true" />
            {t.journey.scrollHint}
          </p>
        </div>

        <div className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14 xl:gap-20">
          {/* Sticky chapter visual (desktop) */}
          <div
            data-journey-sticky
            data-tone="blue"
            className="relative hidden lg:sticky lg:top-28 lg:flex lg:h-[calc(100svh-9rem)] lg:max-h-[760px] lg:min-h-[480px] lg:flex-col lg:justify-between lg:self-start lg:py-2"
          >
            <div className="flex items-center justify-between">
              <span className={clsx(labelCls, "text-fg-3")}>{t.journey.chapterLabel}</span>
              <span
                dir="ltr"
                className="font-mono text-[11px] font-bold tracking-[0.16em] text-fg-3"
              >
                <span className="text-fg" data-journey-count>
                  01
                </span>{" "}
                / {String(milestones.length).padStart(2, "0")}
              </span>
            </div>

            <div className="relative flex flex-1 items-center justify-center">
              <div
                aria-hidden="true"
                data-journey-glow
                className="absolute size-[320px] rounded-full blur-[85px]"
              />
              {milestones.map((m, i) => (
                <div
                  key={m.title}
                  data-journey-visual
                  aria-hidden="true"
                  className={clsx("journey-visual absolute inset-0 flex flex-col items-center justify-center text-center", i === 0 && "is-active")}
                >
                  <GlossyTile icon={m.icon} tone={m.tone} className="journey-visual-tile size-28 xl:size-32" />
                  <p
                    dir="auto"
                    className="journey-visual-mark mt-7 font-display text-[clamp(4rem,7.4vw,7.4rem)] font-bold leading-none tracking-[-0.055em]"
                  >
                    {m.mark}
                  </p>
                  <p className="mt-4 max-w-[19rem] text-sm leading-relaxed text-fg-2">{m.title}</p>
                </div>
              ))}
            </div>

            <div>
              <div aria-hidden="true" className="flex items-center gap-2">
                {milestones.map((m, i) => (
                  <span
                    key={m.title}
                    data-journey-seg
                    className={clsx(
                      "journey-seg h-1 flex-1 overflow-hidden rounded-full bg-line",
                      i === 0 && "is-filled"
                    )}
                  >
                    <span className="journey-seg-fill block h-full w-full origin-left rounded-full bg-gradient-to-r from-accent to-cyan-400 rtl:origin-right rtl:bg-gradient-to-l" />
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] text-fg-3">
                <span dir="ltr">
                  {mark2020} — {mark2028}
                </span>
                <span dir="ltr">{markLang}</span>
              </div>
            </div>
          </div>

          {/* Milestone cards */}
          <ol className="relative">
            {milestones.map((m, i) => (
              <li
                key={m.title}
                data-journey-item
                className={clsx(
                  "journey-item group relative lg:flex lg:min-h-[64vh] lg:items-center lg:py-5",
                  i < milestones.length - 1 && "mb-5 lg:mb-0"
                )}
              >
                <div data-journey-card-wrap className="w-full" style={{ opacity: 0 }}>
                  <article className="journey-card relative overflow-hidden rounded-[2rem] border border-line bg-surface p-6 sm:p-8 lg:p-9">
                    <div
                      aria-hidden="true"
                      className="journey-card-glow pointer-events-none absolute -end-16 -top-20 size-60 rounded-full bg-accent/25 opacity-0 blur-[75px] transition-opacity duration-700"
                    />
                    <div
                      aria-hidden="true"
                      className="journey-card-grid bg-grid-dark pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 [mask-image:radial-gradient(ellipse_75%_75%_at_80%_0%,black,transparent)]"
                    />

                    <div className="relative flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5 sm:gap-4">
                        <GlossyTile
                          icon={m.icon}
                          tone={m.tone}
                          className="journey-card-tile size-12 shrink-0 sm:size-14 lg:hidden"
                        />
                        <div className="min-w-0">
                          <span
                            className={clsx(
                              "journey-period inline-flex items-center rounded-full border border-line bg-ink-2 px-3 py-1.5 text-fg-2",
                              isAr ? "text-xs font-medium" : "font-mono text-[11px] font-semibold"
                            )}
                          >
                            {m.period}
                          </span>
                          <h3 className="journey-title mt-3 font-display text-[1.55rem] font-bold leading-[1.3] tracking-tight text-fg sm:text-[2rem]">
                            {m.title}
                          </h3>
                        </div>
                      </div>
                      <span className="journey-index shrink-0 font-mono text-[11px] font-bold tracking-[0.18em] text-fg-3">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <p className="journey-body relative mt-5 max-w-2xl text-[0.97rem] leading-[1.95] text-fg-2 sm:text-[1.05rem]">
                      {m.body}
                    </p>

                    {m.tags ? (
                      <ul className="relative mt-6 flex flex-wrap gap-2">
                        {m.tags.map((tag) => (
                          <li
                            key={tag}
                            className="journey-tag rounded-full border border-line bg-ink-2 px-3.5 py-1.5 text-xs font-medium text-fg-2"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {m.bars ? (
                      <div className="relative mt-7 space-y-4">
                        {m.bars.map((bar) => (
                          <div key={bar.label}>
                            <div className="flex items-center justify-between gap-4 text-sm">
                              <span className="journey-bar-label font-semibold text-fg">
                                {bar.label}
                              </span>
                              <span className="journey-bar-value font-mono text-xs font-semibold text-fg-3">
                                {bar.display}
                              </span>
                            </div>
                            <div className="journey-track mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                              <span
                                className="journey-bar block h-full origin-left rounded-full bg-gradient-to-r from-accent to-cyan-400 rtl:origin-right rtl:bg-gradient-to-l"
                                style={{ width: `${bar.value}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <span
                      aria-hidden="true"
                      className="journey-card-line pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent opacity-0"
                    />
                  </article>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
