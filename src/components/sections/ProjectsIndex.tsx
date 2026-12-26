"use client";

import { ProjectCard } from "@/components/ui/ProjectCard";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { projects } from "@/data/projects";
import { useLocale } from "@/lib/i18n";

/** Dedicated /projects page: dark editorial header + every case study. */
export function ProjectsIndex() {
  const { locale, t } = useLocale();
  const isAr = locale === "ar";

  return (
    <div>
      <header className="relative isolate overflow-hidden bg-[#070c18] pb-16 pt-28 text-white sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_-10%,rgba(20,92,255,0.38),transparent_65%)]" />
          <div className="animate-aurora absolute -end-24 top-1/4 size-[420px] rounded-full bg-[#22d3ee]/10 blur-[130px]" />
          <div className="bg-grid-dark absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_20%,black,transparent)]" />
        </div>
        <Container>
          <Reveal>
            <div className="flex flex-wrap items-center gap-4">
              <span
                className={
                  isAr
                    ? "text-sm font-medium text-[#9db9ff]"
                    : "font-mono text-[11px] uppercase tracking-[0.25em] text-[#9db9ff]"
                }
              >
                {t.work.eyebrow}
              </span>
              <span aria-hidden className="h-px w-8 bg-white/20" />
              <span dir="ltr" className="font-mono text-xs tracking-[0.2em] text-white/45">
                {String(projects.length).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
              </span>
            </div>
            <h1 className="mt-6 max-w-4xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[4rem] [&_span]:text-[#7da2ff]">
              {t.work.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
              {t.work.description}
            </p>
          </Reveal>
        </Container>
      </header>

      <section
        id="work"
        aria-label={t.nav.work}
        className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-white via-[#f5f8ff] to-white py-16 sm:py-24"
      >
        <div
          aria-hidden
          className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-50 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-aurora absolute -end-24 top-1/4 size-[420px] rounded-full bg-accent/[0.06] blur-[120px]" />
          <div className="animate-aurora-rev absolute -start-24 bottom-10 size-[380px] rounded-full bg-cyan-400/[0.06] blur-[120px]" />
        </div>
        <Container className="relative">
          <div className="flex flex-col gap-8 sm:gap-10">
            {projects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                delay={0.05}
                flip={i % 2 === 1}
              />
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
