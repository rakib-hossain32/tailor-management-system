/**
 * Login-side woven-ink decorations (v24 AuthShell), shared so the
 * contact address block and how-it-works accents carry the same
 * premium look: turning chalk rings + a stitched gold seam that
 * sews itself along the bottom edge. Pure decoration, aria-hidden,
 * reduced-motion safe via globals.css (.auth-ring/.auth-seam).
 */
export function WovenDecor({ seam = true }: { seam?: boolean }) {
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 200 200"
        className="pointer-events-none absolute -right-14 -top-14 size-48 opacity-50 md:-bottom-16 md:-right-16 md:top-auto md:size-64"
      >
        <circle cx="100" cy="100" r="78" fill="none" stroke="rgba(248,245,239,0.35)" strokeWidth="1.6" strokeDasharray="3 7" className="auth-ring" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="rgba(232,200,119,0.5)" strokeWidth="1.4" strokeDasharray="2 6" className="auth-ring-rev" />
      </svg>
      {seam && (
        <svg aria-hidden viewBox="0 0 400 12" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3 w-full">
          <line x1="0" y1="6" x2="400" y2="6" stroke="rgba(232,200,119,0.85)" strokeWidth="2" strokeDasharray="7 6" className="auth-seam" />
        </svg>
      )}
    </>
  );
}
