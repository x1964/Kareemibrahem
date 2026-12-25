import type { ReactNode } from "react";
import { clsx } from "clsx";
import { Reveal } from "./Reveal";
import { WordReveal } from "./WordReveal";

type SectionHeadingProps = {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  className?: string;
  /** Surface the heading sits on — defaults to the light page background. */
  tone?: "light" | "dark";
};

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  className,
  tone = "light",
}: SectionHeadingProps) {
  const dark = tone === "dark";

  return (
    <Reveal className={clsx("mb-14 sm:mb-20", className)}>
      <div
        className={clsx(
          "flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b pb-8",
          dark ? "border-white/10" : "border-line"
        )}
      >
        <div className="max-w-3xl">
          <div className="flex items-center gap-3">
            <span
              className={clsx(
                "inline-flex h-7 items-center rounded-full border px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em]",
                dark
                  ? "border-[#8fb0ff]/25 bg-[#8fb0ff]/10 text-[#9db9ff]"
                  : "border-accent/20 bg-accent/[0.06] text-accent"
              )}
            >
              {index}
            </span>
            <span
              className={clsx(
                "font-mono text-[11px] uppercase tracking-[0.28em]",
                dark ? "text-white/45" : "text-fg-3"
              )}
            >
              {eyebrow}
            </span>
          </div>
          <h2
            className={clsx(
              "mt-6 font-display text-4xl font-medium leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-[3.35rem]",
              dark ? "text-white" : "text-fg"
            )}
          >
            {typeof title === "string" ? <WordReveal text={title} /> : title}
          </h2>
        </div>
        {description ? (
          <p
            className={clsx(
              "max-w-sm text-base leading-relaxed lg:pb-1.5",
              dark ? "text-white/60" : "text-fg-2"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
    </Reveal>
  );
}
