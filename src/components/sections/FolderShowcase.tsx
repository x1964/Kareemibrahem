"use client";

import { useId, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { clsx } from "clsx";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SkillTile } from "@/components/ui/SkillTile";
import { projects } from "@/data/projects";
import { projectsAr } from "@/data/projects.ar";
import { skillCategories } from "@/data/skills";
import { scrollToHash } from "@/lib/scroll";
import { useLocale } from "@/lib/i18n";
import { ToolsFolderDialog } from "./ToolsFolderDialog";

/** Folder silhouettes lifted from the source assets (340 × 272 back, 340 × 198 front). */
const BACK_PATH =
  "M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z";
const FRONT_PATH =
  "M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z";
const BACK_CLIP = "ki-folder-back-clip";
const FRONT_CLIP = "ki-folder-front-clip";

function FolderClipDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <clipPath id={BACK_CLIP} clipPathUnits="objectBoundingBox">
          <path d={BACK_PATH} transform="scale(0.0029411764705882353 0.003676470588235294)" />
        </clipPath>
        <clipPath id={FRONT_CLIP} clipPathUnits="objectBoundingBox">
          <path d={FRONT_PATH} transform="scale(0.0029411764705882353 0.005050505050505051)" />
        </clipPath>
      </defs>
    </svg>
  );
}

/** Every skill from the old Expertise section, in display order, for the Tools folder. */
const allSkills = skillCategories.flatMap((category) => category.items);

type GalleryShot = {
  src: string;
  name: string;
  slug: string;
  host: string;
  tagline: string;
  taglineAr?: string;
};

/** Real product screenshots shown in the Projects folder hover preview. */
const galleryShots: GalleryShot[] = projects.flatMap((project) => {
  if (!project.image) return [];
  let host = `${project.slug}.vercel.app`;
  if (project.website) {
    try {
      host = new URL(project.website).hostname.replace(/^www\./, "");
    } catch {
      // keep fallback host
    }
  }
  return [
    {
      src: project.image,
      name: project.name,
      slug: project.slug,
      host,
      tagline: project.tagline,
      taglineAr: projectsAr[project.slug]?.tagline,
    },
  ];
});

// Resting positions keep every tile safely inside the back silhouette; on hover
// they fan up out of the pocket like a macOS Dock.
const fanIcons = [
  { src: "/assets/folders/glossy-github.png", r: -12, lift: 5.6, top: 12.0 },
  { src: "/assets/folders/glossy-figma.png", r: -8, lift: 5.15, top: 11.2 },
  { src: "/assets/folders/glossy-nextjs.png", r: -4, lift: 4.75, top: 10.6 },
  { src: "/assets/folders/glossy-react.png", r: 1, lift: 4.75, top: 10.6 },
  { src: "/assets/folders/glossy-flutter.png", r: 6, lift: 5.15, top: 11.2 },
  { src: "/assets/folders/glossy-cloudflare.png", r: 11, lift: 5.8, top: 12.0 },
] as const;

type DockMotionInput = {
  restR?: number;
  hoverR?: number;
  /** Base upward travel on hover, in cqw. */
  lift: number;
  /** Base scale on hover. */
  hoverScale?: number;
  /** Extra scale at full Dock proximity. */
  scale?: number;
  /** Extra upward travel at full Dock proximity, in cqw. */
  extraLift?: number;
  /** Extra rotation at full Dock proximity, in deg. */
  tilt?: number;
  index?: number;
};

/**
 * Style + data attributes consumed by `.folder-dock`. CSS handles the base
 * hover pop; the pointer handler adds the per-item Dock magnification.
 */
function dockMotion({
  restR = 0,
  hoverR = 0,
  lift,
  hoverScale = 1.03,
  scale = 0.04,
  extraLift = 1.2,
  tilt = 0,
  index = 0,
}: DockMotionInput) {
  return {
    style: {
      "--rest-r": `${restR}deg`,
      "--hover-r": `${hoverR}deg`,
      "--hover-y": `-${lift}cqw`,
      "--hover-s": hoverScale,
      "--dock-delay": `${index * 18}ms`,
    } as CSSProperties,
    data: {
      "data-dock-lift": extraLift,
      "data-dock-tilt": tilt,
      "data-dock-scale": scale,
    },
  };
}

type FolderCardProps = {
  tone: "dark" | "light";
  silk?: 1 | 2 | 3;
  href?: string;
  onOpen?: () => void;
  /** Lets the Projects preview know when its folder is hovered or keyboard-focused. */
  onPreviewHover?: (hovering: boolean, rect?: DOMRect) => void;
  ariaLabel: string;
  delay?: number;
  peek: ReactNode;
  front: ReactNode;
};

