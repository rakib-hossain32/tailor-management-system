/**
 * The chalk-and-thread scene (v21) — the hero IS the tailor's table.
 * One unified full-bleed composition: dark fabric, a panjabi chalked
 * onto it in tailor's chalk (drawn in on load), and a gold thread
 * with its needle stitching a seam across the garment as the visitor
 * scrolls (HeroMotion drives --stitch and the needle). Copy is woven
 * over the scene by HeroOverlay — deliberately NEVER the split
 * layout (text one side, picture the other); the owner banned it.
 * Pure SVG/CSS, no images, transform/opacity/stroke only.
 */
export function HeroScene() {
  return (
    <svg
      className="hero-parallax absolute inset-0 h-full w-full"
      viewBox="0 0 900 700"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <defs>
        <radialGradient id="hero-glow" cx="50%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#2a3c5c" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#16233a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0a1220" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-thread" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a87c14" />
          <stop offset="50%" stopColor="#e8c877" />
          <stop offset="100%" stopColor="#c9961a" />
        </linearGradient>
        <linearGradient id="hero-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f7fc" />
          <stop offset="38%" stopColor="#c3cbdb" />
          <stop offset="62%" stopColor="#8d99b2" />
          <stop offset="100%" stopColor="#e6ecf6" />
        </linearGradient>
      </defs>

      <rect width="900" height="700" fill="url(#hero-glow)" />

      {/* slowly turning chalk ring behind the garment */}
      <circle
        className="hero-ring"
        cx="450" cy="380" r="300"
        fill="none" stroke="#e8c877" strokeOpacity="0.22" strokeWidth="1.6"
        strokeDasharray="4 14" strokeLinecap="round"
      />
      <circle cx="450" cy="380" r="252" fill="none" stroke="#f8f5ef" strokeOpacity="0.10" strokeWidth="1" strokeDasharray="2 9" />

      {/* chalk construction lines — the pattern-maker's grid */}
      <g stroke="#f8f5ef" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 7">
        <line x1="450" y1="40" x2="450" y2="660" />
        <line x1="180" y1="215" x2="720" y2="215" />
        <line x1="180" y1="620" x2="720" y2="620" />
      </g>
      <g fill="#f8f5ef" fillOpacity="0.35">
        <circle cx="450" cy="215" r="3" />
        <circle cx="300" cy="620" r="3" />
        <circle cx="600" cy="620" r="3" />
      </g>

      {/* the garment, chalked on the fabric */}
      <g
        fill="rgba(248,245,239,0.045)"
        stroke="#f8f5ef"
        strokeOpacity="0.92"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          className="hero-chalk"
          pathLength={100}
          d="M392 128 C420 156 480 156 508 128 L592 154 L684 302 L612 342 L602 620 L298 620 L288 342 L216 302 L308 154 Z"
        />
        {/* collar + placket */}
        <path className="hero-chalk hero-chalk-late" pathLength={100} fill="none" d="M392 128 C420 156 480 156 508 128 C492 176 408 176 392 128" />
        <path className="hero-chalk hero-chalk-late" pathLength={100} fill="none" strokeOpacity="0.55" d="M450 168 L450 620" />
        {/* sleeve hems + pocket */}
        <path fill="none" strokeOpacity="0.45" d="M244 282 L312 322 M656 282 L588 322" />
        <path fill="none" strokeOpacity="0.45" d="M500 330 L556 330 L556 386 L500 386 Z" />
      </g>
      {/* chalk buttons down the placket */}
      <g fill="none" stroke="#f8f5ef" strokeOpacity="0.6" strokeWidth="1.6">
        {[220, 275, 330, 385, 440].map((y) => (
          <circle key={y} cx="450" cy={y} r="5" />
        ))}
      </g>

      {/* the seam: dashed guide, gold thread sewn over it by scroll */}
      <path
        d="M318 478 C408 412 492 538 582 462"
        fill="none"
        stroke="#f8f5ef"
        strokeOpacity="0.35"
        strokeWidth="1.6"
        strokeDasharray="2 6"
        strokeLinecap="round"
      />
      <path
        data-stitch-path
        pathLength={100}
        d="M318 478 C408 412 492 538 582 462"
        fill="none"
        stroke="url(#hero-thread)"
        strokeWidth="4.2"
        strokeLinecap="round"
        className="hero-seam"
      />
      {/* needle riding the seam (HeroMotion places it; rests at the
          seam's end with no JS / reduced motion) */}
      {/* A real needle, big enough to read at a glance (v25): tapered
          steel body, sharp point on the seam, eye with gold thread
          looped through it and trailing behind. */}
      <g data-needle transform="translate(582 462) rotate(-38)">
        <circle className="hero-needle-halo" cx="-40" cy="0" r="30" fill="rgba(232,200,119,0.35)" />
        <path
          d="M-84 0 C-102 -20 -116 4 -134 -16"
          fill="none"
          stroke="url(#hero-thread)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M14 0 L-28 -6.4 L-80 -7.4 Q-92 -7.4 -92 0 Q-92 7.4 -80 7.4 L-28 6.4 Z"
          fill="url(#hero-steel)"
        />
        <path d="M-86 -3.6 L-24 -3" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="-80" cy="0" rx="9" ry="4.2" fill="#101a2c" />
        <path
          d="M-89 -8 C-80 4 -71 -4 -62 6"
          fill="none"
          stroke="url(#hero-thread)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </g>
      {/* chalk dust drifting over the fabric — ambient life */}
      <g fill="#f8f5ef">
        {[
          [210, 180, 0], [660, 150, 1.2], [300, 540, 2.1], [620, 560, 0.6],
          [450, 90, 1.7], [180, 420, 2.8], [720, 400, 0.3], [520, 640, 1.9],
        ].map(([cx, cy, delay]) => (
          <circle
            key={`${cx}-${cy}`}
            className="hero-dust"
            cx={cx}
            cy={cy}
            r="2.4"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
