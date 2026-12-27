"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import {
  AppWindow,
  BrainCircuit,
  Database,
  Server,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { GlossyTile, type TileTone } from "@/components/ui/GlossyTile";
import { SkillTile } from "@/components/ui/SkillTile";
import { skillCategories } from "@/data/skills";
import { useLocale } from "@/lib/i18n";

const categoryIcons: LucideIcon[] = [AppWindow, Server, Database, Wrench, BrainCircuit];
const categoryTones: TileTone[] = ["blue", "violet", "cyan", "amber", "emerald"];

const categoryNames = {
  en: ["Frontend", "Backend", "Database", "Tools", "Additional"],
  ar: ["واجهة المستخدم", "الخادم", "قواعد البيانات", "الأدوات", "مهارات إضافية"],
} as const;

type ToolsFolderDialogProps = {
  open: boolean;
  onClose: () => void;
};

/**
 * The Tools folder "opened": every skill category with its icon tiles, blurbs
 * and hover tooltips. Rendered in a portal so it sits above the floating dock,
 * traps focus, closes on Escape/backdrop, and pauses page scroll while open.
 */
export function ToolsFolderDialog({ open, onClose }: ToolsFolderDialogProps) {
  const { locale, t } = useLocale();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const names = categoryNames[locale];

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const previousActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const lenis = window.__lenis;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    lenis?.stop();

    const panel = panelRef.current;
    const getFocusable = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter((el) => el.getClientRects().length > 0);

    const closeButton = panel?.querySelector<HTMLElement>("[data-tools-close]");
    (closeButton ?? panel)?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = getFocusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = panel?.contains(active) ?? false;
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      root.style.overflow = prevOverflow;
      lenis?.start();
      previousActive?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
    >
      <div
        aria-hidden="true"
        onClick={() => onCloseRef.current()}
        className="tools-backdrop absolute inset-0 bg-[#020617]/80 backdrop-blur-md"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="tools-dialog relative z-10 flex max-h-[93svh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[2rem] border border-white/10 bg-[#070c18] text-white shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)] outline-none sm:max-h-[90svh] sm:rounded-[2rem]"
      >
        {/* Header */}
        <div className="relative shrink-0 overflow-hidden border-b border-white/10 px-5 pb-5 pt-6 sm:px-8 sm:pb-6 sm:pt-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_120%_at_15%_0%,rgba(20,92,255,0.28),transparent_65%)]"
          />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8fb0ff]">
                {t.expertise.eyebrow}
              </p>
              <h2
                id={titleId}
                className="mt-2 font-display text-[clamp(1.55rem,3.6vw,2.45rem)] font-bold leading-[1.25] text-white"
              >
                <span className="block">{t.expertise.headline[0]}</span>
                <span className="block bg-gradient-to-r from-[#8fb0ff] via-[#5b8cff] to-[#33d6f5] bg-clip-text text-transparent rtl:bg-gradient-to-l">
                  {t.expertise.headline[1]}
                </span>
              </h2>
            </div>
            <button
              data-tools-close
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label={t.expertise.close}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:size-11"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-[1.9] text-white/55">
            {t.expertise.description}
          </p>
        </div>

        {/* Skill categories */}
        <div
          data-lenis-prevent
          className="assistant-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 pb-8 pt-6 sm:px-8 sm:pb-9"
        >
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {skillCategories.map((cat, i) => {
              const Icon = categoryIcons[i];
              const tone = categoryTones[i];
              return (
                <div
                  key={cat.title}
                  className="skill-pop h-full"
                  style={{ "--skill-cat": i } as CSSProperties}
                >
                  <article className="stack-card group relative flex h-full flex-col rounded-[1.5rem] border border-white/10 bg-white/[0.045] p-4 sm:p-6">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-5 -end-1 select-none font-sans text-[5.5rem] font-black leading-none tracking-[-0.08em] text-white/[0.035] transition-colors duration-500 group-hover:text-white/[0.06]"
                    >
                      {cat.index}
                    </span>
                    <div className="relative flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <GlossyTile icon={Icon} tone={tone} className="size-11 sm:size-12" />
                        <div className="min-w-0">
                          <h3 className="font-display text-[1.2rem] font-bold leading-tight text-white sm:text-[1.4rem]">
                            {names[i]}
                          </h3>
                          <p className="mt-1 text-xs leading-[1.7] text-white/45 sm:text-[0.82rem]">
                            {t.expertise.blurbs[i]}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] font-bold tracking-[0.18em] text-white/25">
                        {cat.index}
                      </span>
                    </div>
                    <ul
                      className="relative mt-4 flex flex-wrap items-center gap-2 sm:mt-5 sm:gap-2.5"
                      aria-label={names[i]}
                    >
                      {cat.items.map((item, iconIndex) => (
                        <li
                          key={item}
                          className="skill-pop"
                          style={{ "--skill-i": iconIndex } as CSSProperties}
                        >
                          <SkillTile
                            name={item}
                            index={iconIndex}
                            tileClassName="size-9 sm:size-12"
                          />
                        </li>
                      ))}
                    </ul>
                  </article>
                </div>
              );
            })}
          </div>

          <p className="mt-6 flex items-start gap-3 text-xs leading-relaxed text-white/40">
            <span
              aria-hidden="true"
              className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-white/15 font-mono text-[10px] font-bold text-white/60"
            >
              *
            </span>
            <span className="max-w-3xl">{t.expertise.note}</span>
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
