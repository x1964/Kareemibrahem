"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { GraduationCap, Languages, Rocket, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Container";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";

export function Journey() {
  const { locale, t } = useLocale();
  const wrapRef = useRef<HTMLDivElement>(null);
  const milestones = locale === "ar"
    ? [
        { icon: Sparkles, period: "2020", title: "البداية", body: "بدأت تعلّم تطوير الويب ذاتيًا: HTML وCSS وJavaScript، ثم توسّعت تدريجيًا في الأطر البرمجية والواجهات الخلفية." },
        { icon: Rocket, period: "الحالي", title: "إطلاق منتجات حقيقية", body: "نفّذت منصة Narqa Academy التعليمية ثنائية اللغة عميلًا، وأعمل حاليًا على EduMind للأدوات الذكية وTribblly للمجتمعات." },
        { icon: GraduationCap, period: "2028", title: "التعليم", body: "أدرس التعليم الثانوي العام في مصر، ومتوقع التخرج عام 2028. التعلّم الأساسي لدي قائم على البناء والتطبيق العملي." },
        { icon: Languages, period: "اللغات", title: "العربية · الإنجليزية", body: "العربية — لغة أم. الإنجليزية — مستوى B2، أستخدمها يوميًا في البرمجة والتوثيق والتعاون الدولي." },
      ]
    : [
        { icon: Sparkles, period: "2020", title: "The beginning", body: "Started teaching myself web development — HTML, CSS, JavaScript — by building small projects and gradually going deeper into frameworks and backends." },
        { icon: Rocket, period: "Present", title: "Shipping real products", body: "Delivered Narqa Academy — a full bilingual educational platform — for a client, and I'm now building EduMind (AI-powered study tools) and Tribblly (interest-based communities)." },
        { icon: GraduationCap, period: "2028", title: "Education", body: "General Secondary Education in Egypt, expected graduation 2028. My learning happens primarily through building." },
        { icon: Languages, period: "Languages", title: "Arabic · English", body: "Arabic — native. English — B2 (self-assessed), used daily for documentation, code, and international collaboration." },
      ];

  useGSAP(
    () => {
      const root = wrapRef.current;
      if (!root) return;
      const line = root.querySelector<HTMLElement>("[data-journey-line]");
      const dots = root.querySelectorAll<HTMLElement>("[data-journey-dot]");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        if (line) gsap.set(line, { scaleY: 1 });
        return;
      }

      if (line) {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 72%",
              end: "bottom 78%",
              scrub: 0.6,
            },
          }
        );
      }

      dots.forEach((dot) => {
        ScrollTrigger.create({
          trigger: dot,
          start: "top 72%",
          onEnter: () => dot.classList.add("is-active"),
          onLeaveBack: () => dot.classList.remove("is-active"),
        });
      });
    },
    { scope: wrapRef }
  );

  return (
    <section id="journey" className="scroll-mt-20 py-24 sm:py-32" aria-labelledby="journey-heading">
      <Container>
        <SectionHeading
          index="04"
          eyebrow={t.journey.eyebrow}
          title={t.journey.title}
        />

        <div ref={wrapRef} className="relative">
          <span
            aria-hidden="true"
            data-journey-line
            className="pointer-events-none absolute inset-y-0 -start-px z-0 w-[2px] origin-top rounded-full bg-gradient-to-b from-accent via-[#3b82f6] to-cyan-400"
          />
          <ol className="relative border-s border-line">
            {milestones.map((m, i) => (
              <li key={m.title} className="group relative pb-14 ps-8 last:pb-0 sm:ps-12">
                <span
                  data-journey-dot
                  className="journey-dot absolute -start-[5px] top-1.5 z-10 size-2.5 rounded-full border border-accent bg-ink"
                />
                <Reveal delay={i * 0.12}>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <m.icon className="size-5 text-accent" aria-hidden="true" />
                    <span className="font-mono text-xs text-accent">{m.period}</span>
                    <h3 className="font-display text-xl font-medium tracking-tight text-fg sm:text-2xl">
                      {m.title}
                    </h3>
                  </div>
                  <p className="mt-3 max-w-2xl leading-relaxed text-fg-2">{m.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
