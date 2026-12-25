"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Container } from "@/components/ui/Container";
import { projects } from "@/data/projects";
import { useLocale } from "@/lib/i18n";

export function SelectedWork() {
  const { t } = useLocale();

  return (
    <section
      id="work"
      className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-white via-[#f5f8ff] to-white py-24 sm:py-32"
      aria-labelledby="work-heading"
    >
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[460px] opacity-50 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-aurora absolute -end-24 top-1/4 size-[420px] rounded-full bg-accent/[0.06] blur-[120px]" />
        <div className="animate-aurora-rev absolute -start-24 bottom-10 size-[380px] rounded-full bg-cyan-400/[0.06] blur-[120px]" />
      </div>
      <Container className="relative">
        <SectionHeading
          index="02"
          eyebrow={t.work.eyebrow}
          title={t.work.title}
          description={t.work.description}
        />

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
  );
}
