"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { Container } from "@/components/ui/Container";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";

/** Glossy tiles, in copy order (web, structure, feel, future). */
const featureIcons = [
  "/assets/showcase/feature-next.webp",
  "/assets/showcase/feature-react.webp",
  "/assets/showcase/feature-silk-royal.webp",
  "/assets/showcase/feature-silk-olive.webp",
] as const;

/** Service row marks (web, automation, performance, build, AI). */
const serviceIcons = [
  "/assets/showcase/service-w.webp",
  "/assets/showcase/service-a.webp",
  "/assets/showcase/service-h.webp",
  "/assets/showcase/service-b.webp",
  "/assets/showcase/service-a.webp",
] as const;

/** Mid-flight tilt per tile, in copy order. */
const flightTilt = [-9, 7, -6, 8] as const;

/**
 * Entrance pose per tile, in copy order: offset from the stage centre as a
 * fraction of the stage width/height, plus resting tilt in degrees.
 */
const enterPose = [
  { x: 0.03, y: -0.11, r: -11 },
  { x: 0.06, y: 0.02, r: 9 },
  { x: -0.16, y: 0.01, r: -8 },
  { x: 0.115, y: 0.15, r: 10 },
] as const;

export function Showcase() {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const stage = root.querySelector<HTMLElement>("[data-showcase-stage]");
      const stageA = root.querySelector<HTMLElement>("[data-showcase-a]");
      const stageB = root.querySelector<HTMLElement>("[data-showcase-b]");
      const ghost = root.querySelector<HTMLElement>("[data-showcase-ghost]");
      const icons = gsap.utils.toArray<HTMLElement>("[data-feature-icon]");
      const copies = gsap.utils.toArray<HTMLElement>("[data-feature-copy]");
      const rowIcons = gsap.utils.toArray<HTMLElement>("[data-service-icon]");
      const rowCopies = gsap.utils.toArray<HTMLElement>("[data-service-copy]");
      if (!stage || !stageA || !stageB || icons.length !== 4 || rowIcons.length !== 5) return;

      const art = icons.map((icon) => icon.querySelector<HTMLElement>("[data-morph-art]"));
      const rowIconInners = rowIcons.map((icon) =>
        icon.querySelector<HTMLElement>("[data-service-icon-inner]")
      );

      // Live flight targets, re-measured whenever ScrollTrigger refreshes (fonts,
      // locale swap, resize). Feature cards and service icon shells are never
      // transformed themselves, so their layout rects stay reliable.
      const dx = [0, 0, 0, 0];
      const dy = [0, 0, 0, 0];
      const scale = [1, 1, 1, 1];
      // Where each tile waits in the opening cluster, relative to its column.
      const enterDx = [0, 0, 0, 0];
      const enterDy = [0, 0, 0, 0];
      const enterScale = [1, 1, 1, 1];

      function measure() {
        if (!icons.length || rowIcons.length < 4) return;
        const stageRect = stage!.getBoundingClientRect();
        const clusterScale = window.innerWidth < 640 ? 0.42 : 0.32;
        icons.forEach((icon, i) => {
          const card = icon.closest<HTMLElement>("[data-feature-card]");
          const target = rowIcons[i];
          if (!card || !target) return;
          const cardRect = card.getBoundingClientRect();
          const baseW = icon.offsetWidth || 1;
          const baseH = icon.offsetHeight || 1;
          const baseCx = cardRect.left + cardRect.width / 2;
          const baseCy = cardRect.top + baseH / 2;
          const targetRect = target.getBoundingClientRect();
          dx[i] = targetRect.left + targetRect.width / 2 - baseCx;
          dy[i] = targetRect.top + targetRect.height / 2 - baseCy;
          scale[i] = targetRect.width / baseW;

          const pose = enterPose[i];
          const clusterX = stageRect.left + stageRect.width * (0.5 + pose.x);
          const clusterY = stageRect.top + stageRect.height * (0.5 + pose.y);
          enterDx[i] = clusterX - baseCx;
          enterDy[i] = clusterY - baseCy;
          enterScale[i] = clusterScale;
        });
      }

      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      // The service list overlays the feature grid. Its copy and icon shells
      // start hidden; the four feature tiles fly into the first four shells.
      gsap.set(stageB, { autoAlpha: 1, pointerEvents: "none" });
      gsap.set(icons, { zIndex: 30 });
      gsap.set(copies, { autoAlpha: 0, y: 26, filter: "blur(8px)" });
      gsap.set(rowIcons, { autoAlpha: 0 });
      gsap.set(rowCopies, { autoAlpha: 0, y: 16, filter: "blur(8px)" });
      gsap.set(art, { autoAlpha: 0 });
      if (rowIconInners[4]) gsap.set(rowIconInners[4], { scale: 0.35 });

      // One pinned timeline drives the whole set piece:
      //   enter → settle → hold → fly into the service list.
      const FLIGHT = 0.5;
      const STAGGER = 0.075;
      const ENTER = 0.68;
      const SETTLE_AT = 0.42;
      const HOLD_END = 1.17;
      const START = HOLD_END + 0.03;

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      // 0. Entrance — the four tiles wait as a small tilted cluster near the
      //    centre with a ghost headline behind them, then fan out into their
      //    columns while the title and copy sharpen into view.
      icons.forEach((icon, i) => {
        tl.fromTo(
          icon,
          {
            x: () => enterDx[i],
            y: () => enterDy[i],
            scale: () => enterScale[i],
            rotation: enterPose[i].r,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: ENTER,
            ease: "power3.out",
          },
          i * STAGGER
        );
      });

      if (ghost) {
        tl.fromTo(
          ghost,
          { autoAlpha: 0.08, scale: 0.98, filter: "blur(0px)" },
          {
            autoAlpha: 0,
            scale: 1.05,
            filter: "blur(10px)",
            duration: 0.5,
            ease: "power1.in",
          },
          0.12
        );
      }

      tl.fromTo(
        copies,
        { autoAlpha: 0, y: 26, filter: "blur(8px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.36,
          stagger: 0.055,
          ease: "power2.out",
        },
        SETTLE_AT
      );

      // A short breath on the resting grid before the cards give way.
      tl.to({}, { duration: HOLD_END - (SETTLE_AT + 0.36 + 0.055 * 3) }, SETTLE_AT + 0.36 + 0.055 * 3);

      // 1. Feature copy dissolves as the flight begins.
      tl.to(
        copies,
        {
          autoAlpha: 0,
          y: 14,
          filter: "blur(6px)",
          duration: 0.15,
          stagger: 0.025,
          ease: "power2.in",
        },
        START - 0.12
      );

      // 2. Each tile flies from its column into its service-row slot, shrinking
      //    as it travels. Near arrival it morphs into the matching service icon.
      icons.forEach((icon, i) => {
        const start = START + i * STAGGER;
        const arrival = start + FLIGHT;

        tl.to(
          icon,
          {
            x: () => dx[i],
            y: () => dy[i],
            scale: () => scale[i],
            duration: FLIGHT,
            ease: "power3.inOut",
          },
          start
        )
          .to(
            icon,
            { rotation: flightTilt[i], duration: FLIGHT * 0.45, ease: "power2.out" },
            start
          )
          .to(
            icon,
            { rotation: 0, duration: FLIGHT * 0.55, ease: "power2.inOut" },
            start + FLIGHT * 0.45
          )
          .to(
            art[i],
            { autoAlpha: 1, duration: 0.12, ease: "power1.inOut" },
            arrival - 0.15
          )
          // Hand off from the flying tile to the matching list row in place.
          .to(icon, { autoAlpha: 0, duration: 0.02 }, arrival)
          .to(rowIcons[i], { autoAlpha: 1, duration: 0.02 }, arrival)
          .to(
            rowCopies[i],
            { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.15, ease: "power2.out" },
            arrival + 0.015
          );
      });

      // 3. The fifth service (AI) settles in last, with its copy.
      const fifthAt = START + FLIGHT + 3 * STAGGER + 0.07;
      tl.to(rowIcons[4], { autoAlpha: 1, duration: 0.1, ease: "power1.out" }, fifthAt)
        .to(rowIconInners[4], { scale: 1, duration: 0.22, ease: "back.out(1.7)" }, fifthAt)
        .to(
          rowCopies[4],
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.16, ease: "power2.out" },
          fifthAt + 0.06
        )
        .set(stageA, { pointerEvents: "none" })
        .to({}, { duration: 0.16 });

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
      };
    },
    { scope: ref }
  );

  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  return (
    <section
      id="showcase"
      ref={ref}
      aria-labelledby="showcase-heading"
      className="showcase-runway relative bg-white text-[#0c1222]"
    >
      <div data-showcase-pin className="showcase-sticky">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_45%,rgba(20,92,255,0.035),transparent_70%)]"
        />
        <p
          data-showcase-ghost
          aria-hidden="true"
          dir="auto"
          className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center px-6 text-center opacity-0"
        >
          <span className="block max-w-[12ch] font-sans text-[clamp(2.5rem,8.4vw,8rem)] font-black leading-[1.02] tracking-[-0.045em] text-[#0c1222]">
            {t.showcase.intro}
          </span>
        </p>
        <Container className="relative z-10 flex h-full w-full flex-col justify-center">
          <h2 id="showcase-heading" className="sr-only">
            {t.showcase.aria}
          </h2>

          <div
            data-showcase-stage
            className="showcase-stage relative flex min-h-[min(72svh,640px)] items-center justify-center"
          >
            {/* Resting state — four glossy feature columns */}
            <div data-showcase-a dir={dir} className="w-full">
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-8 xl:gap-x-10">
                {t.showcase.features.map((feature, i) => (
                  <article
                    key={feature.title}
                    data-feature-card
                    className="group flex flex-col items-center"
                  >
                    <div
                      data-feature-icon
                      className="relative aspect-square w-[clamp(6.75rem,32vw,8.6rem)] will-change-transform sm:w-[clamp(9.5rem,21vw,12.5rem)] lg:w-[clamp(9.5rem,15.5vw,14rem)]"
                    >
                      <Image
                        src={featureIcons[i]}
                        alt=""
                        fill
                        sizes="(max-width: 639px) 32vw, (max-width: 1023px) 22vw, 224px"
                        className="feature-icon-img object-contain drop-shadow-[0_26px_32px_rgba(15,23,42,0.18)]"
                        draggable={false}
                      />
                      <Image
                        data-morph-art
                        src={serviceIcons[i]}
                        alt=""
                        fill
                        sizes="(max-width: 639px) 32vw, (max-width: 1023px) 22vw, 224px"
                        className="feature-icon-img pointer-events-none absolute inset-0 object-contain opacity-0"
                        draggable={false}
                      />
                    </div>
                    <div
                      data-feature-copy
                      className="mt-4 w-full text-start will-change-transform sm:mt-6 lg:mt-7"
                    >
                      <h3 className="font-sans text-[1.1rem] font-bold leading-[1.3] tracking-[-0.015em] text-[#0c1222] sm:text-[1.45rem] lg:text-[1.7rem] xl:text-[2.1rem]">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-[0.84rem] leading-[1.8] text-[#667085] sm:mt-3 sm:text-[0.96rem] sm:leading-[1.85] lg:text-[1.02rem] xl:text-[1.06rem]">
                        {feature.body}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Scrolled state — five service rows stacked vertically */}
            <div data-showcase-b dir="ltr" className="showcase-b absolute inset-0">
              <ol
                aria-label={t.showcase.servicesAria}
                className="mx-auto flex h-full w-full flex-col justify-center gap-3 ps-1 sm:gap-5 sm:ps-6 lg:gap-6 lg:ps-12 xl:ps-16"
              >
                {t.showcase.services.map((service, i) => (
                  <li
                    key={`${service.title}-${i}`}
                    data-service-row
                    className="group flex items-center gap-3.5 sm:gap-5 lg:gap-9"
                  >
                    <span
                      data-service-icon
                      className="relative size-11 shrink-0 sm:size-14 lg:size-[4.25rem]"
                    >
                      <span
                        data-service-icon-inner
                        className="relative block size-full overflow-hidden rounded-[24%] shadow-[0_8px_16px_-6px_rgba(15,23,42,0.35)]"
                      >
                        <Image
                          src={serviceIcons[i]}
                          alt=""
                          fill
                          sizes="(max-width: 639px) 44px, 68px"
                          className="service-icon-img object-contain"
                          draggable={false}
                        />
                      </span>
                    </span>
                    <div data-service-copy className="min-w-0">
                      <h3
                        dir="auto"
                        className="font-sans text-[1.85rem] font-black leading-[1.05] tracking-[-0.02em] text-[#0c1222] sm:text-[2.4rem] lg:text-[3.15rem] xl:text-[3.5rem]"
                      >
                        {service.title}
                      </h3>
                      <p
                        dir="auto"
                        className="mt-1 text-[0.82rem] leading-snug text-[#667085] sm:mt-1.5 sm:text-[0.95rem] lg:text-[1.06rem]"
                      >
                        {service.subtitle}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
