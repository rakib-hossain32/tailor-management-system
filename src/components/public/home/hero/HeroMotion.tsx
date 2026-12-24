"use client";

import { useEffect, useRef } from "react";

/**
 * Hero motion driver (v21) — one tiny client island for the whole
 * chalk-and-thread scene. It writes two CSS variables on the hero
 * section (--stitch 0..1 from scroll, --px/--py -1..1 pointer
 * parallax) and moves the needle along the stitch path with
 * getPointAtLength. Transform/opacity only, rAF-throttled, no
 * libraries. Reduced-motion and no-JS visitors get the finished
 * scene: CSS defaults --stitch to 1 and the needle rests at the
 * end of the seam.
 */
export function HeroMotion() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = ref.current?.closest<HTMLElement>("[data-hero-scene]");
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const path = section.querySelector<SVGPathElement>("[data-stitch-path]");
    const needle = section.querySelector<SVGGElement>("[data-needle]");
    const total = path?.getTotalLength() ?? 0;
    let raf = 0;
    let progress = 0;

    const placeNeedle = (p: number) => {
      if (!path || !needle || !total) return;
      const at = path.getPointAtLength(total * Math.min(1, Math.max(0, p)));
      const ahead = path.getPointAtLength(
        total * Math.min(1, Math.max(0, p) + 0.01),
      );
      const angle = (Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180) / Math.PI;
      needle.setAttribute(
        "transform",
        `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
      );
    };

    // The seam sews itself on load — no scroll needed to see the
    // motion (v21 waited for scroll, so it looked static). Load
    // animation carries it most of the way; scrolling finishes it.
    const started = performance.now();
    const LOAD_MS = 3400;
    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const t = Math.min(1, (performance.now() - started) / LOAD_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      const load = 0.04 + eased * 0.82;
      const scroll = 0.86 + (-rect.top / Math.max(1, rect.height)) * 0.5;
      progress = Math.min(1, Math.max(load, Math.min(scroll, 1)));
      section.style.setProperty("--stitch", progress.toFixed(3));
      placeNeedle(progress);
      if (t < 1) queue();
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      section.style.setProperty("--px", x.toFixed(3));
      section.style.setProperty("--py", y.toFixed(3));
    };

    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    section.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      section.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <span ref={ref} hidden aria-hidden />;
}
