import { clsx } from "clsx";

type SectionKickerProps = {
  index: string;
  label: string;
  tone?: "light" | "dark";
  className?: string;
};

/** Index pill + eyebrow + hairline used at the top of the lower sections. */
export function SectionKicker({ index, label, tone = "light", className }: SectionKickerProps) {
  const dark = tone === "dark";

  return (
    <div className={clsx("flex min-w-0 items-center gap-3 sm:gap-4", className)}>
      <span
        className={clsx(
          "inline-flex h-8 shrink-0 items-center gap-2 rounded-full border px-3 font-mono text-[11px] font-bold",
          dark
            ? "border-[#8fb0ff]/25 bg-[#8fb0ff]/10 text-[#9db9ff]"
            : "border-accent/20 bg-accent/[0.06] text-accent"
        )}
      >
        <span
          aria-hidden="true"
          className={clsx("size-1.5 rounded-full", dark ? "bg-[#9db9ff]" : "bg-accent")}
        />
        {index}
      </span>
      <span
        className={clsx(
          "truncate font-mono text-[11px] font-medium uppercase tracking-[0.28em]",
          dark ? "text-white/50" : "text-fg-3"
        )}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={clsx(
          "h-px min-w-6 flex-1 bg-gradient-to-r to-transparent rtl:bg-gradient-to-l",
          dark ? "from-white/15" : "from-line"
        )}
      />
    </div>
  );
}
