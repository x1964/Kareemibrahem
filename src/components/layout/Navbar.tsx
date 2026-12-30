"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { sectionIds } from "@/lib/site";
import { scrollToHash } from "@/lib/scroll";
import { useLocale } from "@/lib/i18n";

type ActiveSection = (typeof sectionIds)[number] | null;

const dockItems = [
  { key: "contact", href: "/start", icon: "/assets/nav/chat.webp" },
  { key: "about", section: "about", icon: "/assets/nav/people.webp" },
  { key: "journey", section: "journey", icon: "/assets/nav/route.webp" },
  { key: "work", href: "/projects", icon: "/assets/nav/folder.webp" },
  { key: "expertise", section: "folders", icon: "/assets/nav/grid.webp" },
] as const;

const tooltipCls =
  "pointer-events-none absolute left-1/2 top-full z-10 mt-3 -translate-x-1/2 translate-y-[-4px] whitespace-nowrap rounded-full border border-white/10 bg-[#0c0e13] px-2.5 py-1 text-[11px] font-medium text-white/90 opacity-0 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.7)] transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100";

export function Navbar() {
  const { locale, t, setLocale } = useLocale();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isProjectsRoute = pathname === "/projects" || pathname.startsWith("/projects/");
  const isStartRoute = pathname === "/start";
  const [active, setActive] = useState<ActiveSection>(null);
  const [progress, setProgress] = useState(0);
  const navRef = useRef<HTMLElement>(null);

  // Reading progress for the hairline tucked under the dock icons.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const request = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [pathname]);

  // Highlight the section currently crossing the middle of the viewport.
  useEffect(() => {
    if (!isHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id as ActiveSection);
          }
        }
      },
      { rootMargin: "-42% 0px -52% 0px" }
    );
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [isHome]);

  // macOS-Dock style pointer proximity across the floating dock icons.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(nav.querySelectorAll<HTMLElement>("[data-nav-dock]"));
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const spread = window.innerWidth >= 640 ? 86 : 68;
      for (const item of items) {
        const rect = item.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const dist = Math.abs(event.clientX - center);
        const proximity = dist >= spread ? 0 : 0.5 * (1 + Math.cos((Math.PI * dist) / spread));
        item.style.setProperty("--nav-s", (proximity * 0.16).toFixed(3));
        item.style.setProperty("--nav-y", `${(-proximity * 3).toFixed(2)}px`);
      }
    };
    const reset = () => {
      for (const item of items) {
        item.style.removeProperty("--nav-s");
        item.style.removeProperty("--nav-y");
      }
    };

    nav.addEventListener("pointermove", onPointerMove);
    nav.addEventListener("pointerleave", reset);
    nav.addEventListener("pointercancel", reset);
    return () => {
      nav.removeEventListener("pointermove", onPointerMove);
      nav.removeEventListener("pointerleave", reset);
      nav.removeEventListener("pointercancel", reset);
    };
  }, []);

  function handleSectionClick(event: React.MouseEvent<HTMLAnchorElement>, hash: string) {
    // Route links navigate normally. On the home page, hash links smooth-scroll;
    // from another page Next navigates to `/#section` and SmoothScroll handles it.
    if (!isHome) return;
    event.preventDefault();
    scrollToHash(hash);
  }

  function handleHomeClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!isHome) return;
    event.preventDefault();
    scrollToHash("#top");
  }

  const labels = {
    contact: t.nav.contact,
    about: t.nav.about,
    journey: t.nav.journey,
    work: t.nav.work,
    expertise: t.nav.expertise,
  } as const;

  const homeLabel = locale === "ar" ? "الرئيسية" : "Home";
  const toggleLabel = locale === "ar" ? "Switch to English" : "التبديل إلى العربية";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-2">
      <nav
        ref={navRef}
        dir="ltr"
        aria-label={locale === "ar" ? "التنقل الرئيسي" : "Primary"}
        className="pointer-events-auto relative flex items-center gap-1.5 rounded-b-[22px] bg-black px-2.5 pb-3 pt-2 shadow-[0_22px_55px_-16px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.07] sm:gap-2.5 sm:rounded-b-[28px] sm:px-4 sm:pb-4 sm:pt-3"
      >
        {/* Language switch */}
        <button
          type="button"
          data-nav-dock
          onClick={() => setLocale(locale === "en" ? "ar" : "en")}
          aria-label={toggleLabel}
          className="nav-dock-item group relative inline-flex size-9 items-center justify-center rounded-[10px] bg-[#1c1e23] font-mono text-[11px] font-bold tracking-[0.04em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-6px_12px_rgba(0,0,0,0.35)] transition-colors hover:bg-[#26292f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:size-[42px] sm:rounded-[12px] sm:text-xs"
        >
          {locale === "ar" ? "EN" : "AR"}
          <span dir="auto" className={tooltipCls}>
            {toggleLabel}
          </span>
        </button>

        <ul className="flex items-center gap-1.5 sm:gap-2.5">
          {dockItems.map((item) => {
            const isRoute = "href" in item;
            const href = isRoute
              ? item.href
              : isHome
                ? `#${item.section}`
                : `/#${item.section}`;
            const label = labels[item.key];
            const isActive = isRoute
              ? item.key === "contact"
                ? isStartRoute
                : isProjectsRoute
              : isHome && active === item.section;
            return (
              <li key={item.key} className="group relative">
                <Link
                  href={href}
                  data-nav-dock
                  onClick={
                    isRoute
                      ? undefined
                      : (event) => handleSectionClick(event, `#${item.section}`)
                  }
                  aria-label={label}
                  aria-current={isActive ? (isRoute ? "page" : "location") : undefined}
                  className={clsx(
                    "nav-dock-item relative flex size-9 items-center justify-center rounded-[11px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:size-[42px] sm:rounded-[13px]",
                    isActive && "drop-shadow-[0_0_10px_rgba(255,255,255,0.28)]"
                  )}
                >
                  <Image
                    src={item.icon}
                    alt=""
                    width={88}
                    height={88}
                    sizes="44px"
                    loading="eager"
                    draggable={false}
                    className="size-full object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.4)]"
                  />
                </Link>
                {isActive && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -bottom-[7px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] sm:-bottom-[9px]"
                  />
                )}
                <span dir="auto" className={tooltipCls}>
                  {label}
                </span>
              </li>
            );
          })}
        </ul>

        {/* Brand mark / home */}
        <div className="group relative">
          <Link
            href={isHome ? "#top" : "/"}
            data-nav-dock
            onClick={handleHomeClick}
            aria-label={homeLabel}
            className="nav-dock-item flex size-9 items-center justify-center rounded-[11px] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:size-[42px] sm:rounded-[13px]"
          >
            <svg
              viewBox="0 0 32 32"
              aria-hidden="true"
              className="size-[26px] drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)] sm:size-[30px]"
              fill="currentColor"
            >
              <path d="M5.4 4h6.8v8.8L20.6 4h8.2L17.2 16.5 29.4 28h-8.8l-8.4-9.7V28H5.4Z" />
            </svg>
          </Link>
          <span dir="auto" className={tooltipCls}>
            {homeLabel}
          </span>
        </div>

        {/* Reading progress hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-[4px] h-[2px] overflow-hidden rounded-full bg-white/10 sm:inset-x-4 sm:bottom-[6px]"
        >
          <span
            className="block h-full rounded-full bg-gradient-to-r from-[#7da2ff] via-white to-[#22d3ee] transition-[width] duration-200 ease-out"
            style={{ width: `${(progress * 100).toFixed(2)}%` }}
          />
        </span>
      </nav>
    </header>
  );
}
