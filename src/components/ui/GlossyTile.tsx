import type { LucideIcon } from "lucide-react";
import { clsx } from "clsx";

export type TileTone = "blue" | "violet" | "cyan" | "emerald" | "amber" | "rose" | "ink";

type GlossyTileProps = {
  icon: LucideIcon;
  tone?: TileTone;
  className?: string;
};

/**
 * A tactile, glossy squircle used as the icon language for the lower sections.
 * Geometry scales with the element size, so a single class (`size-12`, `size-24`,
 * or an `em` value inside a headline) keeps the rim, gloss and glyph in proportion.
 */
export function GlossyTile({ icon: Icon, tone = "blue", className }: GlossyTileProps) {
  return (
    <span data-tone={tone} className={clsx("glossy-tile", className)} aria-hidden="true">
      <span className="glossy-tile-ring" />
      <Icon className="glossy-tile-icon" strokeWidth={2.2} />
    </span>
  );
}
