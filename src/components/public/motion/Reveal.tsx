import type { CSSProperties, ReactNode } from "react";

/**
 * Scroll-reveal wrapper for the public site. Pure CSS under the hood
 * (animation-timeline: view() in globals.css) — no JavaScript, no
 * library, nothing extra to download, so animation never makes the
 * site heavy. Unsupported browsers and prefers-reduced-motion simply
 * show the content.
 *
 * Each section picks the variant that suits it instead of one identical
 * animation everywhere; `index` staggers siblings into a cascade.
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
  const style = {
    "--reveal-shift": `${Math.min(index, 6) * 6}%`,
  } as CSSProperties;
  return (
    <div className={`reveal reveal-${variant} ${className}`} style={style}>
      {children}
    </div>
  );
}
