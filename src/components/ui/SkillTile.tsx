import type { CSSProperties } from "react";
import { clsx } from "clsx";
import { skillIcons } from "@/data/skill-icons";

function maskStyle(src: string): CSSProperties {
  return {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
  };
}

type SkillTileProps = {
  name: string;
  index?: number;
  className?: string;
  tileClassName?: string;
  showTip?: boolean;
};

/**
 * One skill rendered as a glassy icon tile. Brand marks are masked and tinted
 * with `--skill-color`; concept skills fall back to a Lucide glyph. The label
 * stays accessible via `aria-label` and appears as a tooltip on hover when
 * `showTip` is enabled.
 */
export function SkillTile({
  name,
  index = 0,
  className,
  tileClassName = "size-11 sm:size-[3.35rem]",
  showTip = true,
}: SkillTileProps) {
  const meta = skillIcons[name];
  if (!meta) return null;
  const Glyph = meta.kind === "lucide" ? meta.icon : null;

  return (
    <span
      className={clsx("skill-item relative block", className)}
      style={{ "--skill-color": meta.color, "--skill-i": index } as CSSProperties}
    >
      <span data-skill-pop className="block">
        <span
          role="img"
          aria-label={name}
          className={clsx("skill-tile grid place-items-center", tileClassName)}
        >
          {meta.kind === "brand" ? (
            <span aria-hidden="true" className="skill-logo" style={maskStyle(meta.src)} />
          ) : Glyph ? (
            <Glyph aria-hidden="true" className="skill-lucide" strokeWidth={1.9} />
          ) : null}
          {showTip ? (
            <span aria-hidden="true" dir="ltr" className="skill-tip">
              {name}
            </span>
          ) : null}
        </span>
      </span>
    </span>
  );
}
