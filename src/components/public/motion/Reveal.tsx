"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Scroll-reveal wrapper for the public site (v20).
 *
 * Clearly visible, tasteful motion the owner can actually see: each
 * block rises / slides / scales into place as it enters the viewport,
 * siblings cascade via `index`. IntersectionObserver only — no
 * animation library, transform/opacity only, so the site stays light.
 *
 * Content is rendered fully visible on the server: with JavaScript off
 * (or prefers-reduced-motion) nothing is ever hidden. The hidden
 * "armed" state is applied from an effect, then the observer releases
 * it the moment the block is on screen.
 */
export type RevealVariant =
  | "rise"
  | "fade"
  | "slide-left"
  | "slide-right"
  | "scale"
  | "curtain"
  | "line";

export function Reveal({
  variant = "rise",
  index = 0,
  className = "",
  children,
}: {
  variant?: RevealVariant;
  /** Sibling position — later siblings reveal a touch later. */
  index?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.motion = "armed";
    let doneTimer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.motion = "in";
            observer.disconnect();
            // After the reveal settles, drop clip-path/will-change for
            // good — a lingering clip on this wrapper sliced card
            // hover shadows off at its top/bottom edge (owner report).
            doneTimer = setTimeout(
              () => {
                el.dataset.motion = "done";
              },
              Math.min(index, 8) * 90 + 1050,
            );
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [index]);

  const style = {
    "--reveal-delay": `${Math.min(index, 8) * 90}ms`,
  } as CSSProperties;
  return (
    <div ref={ref} className={`reveal reveal-${variant} ${className}`} style={style}>
      {children}
    </div>
  );
}
