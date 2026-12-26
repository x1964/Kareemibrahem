"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToHash } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);
  const popPathRef = useRef<string | null>(null);

  // Remember browser back/forward navigations so we don't override the browser's
  // scroll restoration with a forced jump to the top. Store the destination path
  // so same-page hash history moves don't leak into the next push navigation.
  useEffect(() => {
    const onPopState = () => {
      popPathRef.current = window.location.pathname;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) {
      const refresh = () => ScrollTrigger.refresh();
      refresh();
      window.addEventListener("load", refresh);
      return () => window.removeEventListener("load", refresh);
    }

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;

    // Hold scrolling while the first-visit intro curtain is on screen.
    let introObserver: MutationObserver | null = null;
    let introFallback: number | null = null;
    const stopIntroLock = () => {
      introObserver?.disconnect();
      introObserver = null;
      if (introFallback !== null) {
        window.clearTimeout(introFallback);
        introFallback = null;
      }
    };
    if (document.documentElement.classList.contains("intro-pending")) {
      lenis.stop();
      const unlock = () => {
        if (document.documentElement.classList.contains("intro-pending")) return;
        lenis.start();
        stopIntroLock();
      };
      introObserver = new MutationObserver(unlock);
      introObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      introFallback = window.setTimeout(unlock, 4300);
    }

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    let active = true;
    const refresh = () => {
      if (!active) return;
      lenis.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      active = false;
      stopIntroLock();
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (window.__lenis === lenis) window.__lenis = undefined;
    };
  }, []);

  // Next.js swaps route content without remounting this layout-level component.
  // Reset scroll on push navigations, keep hash targets accurate, and refresh
  // Lenis' scroll limit + ScrollTrigger measurements once the new page is laid out.
  useLayoutEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const isPop = popPathRef.current === pathname;
    popPathRef.current = null;
    const hash = window.location.hash;

    // Lenis keeps its own scroll position; if it isn't reset in the same commit
    // as the route change, the new page can open part-way down (clamped to its height).
    if (!isPop && !hash) {
      const lenis = window.__lenis;
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo(0, 0);
    }

    let cancelled = false;
    const timers: number[] = [];
    const frames: number[] = [];

    const refresh = () => {
      if (cancelled) return;
      const lenis = window.__lenis;
      lenis?.resize();
      if (isPop && lenis) {
        // Adopt whatever scroll position the browser/Next has restored.
        const nativeY = window.scrollY;
        if (Math.abs(lenis.animatedScroll - nativeY) > 1) {
          lenis.scrollTo(nativeY, { immediate: true, force: true });
        }
      }
      ScrollTrigger.refresh();
    };

    const first = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const lenis = window.__lenis;
      lenis?.resize();

      if (!isPop && hash) {
        // Cross-page anchor link (e.g. /projects/x -> /#about): land smoothly
        // on the section with the section's own scroll-margin respected.
        scrollToHash(hash, { immediate: true });
      }

      refresh();
      frames.push(
        window.requestAnimationFrame(() => {
          refresh();
          timers.push(window.setTimeout(refresh, 220));
        })
      );
    });
    frames.push(first);

    document.fonts?.ready.then(() => refresh()).catch(() => {});

    return () => {
      cancelled = true;
      frames.forEach((id) => window.cancelAnimationFrame(id));
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [pathname]);

  return <>{children}</>;
}
