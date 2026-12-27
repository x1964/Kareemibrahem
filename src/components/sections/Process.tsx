"use client";

import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { clsx } from "clsx";
import { Container } from "@/components/ui/Container";
import { RingingPhone } from "@/components/ui/RingingPhone";
import { CALL_LINE_SHAPES } from "@/data/call-lines";
import { gsap } from "@/lib/gsap";
import { scrollToHash } from "@/lib/scroll";
import { useLocale } from "@/lib/i18n";

/** Extra question marks that multiply after "why waste time" (one is always shown). */
const MAX_MARKS = 48;
/** Seconds between each extra question mark appearing. */
const MARK_STAGGER = 0.032;
/** Timeline progress (total length 8.6s) where the "Call me now" beat starts. */
const RING_START_PROGRESS = 4.66 / 8.6;

const floatingIcons = [
  {
    src: "/assets/folders/glossy-github.png",
    className: "left-[5%] top-[14%] w-11 sm:left-[7%] sm:top-[16%] sm:w-[4.4rem]",
    rot: -10,
    drift: 0.7,
  },
  {
    src: "/assets/folders/glossy-figma.png",
    className: "right-[6%] top-[12%] w-10 sm:right-[9%] sm:top-[15%] sm:w-16",
    rot: 12,
    drift: -0.75,
  },
  {
    src: "/assets/folders/glossy-nextjs.png",
    className: "left-[9%] bottom-[13%] w-14 sm:left-[13%] sm:bottom-[16%] sm:w-[4.8rem]",
    rot: 8,
    drift: 0.9,
  },
  {
    src: "/assets/folders/glossy-react.png",
    className: "right-[8%] bottom-[16%] w-12 sm:right-[12%] sm:bottom-[19%] sm:w-[4.2rem]",
    rot: -8,
    drift: -0.85,
  },
  {
    src: "/assets/folders/glossy-flutter.png",
    className: "hidden left-[34%] top-[9%] w-11 sm:block",
    rot: 6,
    drift: -0.5,
  },
  {
    src: "/assets/folders/glossy-cloudflare.png",
    className: "hidden right-[31%] bottom-[9%] w-11 sm:block",
    rot: -12,
    drift: 0.55,
  },
] as const;

/** Natural width of one question mark, measured with a hidden clone. */
function measureMarkWidth(mark: HTMLElement | undefined): number {
  if (!mark) return 0;
  const parent = mark.parentElement;
  if (!parent) return mark.getBoundingClientRect().width;
  const clone = mark.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-proc-mark");
  clone.style.position = "absolute";
  clone.style.visibility = "hidden";
  clone.style.width = "auto";
  clone.style.opacity = "0";
  clone.style.pointerEvents = "none";
  parent.appendChild(clone);
  const width = clone.getBoundingClientRect().width;
  clone.remove();
  return width;
}

/**
 * The scroll-pinned "what will we do / how / why waste time / call me" set
 * piece: dark W + H tiles hand off to a light typographic stage where question
 * marks multiply, then resolve into a direct call-to-action above Contact.
 */