function FolderCard({
  tone,
  silk,
  href,
  onOpen,
  onPreviewHover,
  ariaLabel,
  delay = 0,
  peek,
  front,
}: FolderCardProps) {
  const { locale } = useLocale();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rimId = `folder-rim-${uid}`;
  const light = tone === "light";

  /** macOS-Dock proximity: items near the cursor magnify and lift, then settle back. */
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const x = event.clientX - rect.left;
    const items = el.querySelectorAll<HTMLElement>("[data-dock-item]");
    items.forEach((item) => {
      const spread = Number(item.dataset.dockSpread ?? 0.22) * rect.width;
      if (!spread) return;
      const center = item.offsetLeft + item.offsetWidth / 2;
      const dist = Math.abs(x - center);
      const dock = dist >= spread ? 0 : 0.5 * (1 + Math.cos((Math.PI * dist) / spread));
      const extraLift = Number(item.dataset.dockLift ?? 0);
      const tilt = Number(item.dataset.dockTilt ?? 0);
      const scale = Number(item.dataset.dockScale ?? 0);
      item.style.setProperty("--dock-y", `${(-extraLift * (rect.width / 100) * dock).toFixed(2)}px`);
      item.style.setProperty("--dock-r", `${(tilt * dock).toFixed(2)}deg`);
      item.style.setProperty("--dock-s", (scale * dock).toFixed(3));
    });
  }

  function handlePointerEnter(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    onPreviewHover?.(true, event.currentTarget.getBoundingClientRect());
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>) {
    event.currentTarget.querySelectorAll<HTMLElement>("[data-dock-item]").forEach((item) => {
      item.style.removeProperty("--dock-y");
      item.style.removeProperty("--dock-r");
      item.style.removeProperty("--dock-s");
    });
    onPreviewHover?.(false);
  }

  const cardClassName = clsx(
    "folder-card group/folder relative z-0 block aspect-[340/272] w-full select-none text-start transition-transform duration-500 ease-out [container-type:inline-size] will-change-transform hover:z-30 hover:-translate-y-1.5 focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-offset-[6px]",
    light
      ? "drop-shadow-[0_22px_30px_rgba(2,6,23,0.4)] focus-visible:outline-accent"
      : "drop-shadow-[0_24px_34px_rgba(0,0,0,0.55)] focus-visible:outline-[#8fb0ff]"
  );

  const content = (
    <>
        {/* Back panel — opaque silk or matte dark board */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            clipPath: `url(#${BACK_CLIP})`,
            WebkitClipPath: `url(#${BACK_CLIP})`,
          }}
        >
          {light ? (
            <>
              <div className="absolute inset-0 bg-[#e9f0f8]" />
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(/assets/folders/silk-${silk}.webp)` }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0)_45%,rgba(15,23,42,0.10)_100%)]" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-[linear-gradient(160deg,#141823_0%,#0b0d12_55%,#10131a_100%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_62%_18%,rgba(56,116,255,0.18),transparent_62%)]" />
              <div
                className="absolute inset-0 bg-cover bg-center opacity-[0.18] mix-blend-overlay"
                style={{ backgroundImage: "url(/assets/folders/noise.webp)" }}
              />
            </>
          )}
        </div>

        {/* Back rim */}
        <svg
          aria-hidden
          viewBox="0 0 340 272"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-[2] size-full"
        >
          <path
            d={BACK_PATH}
            fill="none"
            stroke={light ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.11)"}
            strokeWidth={light ? 1.6 : 1.8}
          />
        </svg>

        {/* Peek stage — unclipped so items can pop out above the pocket on hover */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[3]">
          {peek}
        </div>

        {/* Front pocket — always opaque */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 z-10 h-[72.794%] overflow-hidden"
          style={{
            clipPath: `url(#${FRONT_CLIP})`,
            WebkitClipPath: `url(#${FRONT_CLIP})`,
          }}
        >
          {light ? (
            <>
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#fcfdff_0%,#f0f5fb_46%,#f8fbff_100%)]" />
              <div
                className="absolute inset-0 bg-cover bg-center opacity-[0.22] mix-blend-luminosity"
                style={{ backgroundImage: `url(/assets/folders/silk-${silk}.webp)` }}
              />
              <div className="absolute inset-x-0 top-0 h-[20%] bg-gradient-to-b from-white/85 to-transparent" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#141821_0%,#0d1016_48%,#090b0f_100%)]" />
              <div
                className="absolute inset-0 bg-cover bg-center opacity-[0.10] mix-blend-overlay"
                style={{ backgroundImage: "url(/assets/folders/noise.webp)" }}
              />
              <div className="absolute inset-x-0 top-0 h-[20%] bg-gradient-to-b from-white/[0.07] to-transparent" />
            </>
          )}
          <div
            aria-hidden
            className={clsx(
              "folder-sheen pointer-events-none absolute inset-y-0 -left-1/2 z-[5] w-1/2",
              light
                ? "bg-gradient-to-r from-transparent via-white/50 to-transparent"
                : "bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
            )}
          />
          <div className="relative z-10 h-full">{front}</div>
        </div>

        {/* Front rim */}
        <svg
          aria-hidden
          viewBox="0 0 340 198"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[72.794%] w-full"
        >
          <defs>
            <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity={light ? 0.95 : 0.34} />
              <stop offset="0.35" stopColor="#fff" stopOpacity={light ? 0.42 : 0.1} />
              <stop offset="1" stopColor="#fff" stopOpacity={light ? 0.14 : 0.03} />
            </linearGradient>
          </defs>
          <path d={FRONT_PATH} fill="none" stroke={`url(#${rimId})`} strokeWidth={1.6} />
        </svg>
    </>
  );

  return (
    <Reveal delay={delay} className="mx-auto w-full max-w-[360px]">
      {onOpen ? (
        <button
          type="button"
          dir={locale === "ar" ? "rtl" : "ltr"}
          onClick={onOpen}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onFocus={(event) =>
            onPreviewHover?.(true, event.currentTarget.getBoundingClientRect())
          }
          onBlur={() => onPreviewHover?.(false)}
          aria-haspopup="dialog"
          aria-label={ariaLabel}
          className={cardClassName}
        >
          {content}
        </button>
      ) : (
        <Link
          href={href ?? "#"}
          dir={locale === "ar" ? "rtl" : "ltr"}
          onClick={(event) => {
            if (!href || !href.startsWith("#")) return;
            event.preventDefault();
            scrollToHash(href);
          }}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onFocus={(event) =>
            onPreviewHover?.(true, event.currentTarget.getBoundingClientRect())
          }
          onBlur={() => onPreviewHover?.(false)}
          aria-label={ariaLabel}
          className={cardClassName}
        >
          {content}
        </Link>
      )}
    </Reveal>
  );
}

