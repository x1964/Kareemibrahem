"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { projectsAr } from "@/data/projects.ar";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Container";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";
import { clsx } from "clsx";

const statusDot: Record<Project["status"], string> = {
  Live: "bg-emerald-500",
  Beta: "bg-sky-500",
  "Early Access": "bg-fuchsia-500",
};

export function ProjectArticle({
  project,
  prev,
  next,
}: {
  project: Project;
  prev: Project;
  next: Project;
}) {
  const { locale, t } = useLocale();
  const isAr = locale === "ar";
  const tr = isAr ? projectsAr[project.slug] : undefined;

  const tagline = tr?.tagline ?? project.tagline;
  const description = tr?.description ?? project.description;
  const overview = tr?.overview ?? project.overview;
  const problem = tr?.problem ?? project.problem;
  const objectives = tr?.objectives ?? project.objectives;
  const responsibilities = tr?.responsibilities ?? project.responsibilities;
  const features = tr?.features ?? project.features;

  const statusLabels: Record<Project["status"], string> = isAr
    ? { Live: "مباشر", Beta: "تجريبي", "Early Access": "وصول مبكر" }
    : { Live: "Live", Beta: "Beta", "Early Access": "Early Access" };

  const labelCls = isAr
    ? "text-sm font-medium"
    : "font-mono text-[11px] uppercase tracking-[0.25em]";

  return (
    <article>
      {/* Dark editorial header */}
      <header className="relative isolate overflow-hidden bg-[#070c18] pb-16 pt-16 text-white sm:pb-20 lg:pb-24 lg:pt-[72px]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_-10%,rgba(20,92,255,0.38),transparent_65%)]" />
          <div
            className="absolute -end-24 top-8 size-[420px] rounded-full blur-[130px]"
            style={{ background: `${project.accent}30` }}
          />
          <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_20%,black,transparent)]" />
        </div>

        <Container className="relative">
          <Reveal>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 text-sm font-medium text-white/60 transition-colors hover:text-white"
            >
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              {t.project.back}
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <Reveal>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-mono text-xs tracking-[0.22em] text-white/40">
                    {project.index} <span className="text-white/20">/ 04</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80">
                    <span className={clsx("size-1.5 rounded-full", statusDot[project.status])} />
                    {statusLabels[project.status]}
                  </span>
                </div>
                <h1 className="mt-6 font-display text-5xl font-medium leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl xl:text-[4.8rem]">
                  {project.name}
                </h1>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/65 sm:text-xl">
                  {tagline}
                </p>
              </Reveal>
            </div>

            <Reveal delay={0.1}>
              <div className="flex flex-wrap gap-3">
                {project.website && (
                  <a
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-medium text-white shadow-[0_18px_50px_-16px_rgba(20,92,255,0.9)] transition-colors hover:bg-accent-hover"
                  >
                    {t.project.visit}
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-medium text-white backdrop-blur transition-colors hover:border-white/35 hover:bg-white/[0.09]"
                  >
                    <GithubIcon className="size-4" />
                    GitHub
                  </a>
                )}
              </div>
            </Reveal>
          </div>

          {/* Meta strip */}
          <Reveal delay={0.15}>
            <dl className="mt-12 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
                <dt className={clsx(labelCls, "text-white/40")}>{t.project.stack}</dt>
                <dd className="mt-3 flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] text-white/75"
                    >
                      {tech}
                    </span>
                  ))}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
                <dt className={clsx(labelCls, "text-white/40")}>{t.project.status}</dt>
                <dd className="mt-3 flex items-center gap-2 text-sm text-white">
                  <span className={clsx("size-2 rounded-full", statusDot[project.status])} />
                  {statusLabels[project.status]}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
                <dt className={clsx(labelCls, "text-white/40")}>{t.project.builtBy}</dt>
                <dd className="mt-3 text-sm text-white">
                  {site.name} — {isAr ? "مطوّر متكامل" : site.role}
                </dd>
              </div>
            </dl>
          </Reveal>
        </Container>
      </header>

      {/* Light body */}
      <div className="relative bg-white">
        <Container className="py-16 sm:py-20">
          {/* Product visual */}
          <Reveal>
            {project.image ? (
              <>
                <div
                  className="rounded-[1.75rem] border border-line p-4 sm:p-6"
                  style={{
                    background: `linear-gradient(135deg, ${project.accent}26, #f6f8fe 62%)`,
                  }}
                >
                  <ProjectVisual
                    name={project.name}
                    accent={project.accent}
                    slug={project.slug}
                    image={project.image}
                    url={project.website}
                    badge={t.work.preview}
                    sizes="(max-width: 1024px) 92vw, 1040px"
                  />
                </div>
                <p className="mt-3 text-sm text-fg-3">{t.project.screenshot}</p>
              </>
            ) : (
              <>
                <div className="grid gap-5 lg:grid-cols-2">
                  <div
                    className="rounded-[1.75rem] border border-line p-4 sm:p-6"
                    style={{
                      background: `linear-gradient(135deg, ${project.accent}26, #f6f8fe 62%)`,
                    }}
                  >
                    <ProjectVisual
                      name={project.name}
                      accent={project.accent}
                      slug={project.slug}
                      badge={isAr ? "عنصر توضيحي" : "Visual placeholder"}
                    />
                  </div>
                  <div
                    className="hidden rounded-[1.75rem] border border-line p-4 sm:p-6 lg:block"
                    style={{
                      background: `linear-gradient(135deg, #f6f8fe 38%, ${project.accent}22)`,
                    }}
                  >
                    <ProjectVisual
                      name={project.name}
                      accent={project.accent}
                      slug={project.slug}
                      badge={isAr ? "عنصر توضيحي" : "Visual placeholder"}
                    />
                  </div>
                </div>
                <p className="mt-3 text-sm text-fg-3">{t.project.placeholder}</p>
              </>
            )}
          </Reveal>

          {/* Description lead */}
          <Reveal className="mt-16">
            <p className="max-w-3xl font-display text-2xl font-medium leading-snug tracking-tight text-fg sm:text-[1.75rem]">
              {description}
            </p>
          </Reveal>

          {/* Body */}
          <div className="mt-16 grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <div className="space-y-10">
              {overview.map((block, i) => (
                <Reveal key={block.heading}>
                  <section className="border-t border-line pt-8">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-7 items-center justify-center rounded-full border border-accent/20 bg-accent/[0.06] font-mono text-[10px] font-semibold text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h2 className={clsx(labelCls, "text-accent")}>{block.heading}</h2>
                    </div>
                    <p className="mt-5 text-lg leading-relaxed text-fg-2 sm:text-xl sm:leading-relaxed">
                      {block.body}
                    </p>
                  </section>
                </Reveal>
              ))}

              {problem.map((block) => (
                <Reveal key={block.heading}>
                  <section className="rounded-3xl border border-line bg-ink-2/70 p-6 sm:p-8">
                    <h2 className={clsx(labelCls, "text-fg-3")}>{block.heading}</h2>
                    <p className="mt-4 leading-relaxed text-fg-2">{block.body}</p>
                  </section>
                </Reveal>
              ))}
            </div>

            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
              <Reveal>
                <section className="rounded-3xl border border-line bg-surface p-6 shadow-[0_24px_60px_-44px_rgba(12,18,34,0.4)] sm:p-7">
                  <h2 className={clsx(labelCls, "text-fg-3")}>{t.project.objectives}</h2>
                  <ul className="mt-5 space-y-3.5">
                    {objectives.map((o) => (
                      <li key={o} className="flex gap-3 text-sm leading-relaxed text-fg-2">
                        <span className="mt-1 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-accent/10">
                          <span className="size-1.5 rounded-full bg-accent" />
                        </span>
                        {o}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>

              <Reveal delay={0.08}>
                <section className="rounded-3xl border border-line bg-ink-2/70 p-6 sm:p-7">
                  <h2 className={clsx(labelCls, "text-fg-3")}>{t.project.responsibilities}</h2>
                  <ul className="mt-5 space-y-3">
                    {responsibilities.map((r) => (
                      <li key={r} className="flex gap-3 text-sm leading-relaxed text-fg-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-fg-3" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>

              <Reveal delay={0.16}>
                <section className="rounded-3xl border border-line bg-ink-2/70 p-6 sm:p-7">
                  <h2 className={clsx(labelCls, "text-fg-3")}>{t.project.features}</h2>
                  <ul className="mt-5 space-y-3">
                    {features.map((f) => (
                      <li key={f} className="flex gap-3 text-sm leading-relaxed text-fg-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-fg-3" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            </aside>
          </div>

          {/* Prev / next */}
          <nav
            aria-label={isAr ? "المزيد من المشاريع" : "More projects"}
            className="mt-24 grid gap-4 border-t border-line pt-10 sm:grid-cols-2"
          >
            <Link
              href={`/projects/${prev.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_24px_60px_-36px_rgba(20,92,255,0.45)] sm:p-8"
            >
              <span className="inline-flex items-center gap-2 text-sm text-fg-3">
                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                {t.project.previous}
              </span>
              <span className="mt-3 block font-display text-2xl font-medium tracking-tight text-fg transition-colors group-hover:text-accent sm:text-3xl">
                {prev.name}
              </span>
            </Link>
            <Link
              href={`/projects/${next.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-6 text-end transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_24px_60px_-36px_rgba(20,92,255,0.45)] sm:p-8"
            >
              <span className="inline-flex items-center gap-2 text-sm text-fg-3">
                {t.project.next}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
              </span>
              <span className="mt-3 block font-display text-2xl font-medium tracking-tight text-fg transition-colors group-hover:text-accent sm:text-3xl">
                {next.name}
              </span>
            </Link>
          </nav>
        </Container>
      </div>
    </article>
  );
}
