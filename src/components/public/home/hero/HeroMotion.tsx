"use client";

import { useEffect, useRef } from "react";

/**
 * Hero motion driver (v21, cursor needle v25) — one tiny client
 * island for the chalk-and-thread scene:
 *  - the gold seam sews itself on load, scrolling finishes it
 *    (--stitch CSS var + needle riding the seam path);
 *  - a big, unmistakable steel needle follows the visitor's cursor
 *    (or finger) across the fabric, sewing a dashed gold stitch
 *    trail behind it that fades like thread sinking into cloth.
 * Transform/opacity/canvas-stroke only, rAF-throttled, no libraries.
 * The needle layer is pointer-events-none and listeners are passive,
 * so scroll and taps are never blocked. Reduced-motion and no-JS
 * visitors get the finished static scene (needle layer stays hidden).
 */
export function HeroMotion() {
  const needleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const needleEl = needleRef.current;
    const canvas = canvasRef.current;
    const section = needleEl?.closest<HTMLElement>("[data-hero-scene]");
    if (!section || !needleEl || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const path = section.querySelector<SVGPathElement>("[data-stitch-path]");
    const seamNeedle = section.querySelector<SVGGElement>("[data-needle]");
    const total = path?.getTotalLength() ?? 0;

    /* ---- seam auto-stitch on load + scroll ---- */
    let seamRaf = 0;
    const placeSeamNeedle = (p: number) => {
      if (!path || !seamNeedle || !total) return;
      const at = path.getPointAtLength(total * Math.min(1, Math.max(0, p)));
      const ahead = path.getPointAtLength(total * Math.min(1, Math.max(0, p) + 0.01));
      const angle = (Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180) / Math.PI;
      seamNeedle.setAttribute(
        "transform",
        `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(1.3)`,
      );
    };
    const started = performance.now();
    const LOAD_MS = 3400;
    const updateSeam = () => {
      seamRaf = 0;
      const rect = section.getBoundingClientRect();
      const t = Math.min(1, (performance.now() - started) / LOAD_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      const load = 0.04 + eased * 0.82;
      const scroll = 0.86 + (-rect.top / Math.max(1, rect.height)) * 0.5;
      const progress = Math.min(1, Math.max(load, Math.min(scroll, 1)));
      section.style.setProperty("--stitch", progress.toFixed(3));
      placeSeamNeedle(progress);
      if (t < 1) queueSeam();
    };
    const queueSeam = () => {
      if (!seamRaf) seamRaf = requestAnimationFrame(updateSeam);
    };

    /* ---- cursor needle + stitch trail ---- */
    const ctx = canvas.getContext("2d");
    type Pt = { x: number; y: number; t: number };
    let trail: Pt[] = [];
    let target: { x: number; y: number } | null = null;
    let pos = { x: 0, y: 0 };
    let angle = -35;
    let visible = false;
    let lastMove = 0;
    let needleRaf = 0;

    const sizeCanvas = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawTrail = (now: number) => {
      if (!ctx) return;
      const rect = section.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      trail = trail.filter((p) => now - p.t < 1700);
      if (trail.length < 2) return;
      ctx.lineCap = "round";
      ctx.setLineDash([10, 7]);
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        const fade = Math.max(0, 1 - (now - b.t) / 1700);
        // soft glow pass, then the bright thread pass
        ctx.strokeStyle = `rgba(232,200,119,${(fade * 0.5).toFixed(3)})`;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = `rgba(255,226,160,${fade.toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.setLineDash([]);
    };

    const needleFrame = () => {
      needleRaf = 0;
      const now = performance.now();
      if (target) {
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        const dist = Math.hypot(dx, dy);
        // ease toward the cursor; needle points where it travels
        pos.x += dx * 0.16;
        pos.y += dy * 0.16;
        if (dist > 6) {
          const want = (Math.atan2(dy, dx) * 180) / Math.PI;
          let diff = ((want - angle + 540) % 360) - 180;
          angle += diff * 0.18;
        }
        // sewing dip: bob along the needle's own axis while moving
        const speed = Math.min(1, dist / 90);
        const dip = Math.sin(now / 85) * 5 * speed;
        const rad = (angle * Math.PI) / 180;
        const x = pos.x + Math.cos(rad) * dip;
        const y = pos.y + Math.sin(rad) * dip;
        needleEl.style.transform =
          `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`;
        const last = trail[trail.length - 1];
        if (visible && (!last || Math.hypot(pos.x - last.x, pos.y - last.y) > 13)) {
          trail.push({ x: pos.x, y: pos.y, t: now });
          if (trail.length > 90) trail.shift();
        }
      }
      drawTrail(now);
      const idle = now - lastMove > 2600;
      if (idle && visible) {
        visible = false;
        needleEl.style.opacity = "0";
      }
      if (visible || trail.length > 1) queueNeedle();
    };
    const queueNeedle = () => {
      if (!needleRaf) needleRaf = requestAnimationFrame(needleFrame);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      section.style.setProperty("--px", ((x / rect.width) * 2 - 1).toFixed(3));
      section.style.setProperty("--py", ((y / rect.height) * 2 - 1).toFixed(3));
      if (!target) {
        pos = { x, y };
        sizeCanvas();
      }
      target = { x, y };
      lastMove = performance.now();
      if (!visible) {
        visible = true;
        needleEl.style.opacity = "1";
      }
      queueNeedle();
    };
    const onLeave = () => {
      lastMove = 0; // fade out on the next frame
      queueNeedle();
    };

    updateSeam();
    window.addEventListener("scroll", queueSeam, { passive: true });
    window.addEventListener("resize", queueSeam);
    window.addEventListener("resize", sizeCanvas);
    section.addEventListener("pointermove", onPointer, { passive: true });
    section.addEventListener("pointerdown", onPointer, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      if (seamRaf) cancelAnimationFrame(seamRaf);
      if (needleRaf) cancelAnimationFrame(needleRaf);
      window.removeEventListener("scroll", queueSeam);
      window.removeEventListener("resize", queueSeam);
      window.removeEventListener("resize", sizeCanvas);
      section.removeEventListener("pointermove", onPointer);
      section.removeEventListener("pointerdown", onPointer);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        data-hero-trail
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
      />
      <div
        ref={needleRef}
        data-cursor-needle
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-20 opacity-0 transition-opacity duration-500 will-change-transform"
        style={{ transform: "translate(-200px, -200px)" }}
      >
        {/* A real needle: tapered steel body, sharp point, big eye
            with the gold thread looped through it. Tip at origin —
            the transform above puts the point on the cursor. */}
        <svg
          width="148"
          height="68"
          viewBox="-112 -27 118 54"
          className="overflow-visible drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)]"
        >
          <defs>
            <linearGradient id="cursor-needle-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f4f7fc" />
              <stop offset="38%" stopColor="#c3cbdb" />
              <stop offset="62%" stopColor="#8d99b2" />
              <stop offset="100%" stopColor="#e6ecf6" />
            </linearGradient>
            <linearGradient id="cursor-needle-thread" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#a87c14" />
              <stop offset="55%" stopColor="#f0d48c" />
              <stop offset="100%" stopColor="#c9961a" />
            </linearGradient>
          </defs>
          {/* loose thread tail flowing from the eye */}
          <path
            d="M-86 0 C-98 -14 -104 6 -112 -8"
            fill="none"
            stroke="url(#cursor-needle-thread)"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          {/* steel body, tapering to the point at (0,0) */}
          <path
            d="M0 0 L-34 -4.6 L-84 -5.4 Q-94 -5.4 -94 0 Q-94 5.4 -84 5.4 L-34 4.6 Z"
            fill="url(#cursor-needle-steel)"
          />
          {/* polished highlight along the shaft */}
          <path d="M-88 -2.6 L-30 -2.2" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" />
          {/* the eye — dark opening, gold thread through it */}
          <ellipse cx="-84" cy="0" rx="8.5" ry="3.8" fill="#0a1220" />
          <path
            d="M-91 -6 C-84 3 -77 -3 -70 4"
            fill="none"
            stroke="url(#cursor-needle-thread)"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </>
  );
}
