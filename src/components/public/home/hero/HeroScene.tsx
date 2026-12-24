/**
 * Hero scene (v39) — quiet-luxury atelier. Owner rejected v38's
 * cluttered table props (spools/scissors/pincushion read as garbage)
 * and said the previous direction was fine, so this returns to the
 * sparse fabric scene and elevates it: dark woven cloth with soft
 * folds and lamplight, one elegant drape sweeping the lower third
 * with a stitched gold edge, a single gold seam sewing itself
 * across the cloth under a big steel needle (HeroMotion drives
 * --stitch, the seam needle and the cursor needle), a faint chalk
 * ring and drifting dust. Nothing else — space is the luxury.
 * Copy is woven over the scene by HeroOverlay, centred, NEVER the
 * split layout (owner's hard rule). Key elements live in the centre
 * safe zone (x 300-600) so a phone's slice-crop keeps the seam and
 * needle on screen. Pure SVG/CSS, no images, no libraries.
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
        <radialGradient id="hero-glow" cx="50%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#41598a" stopOpacity="0.95" />
          <stop offset="52%" stopColor="#22355a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0a1220" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e8c877" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#e8c877" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-thread" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a87c14" />
          <stop offset="50%" stopColor="#f0d48c" />
          <stop offset="100%" stopColor="#c9961a" />
        </linearGradient>
        <linearGradient id="hero-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7fafd" />
          <stop offset="34%" stopColor="#c9d2e2" />
          <stop offset="58%" stopColor="#8794ac" />
          <stop offset="100%" stopColor="#e9eff8" />
        </linearGradient>
        <linearGradient id="hero-drape" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2c4670" />
          <stop offset="45%" stopColor="#1d3257" />
          <stop offset="100%" stopColor="#0d1a30" />
        </linearGradient>
        <linearGradient id="hero-fold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.055" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.13" />
        </linearGradient>
        <pattern id="hero-weave" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5 H9 M4.5 0 V9" stroke="#f8f5ef" strokeOpacity="0.022" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="900" height="700" fill="url(#hero-glow)" />
      <rect width="900" height="700" fill="url(#hero-weave)" />
      <ellipse cx="450" cy="215" rx="430" ry="260" fill="url(#hero-lamp)" />

      {/* soft vertical folds in the backdrop cloth */}
      {[70, 235, 560, 720].map((x) => (
        <rect key={x} x={x} y="-20" width="150" height="740" fill="url(#hero-fold)" />
      ))}

      {/* slowly turning chalk ring behind the copy */}
      <circle
        className="hero-ring"
        cx="450" cy="310" r="252"
        fill="none" stroke="#e8c877" strokeOpacity="0.22" strokeWidth="1.6"
        strokeDasharray="4 14" strokeLinecap="round"
      />
      <circle cx="450" cy="310" r="212" fill="none" stroke="#f8f5ef" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 9" />

      {/* hanging gold thread strands framing the copy (wide screens) */}
      <g fill="none" stroke="#e8c877" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round">
        <path d="M110 0 C102 96 122 168 110 246" strokeDasharray="1 7" />
        <path d="M790 0 C798 96 778 168 790 246" strokeDasharray="1 7" />
      </g>
      <circle cx="110" cy="254" r="4" fill="#e8c877" fillOpacity="0.8" />
      <circle cx="790" cy="254" r="4" fill="#e8c877" fillOpacity="0.8" />

      {/* the drape: one sweep of cloth across the lower third */}
      <path
        d="M-40 700 L-40 492 C180 434 330 480 470 454 C620 428 760 452 940 402 L940 700 Z"
        fill="url(#hero-drape)"
      />
      <path
        d="M-40 700 L-40 492 C180 434 330 480 470 454 C620 428 760 452 940 402 L940 700 Z"
        fill="url(#hero-weave)"
      />
      {[150, 380, 610].map((x) => (
        <path
          key={x}
          d={`M${x} 446 C${x + 26} 540 ${x + 10} 630 ${x + 34} 700 L${x + 130} 700 C${x + 104} 600 ${x + 118} 520 ${x + 96} 440 Z`}
          fill="url(#hero-fold)"
        />
      ))}
      {/* stitched gold edge along the drape's top curve */}
      <path
        d="M-40 506 C180 448 330 494 470 468 C620 442 760 466 940 416"
        fill="none" stroke="#e8c877" strokeOpacity="0.85" strokeWidth="3"
        strokeDasharray="8 7" strokeLinecap="round"
      />
      <path
        d="M-40 492 C180 434 330 480 470 454 C620 428 760 452 940 402"
        fill="none" stroke="#f0d48c" strokeOpacity="0.5" strokeWidth="1.6"
      />

      {/* one faint chalk arc + measure ticks on the cloth */}
      <g fill="none" stroke="#f8f5ef" strokeLinecap="round">
        <path
          className="hero-chalk"
          pathLength={100}
          d="M338 592 C400 552 500 552 562 588"
          strokeOpacity="0.75" strokeWidth="3" strokeDasharray="10 7"
        />
        <g strokeOpacity="0.8" strokeWidth="2.6">
          <path d="M372 566 h24 M384 559 v14" />
          <path d="M508 566 h24 M520 559 v14" />
        </g>
      </g>

      {/* the seam: dashed guide, gold thread sewn over it */}
      <path
        d="M322 552 C398 502 502 586 578 530"
        fill="none" stroke="#f8f5ef" strokeOpacity="0.5" strokeWidth="2.2"
        strokeDasharray="2 6" strokeLinecap="round"
      />
      <path
        data-stitch-path
        pathLength={100}
        d="M322 552 C398 502 502 586 578 530"
        fill="none" stroke="url(#hero-thread)" strokeWidth="5.6"
        strokeLinecap="round" className="hero-seam"
      />
      {/* needle riding the seam (HeroMotion places it; rests at the
          seam's end with no JS / reduced motion) */}
      <g data-needle transform="translate(578 530) rotate(-38) scale(1.3)">
        <circle className="hero-needle-halo" cx="-40" cy="0" r="21" fill="rgba(232,200,119,0.20)" />
        <path
          d="M-84 0 C-102 -20 -116 4 -134 -16"
          fill="none" stroke="url(#hero-thread)" strokeWidth="4" strokeLinecap="round"
        />
        <path
          d="M14 0 L-28 -6.4 L-80 -7.4 Q-92 -7.4 -92 0 Q-92 7.4 -80 7.4 L-28 6.4 Z"
          fill="url(#hero-steel)"
        />
        <path d="M-86 -3.6 L-24 -3" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M-84 3.8 L-30 3.4" stroke="#5d6a82" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="-80" cy="0" rx="9" ry="4.2" fill="#101a2c" />
        <path
          d="M-89 -8 C-80 4 -71 -4 -62 6"
          fill="none" stroke="url(#hero-thread)" strokeWidth="4.2" strokeLinecap="round"
        />
      </g>

      {/* chalk dust drifting — ambient life, kept sparse */}
      <g fill="#f8f5ef">
        {[
          [330, 170, 0], [575, 140, 1.2], [450, 84, 1.7],
          [300, 420, 2.1], [605, 430, 0.6], [520, 660, 1.9],
        ].map(([cx, cy, delay]) => (
          <circle
            key={`${cx}-${cy}`}
            className="hero-dust"
            cx={cx} cy={cy} r="2.4"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
