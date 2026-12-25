"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

/**
 * Cinematic first-visit curtain. The inline boot script in the root layout adds
 * `intro-pending` to <html> before paint, so this overlay covers the hero until
 * it plays, then lifts to reveal the hero animation in sync. Skipped entirely
 * for reduced-motion users, repeat visits in the same session, and non-home pages.
 */
export function IntroCurtain() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = document.documentElement;
      const overlay = ref.current;
      if (!overlay || !root.classList.contains("intro-pending")) return;

      let announced = false;
      const announce = () => {
        if (announced) return;
        announced = true;
        window.dispatchEvent(new Event("kareem:intro-done"));
      };

      const finish = () => {
        announce();
        root.classList.remove("intro-pending");
        root.classList.add("intro-seen");
        try {
          window.sessionStorage.setItem("ki-intro-seen", "1");
        } catch {
          // Storage unavailable (private mode) — the curtain still dismisses.
        }
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }

      const counter = overlay.querySelector<HTMLElement>("[data-intro-count]");
      const progress = { value: 0 };

      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
        onComplete: finish,
      });

      tl.fromTo(
        "[data-intro-mark]",
        { yPercent: 115, rotate: 2 },
        { yPercent: 0, rotate: 0, duration: 0.95 },
        0.1
      )
        .fromTo(
          "[data-intro-sub]",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.42
        )
        .fromTo(
          "[data-intro-bar]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: "power2.inOut" },
          0.12
        )
        .fromTo(
          "[data-intro-line]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: "power2.inOut" },
          0.12
        )
        .to(
          progress,
          {
            value: 100,
            duration: 1,
            ease: "power2.inOut",
            onUpdate: () => {
              if (counter) counter.textContent = String(Math.round(progress.value)).padStart(3, "0");
            },
          },
          0.12
        )
        .to(
          "[data-intro-content]",
          { opacity: 0, y: -18, duration: 0.45, ease: "power2.in" },
          0.98
        )
        .call(announce, undefined, 1.05)
        .to(overlay, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, 1.05);
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      className="intro-overlay fixed inset-0 z-[300] items-center justify-center overflow-hidden bg-[#070c18] text-white"
      dir="ltr"
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_-10%,rgba(20,92,255,0.45),transparent_65%)]" />
        <div className="bg-grid-dark absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)]" />
        <div className="animate-aurora absolute -end-24 top-1/4 size-72 rounded-full bg-[#22d3ee]/10 blur-[110px]" />
      </div>

      <div
        data-intro-line
        style={{ transform: "scaleX(0)" }}
        className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-accent via-[#7da2ff] to-cyan-300"
      />

      <div
        data-intro-content
        className="relative flex w-full max-w-[1400px] flex-col px-6 sm:px-10 lg:px-14"
      >
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
          <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
          Portfolio — 2026
        </div>
        <div className="mt-6 overflow-hidden pb-2">
          <div
            data-intro-mark
            style={{ transform: "translateY(115%) rotate(2deg)" }}
            className="font-display text-[clamp(2.4rem,9vw,7rem)] font-medium leading-[1.05] tracking-[-0.04em] text-white"
          >
            KAREEM <span className="text-[#7da2ff]">IBRAHEM</span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
          <p
            data-intro-sub
            className="font-mono text-[11px] uppercase tracking-[0.28em] text-white/45"
          >
            Full-Stack Developer · AI Experiences
          </p>
          <p className="font-mono text-3xl font-medium tabular-nums text-white sm:text-4xl">
            <span data-intro-count>000</span>
            <span className="text-white/30">%</span>
          </p>
        </div>
        <div className="mt-5 h-px w-full overflow-hidden bg-white/10">
          <div
            data-intro-bar
            style={{ transform: "scaleX(0)" }}
            className="h-full origin-left bg-gradient-to-r from-accent via-[#7da2ff] to-cyan-300"
          />
        </div>
      </div>
    </div>
  );
}
