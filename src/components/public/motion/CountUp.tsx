"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Count-up figure for the stats strip: the number climbs to the
 * owner's figure when it scrolls into view. Handles Bengali or Latin
 * digits with a prefix/suffix ("১০০+", "৪–৮" ranges stay static).
 * Server renders the final value, so no-JS and reduced-motion
 * visitors simply see the number.
 */
const BN = "০১২৩৪৫৬৭৮৯";
const toBn = (n: number) => String(n).replace(/\d/g, (d) => BN[Number(d)]);

export function CountUp({ value, locale }: { value: string; locale: "bn" | "en" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = value.match(/^([^\d০-৯]*)([\d০-৯,]+)(.*)$/);
  const target = match
    ? Number(match[2].replace(/[০-৯]/g, (d) => String(BN.indexOf(d))).replace(/,/g, ""))
    : NaN;
  const isRange = /[–—-]/.test(match?.[3] ?? "");
  const animate = match !== null && Number.isFinite(target) && target > 0 && !isRange;
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setShown(Math.round(target * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [animate, target]);

  if (!animate || shown === null) return <span ref={ref}>{value}</span>;
  const grouped = shown.toLocaleString("en-IN");
  return (
    <span ref={ref}>
      {match[1]}
      {locale === "bn" ? toBn(Number(grouped.replace(/,/g, ""))) : grouped}
      {match[3]}
    </span>
  );
}