function OpenChip({ tone }: { tone: "dark" | "light" }) {
  return (
    <span
      aria-hidden
      className={clsx(
        "pointer-events-none absolute end-[5.2cqw] top-[5.2cqw] inline-flex size-[7.4cqw] translate-y-1.5 items-center justify-center rounded-full border opacity-0 shadow-sm transition-all duration-300 group-hover/folder:translate-y-0 group-hover/folder:opacity-100 group-focus-visible/folder:translate-y-0 group-focus-visible/folder:opacity-100",
        tone === "light"
          ? "border-slate-900/10 bg-white text-slate-900 shadow-[0_2px_8px_rgba(15,23,42,0.08)]"
          : "border-white/15 bg-[#1b2230] text-white"
      )}
    >
      <ArrowUpRight className="size-[3.6cqw] rtl:-scale-x-100" />
    </span>
  );
}

function IconFan() {
  return (
    <div dir="ltr" className="absolute inset-0">
      {fanIcons.map((icon, i) => {
        const motion = dockMotion({
          restR: icon.r,
          hoverR: icon.r * 0.45,
          lift: icon.lift,
          hoverScale: 1.05,
          scale: 0.34,
          extraLift: 2.4,
          tilt: icon.r * 0.12,
          index: i,
        });
        return (
          <div
            key={icon.src}
            data-dock-item
            data-dock-spread="0.2"
            {...motion.data}
            className="folder-dock absolute aspect-square w-[24.5cqw]"
            style={
              {
                left: `${5.4 + i * 13}cqw`,
                top: `${icon.top}cqw`,
                zIndex: i + 1,
                ...motion.style,
              } as CSSProperties
            }
          >
            <div className="folder-dock-inner size-full overflow-hidden rounded-[24%] shadow-[0_1.6cqw_2.8cqw_rgba(0,0,0,0.5)] ring-1 ring-white/[0.08]">
              <Image
                src={icon.src}
                alt=""
                width={256}
                height={256}
                sizes="84px"
                className="size-full object-cover"
                draggable={false}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ToolsFront({ title, ariaLabel }: { title: string; ariaLabel: string }) {
  return (
    <div className="relative flex h-full flex-col px-[5.2cqw] pb-[4cqw] pt-[11.4cqw]">
      <OpenChip tone="dark" />
      <h3 className="text-start font-display text-[5.4cqw] font-bold leading-[1.25] tracking-[-0.01em] text-white">
        {title}
      </h3>
      <ul
        dir="ltr"
        aria-label={ariaLabel}
        className="tools-skill-grid mt-[1.7cqw] grid grid-cols-8 gap-[0.9cqw]"
      >
        {allSkills.map((name, i) => (
          <li key={name} className="skill-item aspect-square min-w-0">
            <SkillTile
              name={name}
              index={i}
              showTip={false}
              tileClassName="aspect-square w-full"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function GlassFront({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="relative flex h-full flex-col justify-end p-[5.2cqw] pb-[5.4cqw]">
      <OpenChip tone="light" />
      <h3 className="text-start font-display text-[7.5cqw] font-bold leading-[1.12] tracking-[-0.015em] text-[#0b1220]">
        {title}
      </h3>
      <p className="mt-[1.2cqw] text-start text-[3.55cqw] font-medium leading-[1.5] text-slate-600">
        {subtitle}
      </p>
    </div>
  );
}

/** Mini screenshot deck peeking out of the Projects folder pocket. */
function ProjectPeek({ items }: { items: GalleryShot[] }) {
  const count = items.length;
  if (!count) return null;
  const safeActive = 0;
  const half = Math.floor(count / 2);

  const backSheet = dockMotion({
    restR: -2.2,
    hoverR: -3.2,
    lift: 8.4,
    hoverScale: 1.01,
    scale: 0.02,
    extraLift: 0.6,
    tilt: -0.5,
    index: 0,
  });

  return (
    <div dir="ltr" className="absolute inset-0">
      {/* Paper sheet behind the screenshot deck */}
      <div
        data-dock-item
        data-dock-spread="0.56"
        {...backSheet.data}
        className="folder-dock absolute left-[6.8cqw] right-[5.4cqw] top-[10.4cqw] h-[38cqw]"
        style={{ ...backSheet.style, zIndex: 1 }}
      >
        <div className="folder-dock-inner size-full rounded-t-[2.8cqw] bg-[linear-gradient(180deg,#ffffff_0%,#edf2f9_100%)] shadow-[0_1.4cqw_2.6cqw_rgba(15,23,42,0.10)] ring-1 ring-white">
          <div className="space-y-[1.2cqw] px-[3.2cqw] pt-[3cqw]">
            <span className="block h-[1.3cqw] w-[38%] rounded-full bg-slate-900/10" />
            <span className="block h-[1.3cqw] w-[55%] rounded-full bg-slate-900/[0.06]" />
          </div>
        </div>
      </div>

      {/* Screenshot deck — active image up front, neighbours fanned behind */}
      {items.map((item, i) => {
        const offset = ((((i - safeActive + half) % count) + count) % count) - half;
        const dist = Math.abs(offset);
        const isActive = offset === 0;
        const lift = isActive ? -11.4 : -7.4 + Math.min(Math.max(dist - 1, 0), 1) * 0.9;
        return (
          <div
            key={item.src}
            data-active={isActive ? "true" : undefined}
            className="project-shot absolute left-[8.8cqw] right-[7.4cqw] top-[11.8cqw] h-[40.5cqw]"
            style={
              {
                zIndex: isActive ? 10 : 9 - dist,
                "--shot-x": `${offset * 6.4}cqw`,
                "--shot-y": `${lift}cqw`,
                "--shot-r": `${offset * 7}deg`,
                "--shot-s": isActive ? 1.045 : 0.9,
                "--shot-rest-r": `${i % 2 === 0 ? -1.4 : 1.2}deg`,
              } as CSSProperties
            }
          >
            <div className="project-shot-inner relative size-full overflow-hidden rounded-t-[2.8cqw] bg-[#0f172a] shadow-[0_2.4cqw_5cqw_rgba(15,23,42,0.32)] ring-1 ring-black/25">
              <Image
                src={item.src}
                alt=""
                fill
                sizes="(max-width: 640px) 76vw, 290px"
                className="object-cover object-top"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

type PreviewOrigin = { x: number; y: number; width: number; vw: number; vh: number };

/**
 * All project screenshots burst out of the Projects folder and settle side by
 * side in a spread fan — one card per project, only while hovered / focused.
 */
function ProjectsPreview({
  items,
  open,
  origin,
  locale,
}: {
  items: GalleryShot[];
  open: boolean;
  origin: PreviewOrigin | null;
  locale: "ar" | "en";
}) {
  if (!items.length || typeof document === "undefined") return null;
  const count = items.length;
  const vw = origin?.vw ?? 1440;
  const vh = origin?.vh ?? 900;
  const dx = origin ? origin.x - vw / 2 : 0;
  const dy = origin ? origin.y - vh / 2 : 0;

  return createPortal(
    <div
      aria-hidden
      data-open={open ? "true" : "false"}
      className="projects-preview pointer-events-none fixed inset-0 z-[85]"
    >
      <div className="projects-preview-backdrop absolute inset-0 bg-[#020617]/72 backdrop-blur-[4px]" />
      <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-8">
        <div
          dir="ltr"
          data-count={Math.min(count, 4)}
          className="projects-fan relative grid place-items-center"
          style={
            {
              "--from-x": `${dx}px`,
              "--from-y": `${dy}px`,
            } as CSSProperties
          }
        >
          {items.map((shot, i) => {
            const offset = i - (count - 1) / 2;
            const tagline = locale === "ar" ? shot.taglineAr ?? shot.tagline : shot.tagline;
            return (
              <div
                key={shot.slug}
                className="projects-fan-card"
                style={
                  {
                    "--i": i,
                    "--off": offset,
                    "--abs": Math.abs(offset),
                    zIndex: Math.round(10 - Math.abs(offset) * 2),
                  } as CSSProperties
                }
              >
                <div className="projects-fan-card-inner overflow-hidden rounded-[1.15rem] border border-white/12 bg-[#0a0f1c] shadow-[0_38px_90px_-26px_rgba(0,0,0,0.88)]">
                  {/* Browser chrome */}
                  <div className="flex h-9 items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3.5">
                    <span className="size-2 rounded-full bg-[#FF5F57]" />
                    <span className="size-2 rounded-full bg-[#FEBC2E]" />
                    <span className="size-2 rounded-full bg-[#28C840]" />
                    <span className="mx-auto flex h-5 min-w-0 max-w-[62%] items-center justify-center rounded-full border border-white/10 bg-black/25 px-2.5 text-[10px] font-medium text-white/70">
                      <span className="truncate font-mono">{shot.host}</span>
                    </span>
                    <span className="w-4 text-end font-mono text-[9px] text-white/35">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Screenshot */}
                  <div className="relative aspect-video w-full overflow-hidden bg-[#0f172a]">
                    <Image
                      src={shot.src}
                      alt=""
                      fill
                      sizes="(max-width: 1440px) 30vw, 460px"
                      quality={88}
                      className="object-cover object-top"
                      draggable={false}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
                  </div>

                  {/* Caption */}
                  <div className="flex items-baseline justify-between gap-3 px-5 py-3">
                    <div className="min-w-0 text-start" dir="auto">
                      <p className="truncate font-display text-[15px] font-semibold leading-tight text-white">
                        {shot.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] leading-snug text-white/55">
                        {tagline}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[9px] tracking-[0.18em] text-white/30">
                      {String(i + 1).padStart(2, "0")}/{String(count).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}

function PaperPeek({ title, flip = false }: { title: string; flip?: boolean }) {
  const dir = flip ? -1 : 1;
  const backSheet = dockMotion({
    restR: 2.1 * dir,
    hoverR: 3.5 * dir,
    lift: 3.6,
    hoverScale: 1.02,
    scale: 0.03,
    extraLift: 0.8,
    tilt: 0.5 * dir,
    index: 0,
  });
  const frontSheet = dockMotion({
    restR: -1.3 * dir,
    hoverR: -2.1 * dir,
    lift: 5.4,
    hoverScale: 1.025,
    scale: 0.05,
    extraLift: 1.2,
    tilt: -0.4 * dir,
    index: 1,
  });
  return (
    <div dir="ltr" className="absolute inset-0">
      <div
        data-dock-item
        data-dock-spread="0.56"
        {...backSheet.data}
        className="folder-dock absolute left-[6.8cqw] right-[5.4cqw] top-[10.4cqw] h-[34cqw]"
        style={backSheet.style}
      >
        <div className="folder-dock-inner size-full rounded-t-[2.8cqw] bg-[linear-gradient(180deg,#ffffff_0%,#eef2f8_100%)] shadow-[0_1.4cqw_2.6cqw_rgba(15,23,42,0.09)] ring-1 ring-white">
          <div className="space-y-[1.2cqw] px-[3.2cqw] pt-[3cqw]">
            <span className="block h-[1.3cqw] w-[42%] rounded-full bg-slate-900/10" />
            <span className="block h-[1.3cqw] w-[30%] rounded-full bg-slate-900/[0.06]" />
          </div>
        </div>
      </div>
      <div
        data-dock-item
        data-dock-spread="0.5"
        {...frontSheet.data}
        className="folder-dock absolute left-[8.4cqw] right-[7cqw] top-[12.2cqw] h-[35cqw]"
        style={frontSheet.style}
      >
        <div className="folder-dock-inner size-full rounded-t-[2.8cqw] bg-[linear-gradient(180deg,#ffffff_0%,#e9eff7_100%)] px-[3.2cqw] py-[3cqw] shadow-[0_2.2cqw_4.4cqw_rgba(15,23,42,0.16)] ring-1 ring-white">
          <p className="text-start font-display text-[3.55cqw] font-bold leading-[1.4] text-[#131c2b]">
            {title}
          </p>
          <span aria-hidden className="mt-[2.2cqw] block h-[1.4cqw] w-[62%] rounded-full bg-slate-900/10" />
          <span aria-hidden className="mt-[1.2cqw] block h-[1.4cqw] w-[38%] rounded-full bg-slate-900/[0.07]" />
        </div>
      </div>
    </div>
  );
}

export function FolderShowcase() {
  const { locale, t } = useLocale();
  const [toolsOpen, setToolsOpen] = useState(false);
  const [projectsHovered, setProjectsHovered] = useState(false);
  const [previewOrigin, setPreviewOrigin] = useState<PreviewOrigin | null>(null);
  const [previewMounted, setPreviewMounted] = useState(false);

  function handleProjectsPreview(hovering: boolean, rect?: DOMRect) {
    if (hovering) {
      if (rect) {
        setPreviewOrigin({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          width: rect.width,
          vw: window.innerWidth,
          vh: window.innerHeight,
        });
      }
      setPreviewMounted(true);
      setProjectsHovered(true);
    } else {
      setProjectsHovered(false);
    }
  }

  return (
    <section
      id="folders"
      aria-labelledby="folders-heading"
      className="relative isolate bg-[#070c18] pb-16 pt-14 sm:pb-20 sm:pt-16"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_100%_at_50%_0%,rgba(20,92,255,0.10),transparent_65%)]" />
      </div>
      <FolderClipDefs />
      <h2 id="folders-heading" className="sr-only">
        {t.folders.aria}
      </h2>
      <Container>
        <div dir="ltr" className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-4 xl:gap-x-5">
          <FolderCard
            tone="dark"
            onOpen={() => setToolsOpen(true)}
            ariaLabel={t.folders.tools.aria}
            delay={0}
            peek={<IconFan />}
            front={<ToolsFront title={t.folders.tools.title} ariaLabel={t.folders.tools.aria} />}
          />
          <FolderCard
            tone="light"
            silk={1}
            href="/projects"
            ariaLabel={`${t.folders.open}: ${t.folders.projects.title}`}
            delay={0.08}
            onPreviewHover={handleProjectsPreview}
            peek={<ProjectPeek items={galleryShots} />}
            front={<GlassFront title={t.folders.projects.title} subtitle={t.folders.projects.subtitle} />}
          />
          <FolderCard
            tone="light"
            silk={2}
            href="/projects"
            ariaLabel={t.folders.results.aria}
            delay={0.16}
            peek={<PaperPeek title={t.folders.results.peek} />}
            front={<GlassFront title={t.folders.results.title} subtitle={t.folders.results.subtitle} />}
          />
          <FolderCard
            tone="light"
            silk={3}
            href="#contact"
            ariaLabel={t.folders.idea.aria}
            delay={0.24}
            peek={<PaperPeek title={t.folders.idea.peek} flip />}
            front={<GlassFront title={t.folders.idea.title} subtitle={t.folders.idea.subtitle} />}
          />
        </div>
      </Container>
      <ToolsFolderDialog open={toolsOpen} onClose={() => setToolsOpen(false)} />
      {previewMounted && (
        <ProjectsPreview
          items={galleryShots}
          open={projectsHovered}
          origin={previewOrigin}
          locale={locale}
        />
      )}
    </section>
  );
}
