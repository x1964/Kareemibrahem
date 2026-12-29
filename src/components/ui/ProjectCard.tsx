"use client";

import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { projectsAr } from "@/data/projects.ar";
import { gsap } from "@/lib/gsap";
import { clearHoveredProject, setHoveredProject } from "@/lib/assistant-context";
import { ProjectVisual } from "./ProjectVisual";
import { Reveal } from "./Reveal";
import { clsx } from "clsx";
import { useLocale } from "@/lib/i18n";

const statusDot: Record<Project["status"], string> = {
  Live: "bg-emerald-500",
  Beta: "bg-sky-500",
  "Early Access": "bg-fuchsia-500",
};

const statusStyles: Record<Project["status"], string> = {
  Live: "border-emerald-600/20 bg-emerald-600/[0.06] text-emerald-700",
  Beta: "border-sky-600/20 bg-sky-600/[0.06] text-sky-700",
  "Early Access": "border-fuchsia-600/20 bg-fuchsia-600/[0.06] text-fuchsia-700",
};

export function ProjectCard({
  project,
  delay = 0,
  flip = false,
}: {
  project: Project;
  delay?: number;
  /** Alternate the visual side on desktop for an editorial rhythm. */
  flip?: boolean;
}) {
  const { locale, t } = useLocale();
  const tr = locale === "ar" ? projectsAr[project.slug] : undefined;
  const isAr = locale === "ar";
  const statusLabels: Record<Project["status"], string> = isAr
    ? { Live: "مباشر", Beta: "تجريبي", "Early Access": "وصول مبكر" }
    : { Live: "Live", Beta: "Beta", "Early Access": "Early Access" };

  const cardRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    return () => clearHoveredProject(project.slug);
  }, [project.slug]);

  useGSAP(
    () => {
      const el = cardRef.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const frame = el.querySelector<HTMLElement>("[data-project-parallax]");
      if (!frame) return;
      gsap.fromTo(
        frame,
        { yPercent: -3.5 },
        {
          yPercent: 3.5,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    },
    { scope: cardRef }
  );

  function handlePointerMove(event: MouseEvent<HTMLAnchorElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    gsap.to(el, {
      rotateX: (0.5 - py) * 3.2,
      rotateY: (px - 0.5) * 4.2,
      y: -6,
      duration: 0.5,
      ease: "power3.out",
      transformPerspective: 1300,
      overwrite: "auto",
    });
  }

  function handlePointerLeave() {
    const el = cardRef.current;
    clearHoveredProject(project.slug);
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      y: 0,
      duration: 0.8,
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
    });
  }

  return (
    <Reveal delay={delay}>
      <Link
        ref={cardRef}
        href={`/projects/${project.slug}`}
        data-project-card={project.slug}
        data-project-name={project.name}
        onPointerEnter={() => setHoveredProject(project.slug)}
        onFocus={() => setHoveredProject(project.slug)}
        onBlur={() => clearHoveredProject(project.slug)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ "--pa": project.accent } as CSSProperties}
        aria-label={`${isAr ? "عرض دراسة حالة" : "View case study"}: ${project.name}`}
        className="group relative block overflow-hidden rounded-[2rem] border border-line bg-surface p-2 shadow-[0_24px_60px_-44px_rgba(12,18,34,0.4)] transition-[border-color,box-shadow,background-color] duration-500 will-change-transform hover:border-accent/35 hover:shadow-[0_44px_90px_-48px_rgba(20,92,255,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:p-3"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[2rem] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(560px circle at var(--mx, 50%) var(--my, 50%), rgba(20,92,255,0.13), transparent 62%)",
          }}
        />
        <div className="relative z-10 grid items-stretch gap-1 lg:grid-cols-[1.04fr_0.96fr]">
          {/* Visual panel */}
          <div
            className={clsx(
              "relative overflow-hidden rounded-[1.6rem] bg-ink-2 p-4 sm:p-6 lg:p-7",
              flip && "lg:order-2"
            )}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-90"
              style={{
                background: `radial-gradient(75% 85% at 50% 35%, ${project.accent}55, transparent 70%)`,
              }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-8 -end-1 select-none font-display text-[7.5rem] font-medium leading-none tracking-tight text-fg/[0.04] sm:text-[9.5rem]"
            >
              {project.index}
            </span>
            <div data-project-parallax className="relative">
              <ProjectVisual
                name={project.name}
                accent={project.accent}
                slug={project.slug}
                image={project.image}
                url={project.website}
                badge={project.image ? t.work.preview : isAr ? "عنصر توضيحي" : "Visual placeholder"}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 84vw, 620px"
                className="transition-transform duration-700 ease-out group-hover:scale-[1.018]"
              />
            </div>
          </div>

          {/* Info panel */}
          <div className="flex flex-col justify-between gap-8 p-5 pt-7 sm:p-7 lg:p-8 xl:p-10">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs tracking-[0.22em] text-fg-3">
                  {project.index} <span className="text-fg-3/50">/ 04</span>
                </span>
                <span
                  className={clsx(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
                    statusStyles[project.status]
                  )}
                >
                  <span className={clsx("size-1.5 rounded-full", statusDot[project.status])} />
                  {statusLabels[project.status]}
                </span>
              </div>

              <h3 className="mt-6 font-display text-3xl font-medium leading-[1.05] tracking-tight text-fg transition-colors duration-300 group-hover:text-accent sm:text-4xl lg:text-[2.6rem] xl:text-[2.9rem]">
                {project.name}
              </h3>
              <p className="mt-3 text-base font-medium leading-snug text-fg-2">
                {tr?.tagline ?? project.tagline}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-fg-2/90">
                {tr?.description ?? project.description}
              </p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-line bg-ink-2 px-3 py-1.5 font-mono text-[10px] text-fg-2 transition-colors group-hover:border-fg-3/30"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-line pt-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg-3 transition-colors group-hover:text-accent">
                {t.work.study}
              </span>
              <span className="inline-flex items-center gap-3 text-sm font-medium text-fg">
                {t.work.view}
                <span className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-ink-2 text-fg transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}
