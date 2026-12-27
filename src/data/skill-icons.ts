import { Braces, Fingerprint, FlaskConical, ShieldCheck, Table2, type LucideIcon } from "lucide-react";

export type SkillIcon =
  | { kind: "brand"; src: string; color: string }
  | { kind: "lucide"; icon: LucideIcon; color: string };

/**
 * Visual identities for every skill listed in `skillCategories`. Brand marks
 * come from Simple Icons (masked and tinted per skill); concept skills use
 * matching Lucide glyphs.
 */
export const skillIcons: Record<string, SkillIcon> = {
  // Frontend
  JavaScript: { kind: "brand", src: "/assets/skills/javascript.svg", color: "#F7DF1E" },
  TypeScript: { kind: "brand", src: "/assets/skills/typescript.svg", color: "#4B96E8" },
  React: { kind: "brand", src: "/assets/skills/react.svg", color: "#61DAFB" },
  "Next.js": { kind: "brand", src: "/assets/skills/nextdotjs.svg", color: "#FFFFFF" },
  HTML: { kind: "brand", src: "/assets/skills/html5.svg", color: "#F0653A" },
  CSS: { kind: "brand", src: "/assets/skills/css.svg", color: "#8B5CF6" },
  "Tailwind CSS": { kind: "brand", src: "/assets/skills/tailwindcss.svg", color: "#22D3EE" },

  // Backend
  "Node.js (via Next.js)": { kind: "brand", src: "/assets/skills/nodedotjs.svg", color: "#6CC24A" },
  PHP: { kind: "brand", src: "/assets/skills/php.svg", color: "#8B93D9" },
  "REST APIs": { kind: "lucide", icon: Braces, color: "#F59E0B" },
  Authentication: { kind: "lucide", icon: Fingerprint, color: "#A78BFA" },

  // Database
  Supabase: { kind: "brand", src: "/assets/skills/supabase.svg", color: "#3ECF8E" },
  PostgreSQL: { kind: "brand", src: "/assets/skills/postgresql.svg", color: "#4F83F1" },
  MySQL: { kind: "brand", src: "/assets/skills/mysql.svg", color: "#5BA7D4" },
  SQL: { kind: "lucide", icon: Table2, color: "#38BDF8" },

  // Tools
  Git: { kind: "brand", src: "/assets/skills/git.svg", color: "#F05032" },
  GitHub: { kind: "brand", src: "/assets/skills/github.svg", color: "#FFFFFF" },
  Vercel: { kind: "brand", src: "/assets/skills/vercel.svg", color: "#FFFFFF" },
  "VS Code": { kind: "brand", src: "/assets/skills/visualstudiocode.svg", color: "#2FA7F5" },

  // Additional
  "AI API Integration": { kind: "brand", src: "/assets/skills/openai.svg", color: "#FFFFFF" },
  "Application Security": { kind: "lucide", icon: ShieldCheck, color: "#34D399" },
  "Automated Testing": { kind: "lucide", icon: FlaskConical, color: "#FB7185" },
};
