/**
 * The cutting-table scene (v26, owner chose it 2026-12-24) — the
 * hero IS the tailor's cutting table seen from the customer's side:
 * dark walnut table in perspective, cloth spread across it with
 * chalk cutting lines, scissors, thread spools, buttons and pins,
 * and a gold seam stitching itself across the cloth (HeroMotion
 * drives --stitch, the seam needle and the cursor needle). The
 * chalked garment outline of v21–v25 is gone — the owner said it
 * did not fit. Copy is woven over the scene by HeroOverlay —
 * deliberately NEVER the split layout (text one side, picture the
 * other); the owner's hard rule. Pure SVG/CSS, no images,
 * transform/opacity/stroke only; props sit at the table's edges so
 * the centred copy stays readable on a phone.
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
        <radialGradient id="hero-glow" cx="50%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#3d5885" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#22355a" stopOpacity="0.65" />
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
        <linearGradient id="hero-table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6b4a2c" />
          <stop offset="45%" stopColor="#4f3822" />
          <stop offset="100%" stopColor="#2e1f13" />
        </linearGradient>
        <linearGradient id="hero-cloth" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#46679c" />
          <stop offset="55%" stopColor="#33507e" />
          <stop offset="100%" stopColor="#243d66" />
        </linearGradient>
      </defs>

      <rect width="900" height="700" fill="url(#hero-glow)" />

      {/* slowly turning chalk ring behind the copy */}
      <circle
        className="hero-ring"
        cx="450" cy="300" r="265"
        fill="none" stroke="#e8c877" strokeOpacity="0.20" strokeWidth="1.6"
        strokeDasharray="4 14" strokeLinecap="round"
      />
      <circle cx="450" cy="300" r="222" fill="none" stroke="#f8f5ef" strokeOpacity="0.09" strokeWidth="1" strokeDasharray="2 9" />

      {/* hanging thread strands from above, framing the copy */}
      <g fill="none" stroke="#e8c877" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round">
        <path d="M96 0 C88 90 108 160 96 238" strokeDasharray="1 7" />
        <path d="M804 0 C812 90 792 160 804 238" strokeDasharray="1 7" />
      </g>
      <circle cx="96" cy="246" r="4" fill="#e8c877" fillOpacity="0.8" />
      <circle cx="804" cy="246" r="4" fill="#e8c877" fillOpacity="0.8" />

      {/* ── the cutting table, in perspective ─────────────────── */}
      <polygon points="60,700 150,452 750,452 840,700" fill="url(#hero-table)" />
      {/* plank seams converging to the back edge */}
      <g stroke="#160d07" strokeOpacity="0.55" strokeWidth="2">
        <line x1="270" y1="452" x2="240" y2="700" />
        <line x1="450" y1="452" x2="450" y2="700" />
        <line x1="630" y1="452" x2="660" y2="700" />
      </g>
      {/* wood grain + warm light pooling on the table */}
      <g fill="none" stroke="#6b4a2c" strokeOpacity="0.35" strokeWidth="1.4">
        <path d="M120 640 C320 618 580 618 790 644" />
        <path d="M160 540 C340 524 560 524 748 542" />
      </g>
      <ellipse cx="450" cy="560" rx="380" ry="115" fill="#e8c877" opacity="0.14" />
      {/* back edge highlight where table meets the dark */}
      <line x1="150" y1="452" x2="750" y2="452" stroke="#e8c877" strokeOpacity="0.85" strokeWidth="3" />

      {/* cloth spread across the table, slightly askew */}
      <g transform="rotate(-1.6 450 565)">
        <polygon points="238,700 292,478 612,478 668,700" fill="url(#hero-cloth)" />
        {/* fold shading */}
        <polygon points="292,478 380,478 356,700 238,700" fill="#ffffff" opacity="0.05" />
        <polygon points="520,478 612,478 668,700 566,700" fill="#000000" opacity="0.16" />
        {/* stitched gold border of the cloth */}
        <polygon
          points="256,700 306,492 600,492 650,700"
          fill="none" stroke="#e8c877" strokeOpacity="0.9" strokeWidth="3"
          strokeDasharray="7 6" strokeLinejoin="round"
        />
        {/* chalk cutting lines on the cloth (draw in on load) */}
        <g fill="none" stroke="#f8f5ef" strokeLinecap="round">
          <path
            className="hero-chalk"
            pathLength={100}
            d="M330 640 C360 560 350 520 392 500 C440 478 520 492 566 522"
            strokeOpacity="1" strokeWidth="3.6" strokeDasharray="10 7"
          />
          <path
            className="hero-chalk hero-chalk-late"
            pathLength={100}
            d="M318 676 C420 646 520 660 606 624"
            strokeOpacity="0.9" strokeWidth="3" strokeDasharray="10 7"
          />
          {/* chalk X marks + measure ticks */}
          <g strokeOpacity="1" strokeWidth="3.4">
            <path d="M402 596 l14 14 M416 596 l-14 14" />
            <path d="M520 566 l12 12 M532 566 l-12 12" />
          </g>
          <g strokeOpacity="0.85" strokeWidth="2.6">
            <path d="M340 512 h26 M353 505 v14" />
            <path d="M556 640 h26 M569 633 v14" />
          </g>
        </g>
      </g>

      {/* ── thread spools, left edge of the table ─────────────── */}
      {[
        { x: 162, y: 552, s: 1.3, thread: "#e0aa2e" },
        { x: 226, y: 600, s: 1.05, thread: "#f2ead8" },
        { x: 144, y: 634, s: 0.9, thread: "#a03a44" },
      ].map((spool) => (
        <g key={`${spool.x}-${spool.y}`} transform={`translate(${spool.x} ${spool.y}) scale(${spool.s})`}>
          <ellipse cx="0" cy="46" rx="30" ry="7" fill="#000000" opacity="0.35" />
          <rect x="-24" y="-34" width="48" height="76" rx="7" fill={spool.thread} />
          <g stroke="#000000" strokeOpacity="0.22" strokeWidth="2">
            {[-22, -10, 2, 14, 26].map((y) => (
              <line key={y} x1="-24" y1={y} x2="24" y2={y + 5} />
            ))}
          </g>
          <rect x="-29" y="-44" width="58" height="12" rx="5" fill="#8a6844" />
          <rect x="-29" y="38" width="58" height="12" rx="5" fill="#8a6844" />
          <ellipse cx="0" cy="-44" rx="9" ry="3.4" fill="#5d422a" />
        </g>
      ))}
      {/* loose gold thread from the big spool toward the seam */}
      <path
        d="M192 536 C246 512 268 548 318 540"
        fill="none" stroke="url(#hero-thread)" strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.9"
      />

      {/* ── tailor's scissors, right edge of the table ────────── */}
      <g transform="translate(712 584) rotate(24) scale(1.25)">
        <ellipse cx="6" cy="58" rx="52" ry="9" fill="#000000" opacity="0.35" />
        <path d="M0 0 L-16 -118 L-2 -124 L10 -6 Z" fill="url(#hero-steel)" />
        <path d="M0 0 L26 -112 L38 -104 L12 4 Z" fill="url(#hero-steel)" opacity="0.88" />
        <circle cx="2" cy="-4" r="6" fill="#5d6a82" />
        <circle cx="2" cy="-4" r="2.4" fill="#e8c877" />
        <path d="M-2 2 C-26 18 -34 44 -22 58 C-10 70 8 58 6 38 C5 24 -2 12 -2 2" fill="none" stroke="url(#hero-steel)" strokeWidth="7" />
        <path d="M10 4 C30 14 42 34 34 50 C26 64 6 56 6 38" fill="none" stroke="url(#hero-steel)" strokeWidth="7" opacity="0.9" />
      </g>

      {/* buttons + pins scattered on the table */}
      <g>
        {[
          [648, 512, 10], [676, 540, 8], [626, 656, 9], [262, 508, 8],
        ].map(([cx, cy, r]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill="#101a2c" stroke="#e8c877" strokeOpacity="0.75" strokeWidth="1.8" />
            <circle cx={cx - r / 3} cy={cy} r="1.5" fill="#e8c877" />
            <circle cx={cx + r / 3} cy={cy} r="1.5" fill="#e8c877" />
          </g>
        ))}
        <g stroke="#dbe3f0" strokeWidth="2.2" strokeLinecap="round">
          <line x1="300" y1="552" x2="330" y2="530" />
          <line x1="606" y1="596" x2="634" y2="578" />
        </g>
        <circle cx="332" cy="529" r="5" fill="#c0392b" />
        <circle cx="636" cy="577" r="5" fill="#e8c877" />
      </g>

      {/* chalk piece resting by the cloth */}
      <g transform="translate(640 470) rotate(-14)">
        <polygon points="0,0 44,-7 48,5 4,12" fill="#f2ead8" />
        <polygon points="0,0 44,-7 45,-1 2,6" fill="#ffffff" opacity="0.65" />
      </g>

      {/* the seam: dashed guide, gold thread sewn over it */}
      <path
        d="M318 592 C408 532 500 626 596 556"
        fill="none"
        stroke="#f8f5ef"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeDasharray="2 6"
        strokeLinecap="round"
      />
      <path
        data-stitch-path
        pathLength={100}
        d="M318 592 C408 532 500 626 596 556"
        fill="none"
        stroke="url(#hero-thread)"
        strokeWidth="5.6"
        strokeLinecap="round"
        className="hero-seam"
      />
      {/* needle riding the seam (HeroMotion places it; rests at the
          seam's end with no JS / reduced motion) — big tapered steel
          body, sharp point on the seam, eye with gold thread looped
          through it and trailing behind (v25). */}
      <g data-needle transform="translate(596 556) rotate(-38) scale(1.3)">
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

      {/* chalk dust drifting over the table — ambient life */}
      <g fill="#f8f5ef">
        {[
          [210, 180, 0], [660, 150, 1.2], [300, 430, 2.1], [620, 440, 0.6],
          [450, 90, 1.7], [180, 360, 2.8], [720, 350, 0.3], [520, 660, 1.9],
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
