export type ScrollToHashOptions = {
  /** Jump immediately instead of animating (used after route transitions). */
  immediate?: boolean;
};

/**
 * Smoothly scroll to an in-page anchor (or the top) while keeping Lenis and
 * native scrolling in sync. The CSS `scroll-margin-top` on sections accounts
 * for the fixed header, so no extra offset is applied here.
 */
export function scrollToHash(hash: string, options?: ScrollToHashOptions) {
  if (typeof window === "undefined") return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const immediate = Boolean(options?.immediate || prefersReduced);
  const lenis = window.__lenis;

  // Let the header stay visible while an anchor scroll is in progress.
  window.dispatchEvent(new CustomEvent("kareem:scroll-start"));

  if (hash === "#top") {
    if (lenis) {
      lenis.scrollTo(0, { offset: 0, immediate, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: immediate ? "auto" : "smooth" });
    }
    return;
  }

  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;

  if (lenis) {
    lenis.scrollTo(target, { offset: 0, immediate, force: true });
    return;
  }

  target.scrollIntoView({ behavior: immediate ? "auto" : "smooth", block: "start" });
}
