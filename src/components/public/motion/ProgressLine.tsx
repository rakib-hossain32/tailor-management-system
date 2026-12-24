"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll-linked progress thread for journeys/timelines: a gold line
 * that draws itself as the visitor scrolls through the steps.
 * Transform-only (scaleY / scaleX), rAF-throttled, one passive
 * listener. Without JS or with reduced motion the line is simply
 * fully drawn.
 */
export function ProgressLine({
  orientation = "vertical",
  className = "",
}: {
  orientation?: "vertical" | "horizontal";
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = parent.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(
        1,
        Math.max(0, (vh * 0.72 - rect.top) / Math.max(1, rect.height)),
      );
      el.style.transform =
        orientation === "vertical" ? `scaleY(${progress})` : `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [orientation]);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`progress-line ${orientation === "vertical" ? "origin-top" : "origin-left"} ${className}`}
    />
  );
}