export function Process() {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const ringStopRef = useRef<() => void>(() => {});
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const callShape = CALL_LINE_SHAPES[isAr ? "ar" : "en"];

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const whatScene = root.querySelector<HTMLElement>('[data-proc-scene="what"]');
      const whyScene = root.querySelector<HTMLElement>('[data-proc-scene="why"]');
      const callScene = root.querySelector<HTMLElement>('[data-proc-scene="call"]');
      const light = root.querySelector<HTMLElement>("[data-proc-light]");
      if (!whatScene || !whyScene || !callScene || !light) return;

      const whatTiles = gsap.utils.toArray<HTMLElement>("[data-proc-tile]", root);
      const glows = gsap.utils.toArray<HTMLElement>("[data-proc-glow]", root);
      const whyLines = gsap.utils.toArray<HTMLElement>("[data-proc-why-line]", root);
      const marks = gsap.utils.toArray<HTMLElement>("[data-proc-mark]", root);
      const callLines = gsap.utils.toArray<HTMLElement>("[data-proc-call-line]", root);
      const callDots = gsap.utils.toArray<SVGPathElement>("[data-proc-call-dot]", root);
      const restWords = gsap.utils.toArray<HTMLElement>("[data-proc-rest]", root);
      const floats = gsap.utils.toArray<HTMLElement>("[data-proc-float]", root);
      const floatInners = gsap.utils.toArray<HTMLElement>("[data-proc-float-inner]", root);
      const whyRow = root.querySelector<HTMLElement>("[data-proc-why-row]");
      const whyBase = root.querySelector<HTMLElement>("[data-proc-why-base]");
      const audio = root.querySelector<HTMLAudioElement>("[data-proc-audio]");
      const phone = root.querySelector<HTMLElement>("[data-proc-phone]");

      // Enough extra "?" marks to stretch the row from wall to wall at any width.
      let rowMetrics: { key: string; natural: number; count: number } | null = null;
      const measureWallRow = () => {
        if (!whyRow || !whyBase || marks.length === 0) {
          return { natural: 0, count: 0 };
        }
        const rowWidth = whyRow.getBoundingClientRect().width;
        const baseWidth = whyBase.getBoundingClientRect().width;
        const key = `${rowWidth}|${baseWidth}`;
        if (rowMetrics?.key === key) return rowMetrics;
        const natural = measureMarkWidth(marks[0]);
        const count = natural
          ? Math.max(
              0,
              Math.min(MAX_MARKS, Math.floor((rowWidth - baseWidth) / natural))
            )
          : 0;
        rowMetrics = { key, natural, count };
        return rowMetrics;
      };

      // ---- Ringtone on the "Call me now" beat --------------------------------
      let sectionActive = false;
      let ringZone = false;
      let ringDismissed = false;
      let gestureBound = false;

      function setPhoneRinging(on: boolean) {
        if (phone) phone.dataset.ringing = on ? "true" : "false";
      }
      function stopRingtone() {
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
        setPhoneRinging(false);
      }
      function unbindRingGesture() {
        if (!gestureBound) return;
        gestureBound = false;
        window.removeEventListener("pointerdown", onRingGesture, true);
        window.removeEventListener("keydown", onRingGesture, true);
        window.removeEventListener("touchstart", onRingGesture, true);
      }
      function bindRingGesture() {
        if (gestureBound) return;
        gestureBound = true;
        window.addEventListener("pointerdown", onRingGesture, true);
        window.addEventListener("keydown", onRingGesture, true);
        window.addEventListener("touchstart", onRingGesture, true);
      }
      function onRingGesture(event: Event) {
        if (!ringZone || ringDismissed || !audio) return;
        // Clicking the handset itself means "stop", not "start".
        if (
          event.target instanceof Element &&
          event.target.closest("[data-proc-phone]")
        ) {
          return;
        }
        unbindRingGesture();
        void audio.play().catch(() => bindRingGesture());
      }
      function startRingtone() {
        if (!audio || ringDismissed) return;
        setPhoneRinging(true);
        if (!audio.paused) return;
        // Browsers may block autoplay until the first gesture; retry then.
        void audio.play().then(unbindRingGesture, bindRingGesture);
      }
      function setRingZone(inZone: boolean) {
        if (inZone === ringZone) return;
        ringZone = inZone;
        ringDismissed = false;
        if (inZone) {
          startRingtone();
        } else {
          unbindRingGesture();
          stopRingtone();
        }
      }

      const timelineState: { tl?: ReturnType<typeof gsap.timeline> } = {};
      const syncRingtone = () => {
        const progress = timelineState.tl?.progress() ?? 0;
        setRingZone(sectionActive && progress >= RING_START_PROGRESS);
      };

      // Pressing the handset in the CTA silences the ringtone (no navigation).
      ringStopRef.current = () => {
        if (!ringZone) return;
        ringDismissed = true;
        unbindRingGesture();
        stopRingtone();
      };

      gsap.set([whyScene, callScene], { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onUpdate: syncRingtone,
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            sectionActive = self.isActive;
            syncRingtone();
          },
          onRefresh: (self) => {
            sectionActive = self.isActive;
            syncRingtone();
          },
        },
      });
      timelineState.tl = tl;

      // Initial states are set explicitly (then animated with `.to`) so every
      // staggered target starts hidden instead of popping in when its beat begins.
      gsap.set(whatTiles, {
        scale: 0.9,
        y: 12,
        rotate: (i: number) => (i % 2 === 0 ? -3 : 3),
      });
      gsap.set(glows, { opacity: 0.55, scale: 0.72 });
      gsap.set(whyLines, { yPercent: 115 });
      gsap.set(callLines, { yPercent: 116, autoAlpha: 0 });
      gsap.set(floatInners, {
        scale: 0.3,
        autoAlpha: 0,
        rotate: (i: number) => (i % 2 === 0 ? -20 : 20),
      });
      gsap.set(marks, { width: 0, autoAlpha: 0 });
      // In "What?" / "إيه؟" the rest of the question is revealed on scroll and
      // pops out of the question word (its layout stays reserved, no shift).
      gsap.set(restWords, {
        autoAlpha: 0,
        x: -18,
        scale: 0.72,
        transformOrigin: "left bottom",
      });
      // Letter dots start lifted high above the line, then drop onto the
      // letters one by one while the reader scrolls through the CTA.
      callDots.forEach((dot, i) => {
        gsap.set(dot, {
          x: (i % 2 === 0 ? -1 : 1) * callShape.width * 0.034,
          y: -callShape.height * 0.8,
          scale: 0.1,
          rotate: i % 2 === 0 ? -140 : 140,
          autoAlpha: 0,
        });
      });

      // 1 — Dark stage: W tile with "what will we do?" and H tile with "how?".
      // Scene 1 is already readable at progress 0 so the section never enters blank.
      tl.to(
        whatTiles,
        { scale: 1, y: 0, rotate: 0, duration: 0.65, stagger: 0.12 },
        0
      )
        .to(glows, { opacity: 1, scale: 1, duration: 0.65, stagger: 0.12 }, 0.04)
        // "What?" / "إيه؟" (stretched) and "How?" / "إزاي؟" show first; then
        // the missing word completes the question as the reader scrolls.
        .to(
          restWords,
          { autoAlpha: 1, x: 0, scale: 1, duration: 0.55, ease: "back.out(1.9)" },
          0.48
        )
        .to(whatTiles, { y: -8, duration: 0.45, ease: "sine.inOut" }, 0.78)
        .to(whatScene, { autoAlpha: 0, y: -56, duration: 0.4, ease: "power2.in" }, 1.45)
        // 2 — The backdrop flips from night to paper.
        .to(light, { opacity: 1, duration: 0.52, ease: "power2.inOut" }, 1.52)
        .to(whyScene, { autoAlpha: 1, duration: 0.01 }, 1.86)
        .to(
          whyLines,
          { yPercent: 0, duration: 0.5, stagger: 0.09, ease: "power4.out" },
          1.92
        );

      // "Why waste time?" — question marks keep multiplying with scroll until
      // the row spans the whole wall (word on one edge, marks clipped at the other).
      marks.forEach((mark, i) => {
        tl.to(
          mark,
          {
            width: () => {
              const { natural, count } = measureWallRow();
              return i < count ? natural : 0;
            },
            autoAlpha: 1,
            duration: 0.24,
            ease: "power2.out",
          },
          2.7 + i * MARK_STAGGER
        );
      });

      // 3 — Call me now: floating glossy tiles settle in around the promise.
      tl.to(whyScene, { autoAlpha: 0, y: -60, scale: 0.985, duration: 0.42, ease: "power2.in" }, 4.45)
        .to(callScene, { autoAlpha: 1, duration: 0.01 }, 4.72)
        .to(
          callLines,
          { yPercent: 0, autoAlpha: 1, duration: 0.56, stagger: 0.1, ease: "power4.out" },
          4.78
        )
        .to(
          floatInners,
          { scale: 1, autoAlpha: 1, rotate: 0, duration: 0.5, stagger: 0.07, ease: "back.out(1.7)" },
          4.85
        );

      // Dots (nuqat / i-tittles / full stops) land on the letters in reading order.
      callDots.forEach((dot, i) => {
        tl.to(
          dot,
          {
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            autoAlpha: 1,
            duration: 0.6,
            ease: "back.out(1.9)",
          },
          5.52 + i * 0.22
        );
      });

      tl.to(
        floats,
        {
          y: (i: number, el: Element) => Number((el as HTMLElement).dataset.drift ?? 0) * -70,
          duration: 3.1,
          ease: "none",
        },
        5.4
      ).to({}, { duration: 0.1 }, 8.5);

      return () => {
        ringStopRef.current = () => {};
        unbindRingGesture();
        stopRingtone();
      };
    },
    { scope: ref, dependencies: [locale], revertOnUpdate: true }
  );

  function handleContactClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    scrollToHash("#contact");
  }

  function handlePhoneStop(event: MouseEvent<HTMLElement>) {
    event.preventDefault();
    event.stopPropagation();
    ringStopRef.current();
  }

  function handlePhoneKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      ringStopRef.current();
    }
  }

  const whatRows = [
    {
      key: "what",
      src: "/assets/showcase/service-w.webp",
      glow: "rgba(37, 99, 235, 0.55)",
    },
    {
      key: "how",
      src: "/assets/showcase/service-h.webp",
      glow: "rgba(34, 211, 238, 0.45)",
    },
  ] as const;

  return (
    <section
      ref={ref}
      id="process"
      aria-labelledby="process-heading"
      className="process-runway relative isolate overflow-x-clip bg-[#05070d]"
    >
      <div data-process-pin className="process-sticky">
        <h2 id="process-heading" className="sr-only">
          {t.process.aria}
        </h2>

        {/* Ringtone for the "Call me now" beat (stopped by clicking the handset). */}
        <audio
          data-proc-audio
          src="/audio.mpeg"
          preload="auto"
          loop
          aria-hidden="true"
        />

        {/* Dark ambient glow */}
        <div data-proc-dark aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_18%_45%,rgba(20,92,255,0.24),transparent_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_50%_at_82%_60%,rgba(34,211,238,0.12),transparent_65%)]" />
        </div>

        {/* Paper backdrop, revealed as the stage flips */}
        <div data-proc-light aria-hidden className="process-light pointer-events-none absolute inset-0 opacity-0">
          <div className="absolute inset-0 bg-[#f4f7fb]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_45%,rgba(255,255,255,0.9),transparent_70%)]" />
          <span className="absolute -start-[8%] top-[6%] select-none font-sans text-[46vw] font-black leading-none text-[#0c1222]/[0.035]">
            W
          </span>
          <span className="absolute -end-[6%] bottom-[-12%] select-none font-sans text-[40vw] font-black leading-none text-[#0c1222]/[0.03]">
            H
          </span>
        </div>

        {/* Scene 1 — What will we do? / How? */}
        <div
          data-proc-scene="what"
          className="process-scene absolute inset-0 z-10 flex items-center"
        >
          <Container>
            <div dir="ltr" className="flex flex-col items-start gap-5 sm:gap-8">
              {whatRows.map((row) => (
                <div key={row.key} className="flex items-center gap-4 sm:gap-8">
                  <span className="relative size-[clamp(3.6rem,12vw,8.25rem)] shrink-0">
                    <span
                      data-proc-glow
                      aria-hidden="true"
                      className="absolute -inset-1 rounded-full blur-2xl"
                      style={{ backgroundColor: row.glow }}
                    />
                    <span
                      data-proc-tile
                      className="relative block size-full will-change-transform"
                    >
                      <Image
                        src={row.src}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 64px, 132px"
                        className="object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]"
                        draggable={false}
                      />
                    </span>
                  </span>
                  <p className="min-w-0 font-display text-[clamp(2.15rem,8.4vw,7.4rem)] font-bold leading-[1.14] rtl:leading-[1.3]">
                    {row.key === "what" ? (
                      <span
                        dir={dir}
                        className="inline-flex flex-nowrap items-baseline gap-x-[0.14em] whitespace-nowrap text-white"
                      >
                        {isAr ? (
                          <>
                            {/* "هنعمل" is revealed on scroll, popping out of "إيه؟". */}
                            <span
                              data-proc-rest
                              className="inline-block origin-left text-[0.62em] font-medium leading-none will-change-transform"
                            >
                              {t.process.what.rest}
                            </span>
                            <span className="inline-block">{t.process.what.question}</span>
                          </>
                        ) : (
                          <>
                            <span className="inline-block">{t.process.what.question}</span>
                            {/* "will we do" is revealed on scroll, between "What" and "?". */}
                            <span
                              data-proc-rest
                              className="inline-block origin-left text-[0.62em] font-medium leading-none will-change-transform"
                            >
                              {t.process.what.rest}
                            </span>
                            <span className="inline-block">{t.process.what.end}</span>
                          </>
                        )}
                      </span>
                    ) : (
                      <span
                        dir={dir}
                        className="inline-flex flex-wrap items-baseline gap-x-[0.26em]"
                      >
                        <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                          <span
                            data-proc-word
                            dir={dir}
                            className="inline-block bg-gradient-to-r from-[#9cc2ff] via-[#5b8cff] to-[#33d6f5] bg-clip-text text-transparent will-change-transform rtl:bg-gradient-to-l"
                          >
                            {t.process.how}
                          </span>
                        </span>
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </div>

        {/* Scene 2 — Why waste time? (question marks multiply with scroll) */}
        <div
          data-proc-scene="why"
          style={{ visibility: "hidden", opacity: 0 }}
          className="process-scene absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
        >
          <div dir={dir} className="flex w-full flex-col items-center text-center">
            <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
              <span
                data-proc-why-line
                className="block font-display text-[clamp(2.25rem,9vw,8.4rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1220] rtl:leading-[1.32]"
              >
                {t.process.why[0]}
              </span>
            </span>
            <div
              data-proc-why-row
              className="mt-1 flex w-full items-baseline justify-center whitespace-nowrap sm:mt-2"
            >
              <span className="-mb-[0.16em] inline-flex shrink-0 overflow-hidden pb-[0.16em] align-bottom">
                <span
                  data-proc-why-line
                  data-proc-why-base
                  className="inline-flex items-baseline font-display text-[clamp(2.25rem,9vw,8.4rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1220] rtl:leading-[1.32]"
                >
                  <span>{t.process.why[1]}</span>
                  <span>{t.process.mark}</span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-baseline font-display text-[clamp(2.25rem,9vw,8.4rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1220] rtl:leading-[1.32]"
              >
                {Array.from({ length: MAX_MARKS }).map((_, i) => (
                  <span
                    key={i}
                    data-proc-mark
                    className="process-mark inline-block overflow-hidden"
                  >
                    {t.process.mark}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>

        {/* Scene 3 — Call me now + drifting glossy icons */}
        <div
          data-proc-scene="call"
          style={{ visibility: "hidden", opacity: 0 }}
          className="process-scene absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {floatingIcons.map((icon) => (
              <div
                key={icon.src}
                data-proc-float
                data-drift={icon.drift}
                className={clsx("absolute", icon.className)}
                style={{ rotate: `${icon.rot}deg` } as CSSProperties}
              >
                <span data-proc-float-inner className="block size-full will-change-transform">
                  <Image
                    src={icon.src}
                    alt=""
                    width={128}
                    height={128}
                    sizes="80px"
                    className="size-full object-contain drop-shadow-[0_16px_26px_rgba(15,23,42,0.28)]"
                    draggable={false}
                  />
                </span>
              </div>
            ))}
          </div>
          <Container className="relative z-10">
            <div dir={dir} className="mx-auto flex max-w-5xl flex-col items-center text-center">
              <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                <span data-proc-call-line className="block">
                  <a
                    href="#contact"
                    onClick={handleContactClick}
                    aria-label={t.process.callAria}
                    className="group pointer-events-auto inline-flex items-center justify-center font-display text-[clamp(2.4rem,8vw,6.8rem)] font-bold leading-[1.14] tracking-[-0.02em] text-[#0b1220] rtl:leading-[1.3]"
                  >
                    <span className="relative inline-flex items-center gap-[0.12em]">
                      <span>{t.process.call[0]}</span>
                      <span
                        data-proc-phone
                        role="button"
                        tabIndex={0}
                        aria-label={t.process.stopRing}
                        onClick={handlePhoneStop}
                        onKeyDown={handlePhoneKeyDown}
                        className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-transform duration-500 focus-visible:scale-110 focus-visible:ring-2 focus-visible:ring-[#145cff] group-hover:-rotate-6 group-hover:scale-110"
                      >
                        <RingingPhone className="h-[0.72em] w-auto" />
                      </span>
                      <span>{t.process.call[1]}</span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[0.08em] h-[0.07em] origin-center scale-x-100 rounded-full bg-[#145cff] opacity-35 transition-all duration-500 group-hover:scale-x-100 group-hover:opacity-100 group-focus-visible:opacity-100"
                      />
                    </span>
                  </a>
                </span>
              </span>
              <span className="mt-2 block w-full text-[clamp(1.7rem,6.2vw,5.4rem)] leading-[1.18] sm:mt-3">
                <span data-proc-call-line className="block">
                  <span className="sr-only">{t.process.callSub}</span>
                  <svg
                    viewBox={`0 0 ${callShape.width} ${callShape.height}`}
                    aria-hidden="true"
                    focusable="false"
                    className="mx-auto block h-auto max-w-full overflow-visible text-[#0b1220]"
                    style={{ width: `${callShape.width / callShape.upem}em` }}
                  >
                    <path d={callShape.base} fill="currentColor" fillRule="nonzero" />
                    {callShape.dots.map((dot, i) => (
                      <g key={i} transform={`translate(${dot.cx} ${dot.cy})`}>
                        <path
                          data-proc-call-dot
                          d={dot.d}
                          fill="currentColor"
                          className="process-call-dot"
                        />
                      </g>
                    ))}
                  </svg>
                </span>
              </span>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}
