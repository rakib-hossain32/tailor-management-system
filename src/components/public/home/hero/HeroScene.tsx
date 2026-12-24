/**
 * The tailor's atelier (v38) — owner said the v26 table gave no
 * tailor-shop vibe: on a phone the slice-crop cut the spools and
 * scissors at the edges clean off, leaving an abstract dark scene.
 * Now everything that says "tailor" lives in the centre safe zone
 * every screen keeps: a warm walnut cutting table with a drawer
 * front, ivory cloth spread across it carrying a chalked shirt
 * pattern, a yellow measuring tape draped over the cloth, big
 * scissors, thread spools, a pincushion, buttons and chalk — with
 * garments hanging on a rail in the lamplight behind. The gold
 * seam stitches itself across the cloth (HeroMotion drives
 * --stitch, the seam needle and the cursor needle). Copy is woven
 * over the scene by HeroOverlay — deliberately NEVER the split
 * layout (text one side, picture the other); the owner's hard
 * rule. Pure SVG/CSS, no images, transform/opacity/stroke only.
 */
export function HeroScene() {
  return (
    <svg
      className="hero-parallax absolute inset-0 h-full w-full"
      viewBox="0 0 900 760"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <defs>
        <radialGradient id="hero-glow" cx="50%" cy="30%" r="66%">
          <stop offset="0%" stopColor="#46597e" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#24365a" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#0a1220" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f3dfae" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#f3dfae" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-thread" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a87c14" />
          <stop offset="50%" stopColor="#e8c877" />
          <stop offset="100%" stopColor="#c9961a" />
        </linearGradient>
        <linearGradient id="hero-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7fafd" />
          <stop offset="38%" stopColor="#c9d2e2" />
          <stop offset="62%" stopColor="#8d99b2" />
          <stop offset="100%" stopColor="#e9eff8" />
        </linearGradient>
        <linearGradient id="hero-table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a6238" />
          <stop offset="40%" stopColor="#6b4a2a" />
          <stop offset="100%" stopColor="#4a3118" />
        </linearGradient>
        <linearGradient id="hero-table-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#54381e" />
          <stop offset="100%" stopColor="#2c1c0e" />
        </linearGradient>
        <linearGradient id="hero-cloth" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6efdd" />
          <stop offset="55%" stopColor="#eadfc6" />
          <stop offset="100%" stopColor="#d9c9a6" />
        </linearGradient>
        <pattern id="hero-weave" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 3.5 H7 M3.5 0 V7" stroke="#b49b6d" strokeOpacity="0.28" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="900" height="760" fill="url(#hero-glow)" />
      <ellipse cx="450" cy="215" rx="430" ry="250" fill="url(#hero-lamp)" />

      {/* slowly turning chalk ring behind the copy */}
      <circle
        className="hero-ring"
        cx="450" cy="300" r="255"
        fill="none" stroke="#e8c877" strokeOpacity="0.16" strokeWidth="1.6"
        strokeDasharray="4 14" strokeLinecap="round"
      />

      {/* ── garments hanging on a rail in the lamplight ───────── */}
      <g opacity="0.5">
        <line x1="70" y1="86" x2="830" y2="86" stroke="#c9961a" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
        {[
          { x: 168, s: 1, o: 0.55 },
          { x: 450, s: 1.12, o: 0.16 },
          { x: 732, s: 1, o: 0.55 },
        ].map((g) => (
          <g key={g.x} transform={`translate(${g.x} 86) scale(${g.s})`} opacity={g.o}>
            {/* hanger */}
            <path d="M0 0 v14 M0 14 L-52 44 M0 14 L52 44" fill="none" stroke="#e8c877" strokeWidth="3" strokeLinecap="round" />
            {/* panjabi silhouette, chalk outline */}
            <path
              d="M-52 44 L-84 74 L-64 150 L-46 142 L-44 262 L44 262 L46 142 L64 150 L84 74 L52 44 Q26 30 0 30 Q-26 30 -52 44 Z"
              fill="#16263f" fillOpacity="0.72"
              stroke="#f8f5ef" strokeOpacity="0.5" strokeWidth="2.4" strokeDasharray="7 6" strokeLinejoin="round"
            />
            <line x1="0" y1="52" x2="0" y2="150" stroke="#e8c877" strokeOpacity="0.65" strokeWidth="2.4" strokeDasharray="2 7" strokeLinecap="round" />
            {[66, 92, 118].map((y) => (
              <circle key={y} cx="0" cy={y} r="3" fill="#e8c877" />
            ))}
          </g>
        ))}
      </g>

      {/* ── the cutting table (lifted so a phone sees it) ─────── */}
      <g transform="translate(0 -72)">
      <polygon points="14,832 130,516 770,516 886,832" fill="url(#hero-table)" />
      {/* plank seams converging to the back edge */}
      <g stroke="#2c1c0e" strokeOpacity="0.5" strokeWidth="2.4">
        <line x1="290" y1="516" x2="252" y2="760" />
        <line x1="450" y1="516" x2="450" y2="760" />
        <line x1="610" y1="516" x2="648" y2="760" />
      </g>
      <g fill="none" stroke="#a97e4c" strokeOpacity="0.4" strokeWidth="1.6">
        <path d="M110 690 C320 668 580 668 800 694" />
        <path d="M150 592 C340 576 560 576 756 594" />
      </g>
      <ellipse cx="450" cy="628" rx="400" ry="118" fill="#f3dfae" opacity="0.16" />
      <line x1="130" y1="516" x2="770" y2="516" stroke="#e8c877" strokeOpacity="0.9" strokeWidth="3.4" />
      {/* drawer front with brass handle — reads as furniture */}
      <polygon points="150,706 750,706 796,832 104,832" fill="url(#hero-table-front)" />
      <line x1="150" y1="706" x2="750" y2="706" stroke="#160d07" strokeOpacity="0.7" strokeWidth="3" />
      <rect x="404" y="724" width="92" height="10" rx="5" fill="url(#hero-thread)" />
      <circle cx="404" cy="729" r="7" fill="#c9961a" />
      <circle cx="496" cy="729" r="7" fill="#c9961a" />

      {/* ── ivory cloth spread across the table ───────────────── */}
      <polygon points="252,724 306,540 598,540 654,724" fill="#000000" opacity="0.28" transform="translate(0 10)" />
      <g transform="rotate(-1.2 450 630)">
        <polygon points="252,724 306,540 598,540 654,724" fill="url(#hero-cloth)" />
        <polygon points="252,724 306,540 598,540 654,724" fill="url(#hero-weave)" />
        {/* folded corner */}
        <polygon points="598,540 620,640 574,566" fill="#d3bf97" />
        <polygon points="598,540 620,640 574,566" fill="none" stroke="#a98f5f" strokeOpacity="0.6" strokeWidth="2" />
        {/* chalked shirt pattern on the cloth */}
        <g fill="none" stroke="#3d5a86" strokeLinecap="round" strokeLinejoin="round">
          <path
            className="hero-chalk"
            pathLength={100}
            d="M392 566 L356 584 L330 640 L362 652 L366 700 L500 700 L502 652 L534 640 L508 584 L472 566 Q432 584 392 566 Z"
            strokeOpacity="0.95" strokeWidth="3.6" strokeDasharray="9 7"
          />
          <path d="M432 588 V696" strokeOpacity="0.75" strokeWidth="2.8" strokeDasharray="2 7" />
          <path
            className="hero-chalk hero-chalk-late"
            pathLength={100}
            d="M520 668 C552 640 588 646 600 676 C588 700 548 702 520 668 Z"
            strokeOpacity="0.85" strokeWidth="3" strokeDasharray="9 7"
          />
          {/* chalk X + measure ticks */}
          <g strokeOpacity="0.95" strokeWidth="3.4">
            <path d="M398 624 l14 14 M412 624 l-14 14" />
            <path d="M472 612 l12 12 M484 612 l-12 12" />
          </g>
          <g strokeOpacity="0.8" strokeWidth="2.6">
            <path d="M340 566 h26 M353 559 v14" />
            <path d="M540 700 h26 M553 693 v14" />
          </g>
        </g>
      </g>

      {/* ── measuring tape draped diagonally over the cloth ───── */}
      <g transform="translate(452 648) rotate(-13)">
        <rect x="-196" y="-15" width="392" height="30" rx="4" fill="#f0c93e" />
        <rect x="-196" y="-15" width="392" height="30" rx="4" fill="none" stroke="#a87c14" strokeOpacity="0.65" strokeWidth="2" />
        <g stroke="#5d4a08" strokeWidth="2">
          {Array.from({ length: 27 }, (_, i) => -182 + i * 14).map((x, i) => (
            <line key={x} x1={x} y1="-15" x2={x} y2={i % 5 === 0 ? 2 : -5} />
          ))}
        </g>
        <g fill="#5d4a08" fontSize="13" fontWeight="700" textAnchor="middle">
          {[36, 38, 40, 42, 44].map((n, i) => (
            <text key={n} x={-140 + i * 70} y="11">{n}</text>
          ))}
        </g>
        <rect x="184" y="-17" width="14" height="34" rx="3" fill="url(#hero-steel)" />
      </g>

      {/* ── thread spools, centre-left on the table ───────────── */}
      {[
        { x: 322, y: 592, s: 1.18, thread: "#e0aa2e" },
        { x: 376, y: 628, s: 0.92, thread: "#a03a44" },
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
      <path
        d="M348 556 C392 534 410 566 452 556"
        fill="none" stroke="url(#hero-thread)" strokeWidth="2.8" strokeLinecap="round" strokeOpacity="0.95"
      />

      {/* ── pincushion with pins, centre-right ────────────────── */}
      <g transform="translate(592 566)">
        <ellipse cx="0" cy="24" rx="42" ry="8" fill="#000000" opacity="0.3" />
        <path d="M-40 22 Q-42 -16 0 -18 Q42 -16 40 22 Q0 32 -40 22 Z" fill="#b03040" />
        <path d="M-40 22 Q0 32 40 22" fill="none" stroke="#7d1f2c" strokeWidth="3" />
        <g stroke="#dbe3f0" strokeWidth="2.4" strokeLinecap="round">
          <line x1="-18" y1="-12" x2="-30" y2="-40" />
          <line x1="2" y1="-16" x2="0" y2="-46" />
          <line x1="20" y1="-10" x2="32" y2="-36" />
        </g>
        <circle cx="-31" cy="-43" r="6" fill="#f0c93e" />
        <circle cx="0" cy="-50" r="6" fill="#f8f5ef" />
        <circle cx="33" cy="-39" r="6" fill="#3d5a86" />
      </g>

      {/* ── big tailor's scissors on the cloth ────────────────── */}
      <g transform="translate(548 656) rotate(28) scale(1.05)">
        <ellipse cx="4" cy="56" rx="50" ry="9" fill="#000000" opacity="0.28" />
        <path d="M0 0 L-18 -122 L-3 -128 L10 -6 Z" fill="url(#hero-steel)" stroke="#5d6a82" strokeOpacity="0.5" strokeWidth="1.4" />
        <path d="M0 0 L28 -116 L40 -108 L12 4 Z" fill="url(#hero-steel)" opacity="0.9" stroke="#5d6a82" strokeOpacity="0.5" strokeWidth="1.4" />
        <circle cx="2" cy="-4" r="6.4" fill="#5d6a82" />
        <circle cx="2" cy="-4" r="2.6" fill="#e8c877" />
        <path d="M-2 2 C-28 18 -36 46 -23 60 C-11 72 9 60 7 38 C6 24 -2 12 -2 2" fill="none" stroke="#c9961a" strokeWidth="7.5" />
        <path d="M10 4 C32 14 44 36 36 52 C28 66 7 58 7 38" fill="none" stroke="#c9961a" strokeWidth="7.5" opacity="0.92" />
      </g>

      {/* buttons + chalk piece on the table */}
      <g>
        {[
          [428, 700, 10], [462, 714, 8], [316, 686, 8],
        ].map(([cx, cy, r]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill="#16263f" stroke="#e8c877" strokeOpacity="0.8" strokeWidth="1.8" />
            <circle cx={cx - r / 3} cy={cy} r="1.5" fill="#e8c877" />
            <circle cx={cx + r / 3} cy={cy} r="1.5" fill="#e8c877" />
          </g>
        ))}
        <g transform="translate(636 692) rotate(-14)">
          <polygon points="0,0 46,-8 50,5 4,13" fill="#f8f5ef" />
          <polygon points="0,0 46,-8 47,-1 2,7" fill="#ffffff" />
        </g>
      </g>

      {/* the seam: dashed guide, gold thread sewn over it */}
      <path
        d="M330 614 C410 566 492 640 578 586"
        fill="none"
        stroke="#3d5a86"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeDasharray="2 6"
        strokeLinecap="round"
      />
      <path
        data-stitch-path
        pathLength={100}
        d="M330 614 C410 566 492 640 578 586"
        fill="none"
        stroke="url(#hero-thread)"
        strokeWidth="5.6"
        strokeLinecap="round"
        className="hero-seam"
      />
      {/* needle riding the seam (HeroMotion places it; rests at the
          seam's end with no JS / reduced motion) */}
      <g data-needle transform="translate(578 586) rotate(-38) scale(1.3)">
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

      </g>

      {/* chalk dust drifting in the lamplight */}
      <g fill="#f8f5ef">
        {[
          [330, 200, 0], [580, 170, 1.2], [400, 430, 2.1], [540, 450, 0.6],
          [450, 110, 1.7], [300, 360, 2.8], [610, 340, 0.3],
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
