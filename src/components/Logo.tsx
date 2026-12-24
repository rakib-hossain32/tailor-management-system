/**
 * Brand mark (v21): the letter R sewn from the tailor's own tools —
 * the stem is a needle (eye at the top), the bowl is a loop of gold
 * thread, and the leg is a row of stitches. One quiet mark that
 * reads at 25px in the header and on the home-screen icon alike.
 * Stem follows currentColor (ink on paper, gold/paper on ink);
 * thread stays antique gold. Owner logoUrl override still wins
 * wherever ShopLogo/brandMark is used.
 */
export function Logo({ size = 40, className = "", label = "দোকানের লোগো" }: { size?: number; className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={label}
    >
      {/* needle stem */}
      <path
        d="M15 7 L15 41"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      {/* needle eye */}
      <ellipse
        cx="15"
        cy="10.5"
        rx="2.1"
        ry="3.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      {/* gold thread bowl of the R */}
      <path
        d="M15 9 C 26 5.5, 35.5 10, 34.5 17.5 C 33.6 24.5, 25 27.5, 15 26"
        fill="none"
        stroke="#c9961a"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* stitched leg */}
      <path
        d="M24.5 27.5 L36 41"
        fill="none"
        stroke="#c9961a"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="0.1 5.4"
      />
      {/* thread tail escaping the eye */}
      <path
        d="M15 7 C 10 3.5, 6.5 6, 5 10"
        fill="none"
        stroke="#c9961a"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}
