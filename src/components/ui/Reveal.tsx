"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger delay in seconds. */
  delay?: number;
  y?: number;
  once?: boolean;
};

export function Reveal({ children, className, delay = 0, y = 28, once = true }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" });
        return;
      }

      gsap.fromTo(
        el,
        { opacity: 0, y, scale: 0.985, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 1,
          delay,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once,
          },
        }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className} style={{ opacity: 0, willChange: "transform, opacity" }}>
      {children}
    </div>
  );
}

/** Staggered reveal for a list of children — wraps each child in an animated item. */
export function RevealGroup({
  children,
  className,
  itemClassName,
  stagger = 0.08,
}: {
  children: ReactNode[];
  className?: string;
  itemClassName?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el.querySelectorAll("[data-reveal-item]"), { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" });
        return;
      }

      const items = el.querySelectorAll<HTMLElement>("[data-reveal-item]");
      gsap.fromTo(
        items,
        { opacity: 0, y: 26, scale: 0.985, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.9,
          stagger,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children.map((child, i) => (
        <div key={i} data-reveal-item className={itemClassName} style={{ opacity: 0 }}>
          {child}
        </div>
      ))}
    </div>
  );
}
