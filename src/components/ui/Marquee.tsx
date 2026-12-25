const items = [
  "Next.js",
  "React",
  "TypeScript",
  "Supabase",
  "PostgreSQL",
  "Tailwind CSS",
  "Node.js",
  "Gemini API",
  "Git",
  "Vercel",
];

/** Infinite tech-stack marquee strip — pure CSS, pauses on hover, fades at the edges. */
export function Marquee() {
  const row = [...items, ...items];
  return (
    <div
      className="relative overflow-hidden border-y border-white/10 bg-[#070c18] py-5"
      dir="ltr"
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3b82f6]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#22d3ee]/50 to-transparent" />
      <div className="marquee-mask">
        <div className="animate-marquee flex w-max items-center hover:[animation-play-state:paused]">
          {row.map((item, i) => (
            <span
              key={i}
              className="flex items-center gap-8 pe-8 font-mono text-xs uppercase tracking-[0.3em] text-white/50"
            >
              {item}
              <span aria-hidden className="text-[#5b8cff]">
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
