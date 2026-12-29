import type { CSSProperties } from "react";
import Image from "next/image";
import { clsx } from "clsx";
import { Lock } from "lucide-react";

type ProjectVisualProps = {
  name: string;
  accent: string;
  slug: string;
  className?: string;
  badge?: string;
  /** Real product screenshot; when present it replaces the placeholder artwork. */
  image?: string;
  /** Live product URL, used for the browser address pill. */
  url?: string;
  sizes?: string;
};

const chartBars = [38, 54, 44, 68, 58, 84, 64, 92, 74];

function hostnameFrom(url?: string) {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

/**
 * Project preview frame. Shows the real product screenshot when available,
 * otherwise falls back to the labeled abstract placeholder artwork.
 */
export function ProjectVisual({
  name,
  accent,
  slug,
  className,
  badge,
  image,
  url,
  sizes,
}: ProjectVisualProps) {
  const host = hostnameFrom(url) ?? `${slug}.vercel.app`;

  if (image) {
    return (
      <div
        className={clsx(
          "relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-fg/[0.07] bg-white shadow-[0_24px_60px_-32px_rgba(12,18,34,0.35)]",
          className
        )}
        dir="ltr"
        role="img"
        aria-label={`${name} — ${badge ?? "screenshot"}`}
      >
        {/* Screenshot */}
        <div className="absolute inset-0 bg-[#0b1220]">
          <Image
            src={image}
            alt=""
            fill
            sizes={sizes ?? "(max-width: 640px) 92vw, (max-width: 1024px) 84vw, 620px"}
            className="object-cover object-top"
            draggable={false}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent"
          />
        </div>

        {/* Browser chrome */}
        <div className="absolute inset-x-0 top-0 z-10 flex h-10 items-center gap-2 border-b border-fg/[0.06] bg-white/88 px-4 backdrop-blur-md">
          <span className="size-2.5 rounded-full bg-[#FF5F57]" />
          <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="size-2.5 rounded-full bg-[#28C840]" />
          <span className="mx-auto flex h-6 w-full max-w-[250px] items-center justify-center gap-1.5 rounded-full border border-fg/[0.06] bg-fg/[0.03] px-3 text-[10px] font-medium text-fg-3">
            <Lock className="size-2.5" aria-hidden />
            <span className="truncate font-mono">{host}</span>
          </span>
          <span className="w-9" aria-hidden />
        </div>

        {/* Live screenshot label */}
        {badge && (
          <div
            dir="auto"
            className="absolute bottom-3 end-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white shadow-sm backdrop-blur-md"
          >
            <span className="size-1.5 rounded-full" style={{ background: accent }} aria-hidden />
            {badge}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={clsx(
        "relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-fg/[0.07] bg-white shadow-[0_24px_60px_-32px_rgba(12,18,34,0.35)]",
        className
      )}
      dir="ltr"
      role="img"
      aria-label={`${name} — abstract placeholder visual, not a product screenshot`}
    >
      {/* Tinted ambient canvas */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: `radial-gradient(110% 90% at 88% -10%, ${accent}70, transparent 55%), radial-gradient(80% 70% at 0% 110%, ${accent}33, transparent 60%), linear-gradient(180deg, #ffffff, #f7f9fe)`,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(12,18,34,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(12,18,34,0.05) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 85% 85% at 50% 45%, black, transparent)",
        }}
      />

      {/* Browser chrome */}
      <div className="absolute inset-x-0 top-0 z-10 flex h-10 items-center gap-2 border-b border-fg/[0.06] bg-white/75 px-4 backdrop-blur">
        <span className="size-2.5 rounded-full bg-[#FF5F57]" />
        <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="size-2.5 rounded-full bg-[#28C840]" />
        <span className="mx-auto flex h-6 w-full max-w-[250px] items-center justify-center gap-1.5 rounded-full border border-fg/[0.06] bg-fg/[0.03] px-3 text-[10px] font-medium text-fg-3">
          <Lock className="size-2.5" aria-hidden />
          <span className="truncate font-mono">{host}</span>
        </span>
        <span className="w-9" aria-hidden />
      </div>

      {/* Abstract app content */}
      <div className="absolute inset-0 flex flex-col pt-10">
        {/* App header */}
        <div className="flex items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="size-5 rounded-md shadow-sm" style={{ background: accent }} />
            <span className="h-2 w-14 rounded-full bg-fg/70" />
          </div>
          <div className="hidden gap-2 sm:flex">
            <span className="h-2 w-8 rounded-full bg-fg/15" />
            <span className="h-2 w-8 rounded-full bg-fg/15" />
            <span className="h-2 w-8 rounded-full bg-fg/15" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-5 rounded-full bg-fg/10" />
            <span className="h-5 w-12 rounded-full bg-fg/80" />
          </div>
        </div>

        {/* Main panels */}
        <div className="grid min-h-0 flex-1 grid-cols-[1.12fr_0.88fr] gap-3 px-5 pb-11">
          <div className="flex flex-col justify-center rounded-xl border border-fg/[0.06] bg-white/85 p-4 shadow-[0_16px_40px_-28px_rgba(12,18,34,0.35)] backdrop-blur-sm sm:p-5">
            <span
              className="inline-flex h-5 w-fit items-center gap-1.5 rounded-full px-2.5"
              style={{ background: `${accent}40` }}
            >
              <span className="size-1.5 rounded-full" style={{ background: accent }} />
              <span className="h-1.5 w-12 rounded-full bg-fg/45" />
            </span>
            <div className="mt-3.5 h-3 w-11/12 rounded-full bg-fg/85" />
            <div className="mt-2 h-3 w-3/4 rounded-full bg-fg/85" />
            <div className="mt-3.5 h-1.5 w-full rounded-full bg-fg/[0.08]" />
            <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-fg/[0.08]" />
            <div className="mt-4 flex gap-2">
              <span className="h-6 w-20 rounded-full shadow-sm sm:h-7 sm:w-24" style={{ background: accent }} />
              <span className="h-6 w-16 rounded-full border border-fg/10 bg-white sm:h-7 sm:w-20" />
            </div>
          </div>

          <div className="relative flex min-h-0 flex-col justify-between overflow-hidden rounded-xl border border-fg/[0.06] bg-white/70 p-4 backdrop-blur-sm">
            <div
              aria-hidden
              className="absolute -end-8 -top-10 size-28 rounded-full blur-2xl"
              style={{ background: `${accent}99` }}
            />
            <div className="relative flex items-center justify-between">
              <span className="h-2 w-12 rounded-full bg-fg/25" />
              <span className="inline-flex items-center gap-1 rounded-full border border-fg/[0.06] bg-white/80 px-2 py-0.5">
                <span className="size-1.5 rounded-full" style={{ background: accent }} />
                <span className="h-1.5 w-6 rounded-full bg-fg/30" />
              </span>
            </div>
            <div className="relative flex h-full min-h-[54px] items-end gap-1.5 pt-4">
              {chartBars.map((h, i) => (
                <span
                  key={i}
                  className="bar-rise flex-1 rounded-t-[3px]"
                  style={
                    {
                      height: `${h}%`,
                      background: i >= 5 ? accent : "rgba(12,18,34,0.12)",
                      "--bar-i": i,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
            <div className="relative mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-fg/[0.05] bg-white/85 px-2.5 py-2">
                <div className="h-1.5 w-8 rounded-full bg-fg/20" />
                <div className="mt-1.5 h-2.5 w-12 rounded-full bg-fg/70" />
              </div>
              <div className="rounded-lg border border-fg/[0.05] bg-white/85 px-2.5 py-2">
                <div className="h-1.5 w-8 rounded-full bg-fg/20" />
                <div className="mt-1.5 h-2.5 w-10 rounded-full bg-fg/70" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Placeholder label — intentionally explicit */}
      <div className="absolute bottom-3 end-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-fg/[0.08] bg-white/90 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-fg-3 shadow-sm backdrop-blur-sm">
        <span className="size-1.5 rounded-full" style={{ background: accent }} aria-hidden />
        {badge ?? "Visual placeholder"}
      </div>
    </div>
  );
}
