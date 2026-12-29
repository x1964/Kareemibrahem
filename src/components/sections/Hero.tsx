"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { site } from "@/lib/site";
import { scrollToHash } from "@/lib/scroll";
import { Magnetic } from "@/components/ui/Magnetic";
import { useLocale } from "@/lib/i18n";

const ringText = Array.from("OPEN TO WORK · LET'S TALK · ").map((ch) =>
  ch === " " ? "\u00A0" : ch
);

/** Pointer-driven 3D tilt on the portrait, desktop fine pointers only. */
function createTiltController(root: HTMLElement): (() => void) | undefined {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const scene = root.querySelector<HTMLElement>("[data-hero-scene]");
  const tiltTarget = root.querySelector<HTMLElement>("[data-hero-tilt]");
  const glow = root.querySelector<HTMLElement>("[data-hero-glow]");
  if (!scene || !tiltTarget) return;

  // Smoothed values driven by GSAP's ticker — avoids spawning a tween per pointermove.
  const target = { rx: 0, ry: 0, gx: 0, gy: 0 };
  const current = { rx: 0, ry: 0, gx: 0, gy: 0 };
  let active = false;

  const onPointerMove = (event: PointerEvent) => {
    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    target.rx = -py * 8;
    target.ry = px * 10;
    target.gx = px * 28;
    target.gy = py * 28;
    active = true;
  };
  const onPointerLeave = () => {
    target.rx = 0;
    target.ry = 0;
    target.gx = 0;
    target.gy = 0;
    active = true;
  };

  const tick = (_time: number, deltaMs: number) => {
    if (!active) return;
    const factor = 1 - Math.exp(-Math.min(deltaMs, 64) / 130);
    current.rx += (target.rx - current.rx) * factor;
    current.ry += (target.ry - current.ry) * factor;
    current.gx += (target.gx - current.gx) * factor;
    current.gy += (target.gy - current.gy) * factor;

    tiltTarget.style.transform = `perspective(1400px) rotateX(${current.rx.toFixed(3)}deg) rotateY(${current.ry.toFixed(3)}deg)`;
    if (glow) {
      glow.style.transform = `translate3d(${current.gx.toFixed(2)}px, ${current.gy.toFixed(2)}px, 0)`;
    }

    const settled =
      Math.abs(target.rx - current.rx) < 0.01 &&
      Math.abs(target.ry - current.ry) < 0.01 &&
      Math.abs(target.gx - current.gx) < 0.05 &&
      Math.abs(target.gy - current.gy) < 0.05;
    if (settled) {
      current.rx = target.rx;
      current.ry = target.ry;
      current.gx = target.gx;
      current.gy = target.gy;
      active = false;
    }
  };

  scene.addEventListener("pointermove", onPointerMove);
  scene.addEventListener("pointerleave", onPointerLeave);
  gsap.ticker.add(tick);
  return () => {
    scene.removeEventListener("pointermove", onPointerMove);
    scene.removeEventListener("pointerleave", onPointerLeave);
    gsap.ticker.remove(tick);
    tiltTarget.style.transform = "";
    if (glow) glow.style.transform = "";
  };
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { locale, t } = useLocale();
  const isAr = locale === "ar";
  const headlineLines = t.hero.lines;

  // Arabic script is connected: letter-spacing and uppercase break it,
  // so small labels only get tracking/uppercase in English.
  const labelStyle = isAr
    ? "text-sm font-medium"
    : "font-mono text-[11px] font-medium uppercase tracking-[0.18em]";

  const stats = [
    { value: "2020", label: isAr ? "بدأت البناء" : "Building since" },
    { value: "04", label: isAr ? "دراسات حالة" : "Case studies" },
    { value: "AR · EN", label: isAr ? "لغتان" : "Languages" },
  ];

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Resolve targets from this section directly instead of relying on
      // selector strings, which would be scoped to whichever GSAP context
      // happens to be active if the entrance is triggered asynchronously.
      const fades = root.querySelectorAll<HTMLElement>("[data-hero-fade]");
      const lines = root.querySelectorAll<HTMLElement>("[data-hero-line] > span");
      const frame = root.querySelector<HTMLElement>("[data-hero-frame]");
      const portrait = root.querySelector<HTMLElement>("[data-hero-portrait]");
      const floats = root.querySelectorAll<HTMLElement>("[data-hero-float]");

      const buildEntrance = () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

        if (fades.length) {
          tl.fromTo(
            fades,
            { opacity: 0, y: 22 },
            { opacity: 1, y: 0, duration: 0.9, stagger: 0.09 },
            0.12
          );
        }
        if (lines.length) {
          tl.fromTo(
            lines,
            { yPercent: 115 },
            { yPercent: 0, duration: 1.15, stagger: 0.12 },
            0.28
          );
        }
        if (frame) {
          tl.fromTo(
            frame,
            { opacity: 0, scale: 0.94, rotate: isAr ? -3 : 3 },
            { opacity: 1, scale: 1, rotate: 0, duration: 1.3, ease: "power3.out" },
            0.3
          );
        }
        if (portrait) {
          tl.fromTo(
            portrait,
            { scale: 1.12 },
            { scale: 1, duration: 1.6, ease: "power3.out" },
            0.3
          );
        }
        if (floats.length) {
          tl.fromTo(
            floats,
            { opacity: 0, y: 18, scale: 0.94 },
            { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.12, ease: "back.out(1.6)" },
            0.9
          );
        }
      };

      // Wait for the first-visit intro curtain to start lifting, so the hero
      // entrance is actually seen (with a safety timeout if the event is missed).
      let cleanupIntro: (() => void) | undefined;
      if (document.documentElement.classList.contains("intro-pending")) {
        let started = false;
        let rafId = 0;
        const start = () => {
          if (started) return;
          started = true;
          // The event is dispatched from inside the intro timeline's callback;
          // defer a frame so the new timeline isn't attached to its context.
          rafId = window.requestAnimationFrame(buildEntrance);
        };
        const fallback = window.setTimeout(start, 3800);
        window.addEventListener("kareem:intro-done", start);
        cleanupIntro = () => {
          window.clearTimeout(fallback);
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("kareem:intro-done", start);
        };
      } else {
        buildEntrance();
      }

      return () => cleanupIntro?.();
    },
    { scope: ref }
  );

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    return createTiltController(root);
  }, []);

  return (
    <section
      id="top"
      ref={ref}
      className="relative isolate overflow-hidden bg-[#070c18] pt-16 text-white lg:pt-[72px]"
      aria-label={isAr ? "المقدمة" : "Introduction"}
    >
      {/* Ambient backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_-10%,rgba(20,92,255,0.42),transparent_65%)]" />
        <div className="animate-aurora absolute -start-40 top-1/3 size-[520px] rounded-full bg-[#22d3ee]/10 blur-[140px]" />
        <div className="animate-aurora-rev absolute -end-40 bottom-0 size-[620px] rounded-full bg-[#145cff]/25 blur-[160px]" />
        <div className="animate-aurora absolute start-1/3 top-0 size-[340px] rounded-full bg-[#3b82f6]/10 blur-[120px] [animation-delay:-6s]" />
        <div className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_75%_70%_at_50%_35%,black,transparent)]" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100svh-64px)] w-full max-w-[1400px] flex-col px-5 sm:px-8 lg:min-h-[calc(100svh-72px)] lg:px-12">
        <div className="grid flex-1 items-center gap-10 py-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6 sm:py-14 md:gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10 lg:py-12">
          {/* Copy */}
          <div className="relative">
            {/* Compact portrait beside the copy on small screens */}
            <div data-hero-fade className="mb-7 flex items-center gap-4 sm:hidden">
              <div className="relative shrink-0 rounded-[1.4rem] bg-gradient-to-br from-white/45 via-white/5 to-[#3b82f6]/80 p-px shadow-[0_18px_45px_-18px_rgba(20,92,255,0.85)]">
                <div className="relative h-[100px] w-20 overflow-hidden rounded-[calc(1.4rem-1px)] bg-[#0b1426]">
                  <Image
                    src="/images/portrait.webp"
                    alt={isAr ? "صورة شخصية لكريم إبراهيم" : "Portrait of Kareem Ibrahem"}
                    fill
                    sizes="80px"
                    className="object-cover object-[center_14%]"
                    loading="eager"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[calc(1.4rem-1px)] ring-1 ring-inset ring-white/10"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#070c18]/75 to-transparent"
                  />
                </div>
                <span
                  aria-hidden
                  className="absolute -bottom-1 -end-1 flex size-4 items-center justify-center rounded-full border-2 border-[#070c18] bg-emerald-400"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[1.65rem] font-medium leading-[1.2] tracking-tight text-white">
                  {isAr ? "كريم إبراهيم" : "Kareem Ibrahem"}
                </p>
                <p className="mt-1 text-sm font-medium text-[#8fb0ff]">
                  {isAr ? "مطوّر متكامل" : site.role}
                </p>
                <span className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-white/80 backdrop-blur">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                  </span>
                  {t.hero.available}
                </span>
              </div>
            </div>

            <div data-hero-fade className="hidden items-center sm:flex">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/80 backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                {t.hero.available}
              </span>
            </div>

            {/* Name + role */}
            <div data-hero-fade className="hidden items-center gap-3 sm:flex sm:mt-7 lg:mt-9">
              <span
                aria-hidden
                className="h-px w-10 bg-gradient-to-r from-accent to-cyan-300 rtl:bg-gradient-to-l"
              />
              <p className={labelStyle}>
                <span className="text-white">{site.name}</span>
                <span className="mx-2 text-white/25" aria-hidden>
                  /
                </span>
                <span className="text-[#8fb0ff]">{isAr ? "مطوّر متكامل" : site.role}</span>
              </p>
            </div>

            <h1 className="mt-0 font-display text-[2.3rem] font-medium leading-[1.15] tracking-[-0.03em] text-white sm:mt-5 sm:text-[2.1rem] sm:leading-[1.1] md:mt-6 md:text-[2.75rem] lg:text-[4.1rem] xl:text-[4.7rem]">
              {headlineLines.map((line, i) => {
                const last = i === headlineLines.length - 1;
                return (
                  <span key={line} data-hero-line className="block overflow-hidden pb-1.5">
                    <span className="block will-change-transform">
                      {last ? (
                        <span className="bg-gradient-to-r from-[#5b8cff] via-[#7dd3fc] to-[#5b8cff] bg-clip-text text-transparent rtl:bg-gradient-to-l">
                          <span className="text-shimmer bg-gradient-to-r from-[#5b8cff] via-[#7dd3fc] to-[#5b8cff] bg-clip-text text-transparent rtl:bg-gradient-to-l">
                            {line}
                          </span>
                        </span>
                      ) : (
                        line
                      )}
                    </span>
                  </span>
                );
              })}
            </h1>

            <p
              data-hero-fade
              className="mt-6 max-w-xl text-base leading-relaxed text-white/65 sm:text-[15px] sm:leading-relaxed md:text-base lg:mt-7 lg:text-lg lg:leading-relaxed"
            >
              {t.hero.description}
            </p>

            {/* Actions */}
            <div data-hero-fade className="mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:mt-9">
              <Magnetic>
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-medium text-white shadow-[0_18px_50px_-16px_rgba(20,92,255,0.9)] transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:px-7 lg:py-4"
                >
                  {t.hero.work}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                </Link>
              </Magnetic>
              <Magnetic>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToHash("#contact");
                  }}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-white backdrop-blur transition-colors hover:border-white/35 hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:px-7 lg:py-4"
                >
                  {t.hero.talk}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                </a>
              </Magnetic>
              <a
                href={site.cvPath}
                download="Kareem-Ibrahem-CV.pdf"
                className="group relative z-10 inline-flex items-center gap-2 px-2.5 py-3.5 text-sm font-medium text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:px-3 lg:py-4"
              >
                {t.hero.cv}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
              </a>
            </div>

            {/* Quick facts */}
            <dl
              data-hero-fade
              className="mt-8 grid max-w-lg grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur rtl:divide-x-reverse lg:mt-10"
            >
              {stats.map((s) => (
                <div key={s.label} className="px-4 py-3.5 lg:px-5 lg:py-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40 rtl:font-sans rtl:text-xs rtl:tracking-normal">
                    {s.label}
                  </dt>
                  <dd className="mt-1 font-display text-base font-medium tracking-tight text-white sm:text-lg lg:text-xl">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Portrait — inline beside the copy from small tablets up */}
          <div
            data-hero-fade
            data-hero-scene
            className="relative mx-auto hidden w-[172px] [perspective:1400px] sm:block md:w-[240px] lg:w-full lg:max-w-[430px]"
          >
            <div data-hero-tilt className="relative will-change-transform">
            {/* Glow */}
            <div
              data-hero-glow
              aria-hidden
              className="absolute -inset-5 -z-10 bg-[radial-gradient(circle_at_30%_20%,rgba(125,211,252,0.4),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(20,92,255,0.55),transparent_60%)] blur-2xl lg:-inset-8"
            />

            {/* Rotating conic halo */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-8 -z-10 opacity-60 blur-3xl"
            >
              <div className="spin-slow size-full rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(20,92,255,0.65)_70deg,transparent_140deg,rgba(34,211,238,0.55)_220deg,transparent_300deg)]" />
            </div>

            {/* Gradient frame */}
            <div
              data-hero-frame
              className="relative rounded-[1.75rem] bg-gradient-to-br from-white/35 via-white/5 to-[#3b82f6]/70 p-px shadow-[0_45px_110px_-35px_rgba(0,0,0,0.9)] lg:rounded-[2.25rem]"
            >
              <div className="animate-float portrait-sheen relative aspect-[4/5] overflow-hidden rounded-[calc(1.75rem-1px)] bg-[#0b1426] lg:rounded-[calc(2.25rem-1px)]">
                <div data-hero-portrait className="absolute inset-0">
                  <Image
                    src="/images/portrait.webp"
                    alt={isAr ? "صورة شخصية لكريم إبراهيم" : "Portrait of Kareem Ibrahem"}
                    fill
                    sizes="(max-width: 767px) 172px, (max-width: 1023px) 240px, (max-width: 1400px) 38vw, 430px"
                    className="object-cover object-[center_16%]"
                    loading="eager"
                    fetchPriority="high"
                  />
                </div>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#070c18]/90 via-[#070c18]/25 to-transparent"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[calc(1.75rem-1px)] ring-1 ring-inset ring-white/10 lg:rounded-[calc(2.25rem-1px)]"
                />

                {/* Location chip */}
                <div
                  data-hero-float
                  className="absolute bottom-2.5 start-2.5 hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#070c18]/65 px-2.5 py-1.5 text-[10px] font-medium text-white backdrop-blur-md md:inline-flex md:bottom-3 md:start-3 md:gap-2 md:px-3.5 md:py-2 md:text-xs lg:bottom-4 lg:start-4"
                >
                  <MapPin className="size-3.5 text-[#7dd3fc]" aria-hidden />
                  {isAr ? "مصر" : site.location}
                  <span aria-hidden className="h-3 w-px bg-white/20" />
                  <span className="text-white/65">{isAr ? "عن بُعد · عالميًا" : "Remote · Worldwide"}</span>
                </div>
              </div>
            </div>

            {/* Floating focus chip */}
            <div
              data-hero-float
              className="absolute -end-2 -top-5 hidden items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0b1426]/80 px-4 py-3 text-xs font-medium text-white shadow-2xl backdrop-blur-xl lg:inline-flex lg:-end-5"
            >
              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-accent/25 text-[#9db9ff]">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <span>
                <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                  {isAr ? "التركيز" : "Focus"}
                </span>
                {isAr ? "ويب متكامل · ذكاء اصطناعي" : "Full-Stack · AI"}
              </span>
            </div>

            {/* Rotating availability badge */}
            <div
              data-hero-float
              className="absolute -bottom-4 -end-2 size-14 md:-bottom-5 md:size-24 lg:-bottom-7 lg:-end-5 lg:size-28"
            >
              <div className="relative flex size-full items-center justify-center rounded-full border border-white/15 bg-[#070c18]/90 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl">
                {/* Circular text built from individual glyphs (CSS-only, reliable across browsers) */}
                <div
                  dir="ltr"
                  aria-hidden
                  className="spin-slow absolute inset-0 font-mono font-semibold text-white/70 [--ring-radius:20px] text-[6px] md:[--ring-radius:34px] md:text-[8px] lg:[--ring-radius:41px] lg:text-[9.5px]"
                >
                  {ringText.map((ch, i) => (
                    <span
                      key={i}
                      className="absolute left-1/2 top-1/2 leading-none"
                      style={{
                        transform: `translate(-50%, -50%) rotate(${(i * 360) / ringText.length}deg) translateY(calc(-1 * var(--ring-radius)))`,
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <span className="inline-flex size-7 items-center justify-center rounded-full bg-accent text-white shadow-[0_10px_24px_-8px_rgba(20,92,255,0.9)] md:size-9 lg:size-10">
                  <ArrowUpRight className="size-3 rtl:-scale-x-100 md:size-3.5 lg:size-4" aria-hidden />
                </span>
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Bottom meta strip */}
        <div
          data-hero-fade
          className={`flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6 text-white/45 ${labelStyle}`}
        >
          <span>{t.hero.stack}</span>
          <span className="hidden items-center gap-2.5 sm:inline-flex">
            {t.hero.scroll}
            <span aria-hidden className="relative h-4 w-px overflow-hidden bg-white/15">
              <span className="scroll-cue absolute inset-x-0 top-0 h-2 bg-[#7da2ff]" />
            </span>
            <ArrowDown className="size-3.5 animate-bounce motion-reduce:animate-none" aria-hidden />
          </span>
          <span>
            {isAr ? "منذ 2020" : "Est. 2020"} · {isAr ? "مصر" : site.location}
          </span>
        </div>
      </div>
    </section>
  );
}
