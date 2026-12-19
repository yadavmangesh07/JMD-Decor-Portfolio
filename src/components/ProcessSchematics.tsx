import { useId } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';

interface SchematicProps {
  progress: MotionValue<number>;
  /** Set false inside the desktop console so the stationary drafting grid stays continuous across transitions */
  showGrid?: boolean;
}

/** Shared architectural drafting defs (glow filter & beam gradients) with optional grid */
function BlueprintGrid({ uid, showGrid = true }: { uid: string; showGrid?: boolean }) {
  return (
    <>
      <defs>
        {showGrid && (
          <>
            <pattern id={`pg-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke="rgba(245,238,238,0.06)" strokeWidth="1" />
            </pattern>
            <pattern id={`pgm-${uid}`} width="96" height="96" patternUnits="userSpaceOnUse">
              <path d="M96 0H0V96" fill="none" stroke="rgba(245,238,238,0.11)" strokeWidth="1" />
            </pattern>
          </>
        )}
        <filter id={`glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`beam-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,58,69,0.34)" />
          <stop offset="100%" stopColor="rgba(255,58,69,0)" />
        </linearGradient>
        <linearGradient id={`warm-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,220,200,0.32)" />
          <stop offset="45%" stopColor="rgba(255,58,69,0.18)" />
          <stop offset="100%" stopColor="rgba(255,58,69,0)" />
        </linearGradient>
      </defs>
      {showGrid && (
        <>
          <rect width="600" height="390" fill={`url(#pg-${uid})`} />
          <rect width="600" height="390" fill={`url(#pgm-${uid})`} />
        </>
      )}
    </>
  );
}

/** 01 — Order & Brief: work order sheet draws itself, lines fill, crimson APPROVED stamp lands */
export function Stage01Order({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const sheetDraw = useTransform(progress, [0.02, 0.35], [0, 1]);
  const line1 = useTransform(progress, [0.2, 0.4], [0, 1]);
  const line2 = useTransform(progress, [0.32, 0.52], [0, 1]);
  const line3 = useTransform(progress, [0.44, 0.64], [0, 1]);
  const checkOp = useTransform(progress, [0.5, 0.68], [0, 1]);
  const stampScale = useTransform(progress, [0.62, 0.86], [1.9, 1]);
  const stampOp = useTransform(progress, [0.6, 0.78], [0, 1]);
  const blueprintShift = useTransform(progress, [0, 1], [16, 0]);

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      <motion.g style={{ x: blueprintShift, opacity: 0.35 }}>
        <rect
          x="172"
          y="42"
          width="286"
          height="300"
          rx="4"
          fill="none"
          stroke="rgba(245,238,238,0.35)"
          strokeDasharray="5 5"
        />
      </motion.g>

      <motion.rect
        x="150"
        y="52"
        width="290"
        height="292"
        rx="3"
        fill="rgba(28,22,23,0.92)"
        stroke="rgba(245,238,238,0.75)"
        strokeWidth="1.6"
        style={{ pathLength: sheetDraw }}
      />

      <motion.rect
        x="150"
        y="52"
        width="290"
        height="38"
        fill="rgba(255,58,69,0.16)"
        style={{ opacity: line1 }}
      />
      <text x="172" y="76" fill="#ff5a62" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="2">
        JOB ORDER / #JMD-01
      </text>

      <motion.g style={{ opacity: line1 }}>
        <rect
          x="172"
          y="108"
          width="108"
          height="72"
          fill="rgba(255,255,255,0.03)"
          stroke="rgba(245,238,238,0.3)"
          strokeDasharray="3 4"
        />
        <text
          x="226"
          y="141"
          textAnchor="middle"
          fill="rgba(245,238,238,0.9)"
          fontFamily="Big Shoulders Display, sans-serif"
          fontWeight="900"
          fontSize="28"
          letterSpacing="2"
        >
          BRAND
        </text>
        <text
          x="226"
          y="160"
          textAnchor="middle"
          fill="rgba(245,238,238,0.45)"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="8"
          letterSpacing="1.5"
        >
          ARTWORK.SVG
        </text>
      </motion.g>

      <motion.line x1="298" y1="118" x2="416" y2="118" stroke="rgba(245,238,238,0.72)" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: line1 }} />
      <motion.line x1="298" y1="138" x2="394" y2="138" stroke="rgba(245,238,238,0.4)" strokeWidth="2" strokeLinecap="round" style={{ pathLength: line2 }} />
      <motion.line x1="298" y1="158" x2="408" y2="158" stroke="rgba(245,238,238,0.4)" strokeWidth="2" strokeLinecap="round" style={{ pathLength: line2 }} />
      <motion.line x1="298" y1="176" x2="365" y2="176" stroke="#ff3a45" strokeWidth="2" strokeLinecap="round" style={{ pathLength: line3 }} />

      {[210, 240, 270].map((y, idx) => (
        <g key={y}>
          <rect x="172" y={y} width="16" height="16" rx="2" fill="none" stroke="rgba(245,238,238,0.45)" strokeWidth="1.2" />
          <motion.path
            d={`M${176} ${y + 8}l3.2 3.2 6.2-6.4`}
            fill="none"
            stroke="#ff3a45"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: checkOp }}
          />
          <motion.line
            x1="202"
            y1={y + 8}
            x2={[390, 355, 372][idx]}
            y2={y + 8}
            stroke="rgba(245,238,238,0.52)"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ pathLength: idx === 0 ? line1 : idx === 1 ? line2 : line3 }}
          />
        </g>
      ))}

      <motion.g style={{ opacity: line2 }}>
        <path d="M126 52H116V344H126" fill="none" stroke="rgba(245,238,238,0.38)" strokeWidth="1" />
        <text
          x="104"
          y="200"
          fill="rgba(245,238,238,0.6)"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="9"
          letterSpacing="2"
          textAnchor="middle"
          transform="rotate(-90 104 200)"
        >
          SPEC LOCKED
        </text>
      </motion.g>

      <motion.g style={{ scale: stampScale, opacity: stampOp, transformOrigin: '362px 298px' }}>
        <g transform="rotate(-11 362 298)">
          <rect
            x="294"
            y="272"
            width="136"
            height="46"
            rx="3"
            fill="rgba(255,58,69,0.14)"
            stroke="#ff3a45"
            strokeWidth="2.6"
            filter={`url(#glow-${uid})`}
          />
          <text
            x="362"
            y="302"
            textAnchor="middle"
            fill="#ff5a62"
            fontFamily="Big Shoulders Display, sans-serif"
            fontWeight="900"
            fontSize="26"
            letterSpacing="4"
          >
            APPROVED
          </text>
        </g>
      </motion.g>
    </svg>
  );
}

/** 02 — Site Survey & CAD: storefront elevation draws + laser scanner sweeps + measurements snap in */
export function Stage02Survey({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const facadeDraw = useTransform(progress, [0.02, 0.42], [0, 1]);
  const scanX = useTransform(progress, [0.1, 0.88], [104, 496]);
  const scanOp = useTransform(progress, [0.06, 0.14, 0.9, 0.98], [0, 1, 1, 0.35]);
  const dimOp = useTransform(progress, [0.42, 0.72], [0, 1]);
  const pinScale = useTransform(progress, [0.48, 0.78], [0, 1]);

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      <line x1="56" y1="320" x2="544" y2="320" stroke="rgba(245,238,238,0.4)" strokeWidth="1.4" />

      <motion.rect
        x="104"
        y="96"
        width="392"
        height="224"
        fill="rgba(255,255,255,0.02)"
        stroke="rgba(245,238,238,0.78)"
        strokeWidth="1.8"
        style={{ pathLength: facadeDraw }}
      />
      <motion.rect
        x="124"
        y="118"
        width="352"
        height="68"
        fill="rgba(255,58,69,0.07)"
        stroke="#ff3a45"
        strokeWidth="1.6"
        strokeDasharray="6 4"
        style={{ pathLength: facadeDraw }}
      />
      <motion.rect x="132" y="206" width="110" height="114" fill="none" stroke="rgba(245,238,238,0.4)" strokeWidth="1.2" style={{ pathLength: facadeDraw }} />
      <motion.rect x="256" y="206" width="88" height="114" fill="none" stroke="rgba(245,238,238,0.58)" strokeWidth="1.4" style={{ pathLength: facadeDraw }} />
      <line x1="300" y1="206" x2="300" y2="320" stroke="rgba(245,238,238,0.32)" strokeWidth="1" />
      <motion.rect x="358" y="206" width="110" height="114" fill="none" stroke="rgba(245,238,238,0.4)" strokeWidth="1.2" style={{ pathLength: facadeDraw }} />

      <motion.text
        x="300"
        y="159"
        textAnchor="middle"
        fill="rgba(245,238,238,0.68)"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="12"
        letterSpacing="3"
        style={{ opacity: dimOp }}
      >
        SIGNAGE ZONE · FASCIA
      </motion.text>

      <motion.g style={{ x: scanX, opacity: scanOp }}>
        <rect x="-24" y="84" width="24" height="248" fill={`url(#beam-${uid})`} />
        <line x1="0" y1="84" x2="0" y2="332" stroke="#ff3a45" strokeWidth="2.2" filter={`url(#glow-${uid})`} />
        <circle cx="0" cy="152" r="4" fill="#fff" />
        <circle cx="0" cy="118" r="3" fill="#ff3a45" />
      </motion.g>

      {[
        [124, 118],
        [476, 118],
        [124, 186],
        [476, 186],
      ].map(([cx, cy]) => (
        <motion.g key={`${cx}-${cy}`} style={{ scale: pinScale, transformOrigin: `${cx}px ${cy}px` }}>
          <circle cx={cx} cy={cy} r="7" fill="#171213" stroke="#ff3a45" strokeWidth="1.6" />
          <line x1={cx - 11} y1={cy} x2={cx + 11} y2={cy} stroke="#ff5a62" strokeWidth="1" />
          <line x1={cx} y1={cy - 11} x2={cx} y2={cy + 11} stroke="#ff5a62" strokeWidth="1" />
        </motion.g>
      ))}

      <motion.g style={{ opacity: dimOp }}>
        <path d="M124 78V62M476 78V62M124 70H476" fill="none" stroke="rgba(245,238,238,0.75)" strokeWidth="1.2" />
        <rect x="252" y="58" width="96" height="22" fill="#171213" />
        <text x="300" y="73" textAnchor="middle" fill="#ff5a62" fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="1.6">
          WIDTH · CAD
        </text>

        <path d="M506 118H524M506 186H524M515 118V186" fill="none" stroke="rgba(245,238,238,0.75)" strokeWidth="1.2" />
        <text x="536" y="156" fill="rgba(245,238,238,0.78)" fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="1">
          H
        </text>

        <text x="104" y="348" fill="rgba(245,238,238,0.6)" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6">
          ANCHORS: 04 · POWER POINT: MAPPED
        </text>
        <text x="496" y="348" textAnchor="end" fill="#ff5a62" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6">
          DRAWING READY
        </text>
      </motion.g>
    </svg>
  );
}

/** 03 — Material & LED Spec: 4 isometric sign layers physically separate vertically as user scrolls */
export function Stage03Materials({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const spread = useTransform(progress, [0.05, 0.72], [0, 1]);
  const layer4Y = useTransform(spread, [0, 1], [16, -68]);
  const layer3Y = useTransform(spread, [0, 1], [28, -22]);
  const layer2Y = useTransform(spread, [0, 1], [40, 24]);
  const layer1Y = useTransform(spread, [0, 1], [52, 70]);
  const ledOp = useTransform(progress, [0.35, 0.78], [0.22, 1]);
  const calloutOp = useTransform(progress, [0.46, 0.8], [0, 1]);

  const platePath = 'M 150 185 L 300 128 L 450 185 L 300 242 Z';

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      <g opacity="0.22" stroke="#ff5a62" strokeDasharray="3 5" strokeWidth="1">
        <line x1="150" y1="88" x2="150" y2="296" />
        <line x1="300" y1="54" x2="300" y2="332" />
        <line x1="450" y1="88" x2="450" y2="296" />
      </g>

      {/* Layer 1: ACP Back Panel */}
      <motion.g style={{ y: layer1Y }}>
        <path d={platePath} fill="#2a2425" stroke="rgba(245,238,238,0.68)" strokeWidth="1.5" />
        <path d="M 150 185 L 300 242 L 300 254 L 150 197 Z" fill="#1b1617" stroke="rgba(245,238,238,0.45)" strokeWidth="1" />
        <path d="M 450 185 L 300 242 L 300 254 L 450 197 Z" fill="#141011" stroke="rgba(245,238,238,0.45)" strokeWidth="1" />
      </motion.g>

      {/* Layer 2: Structural Metal Frame */}
      <motion.g style={{ y: layer2Y }}>
        <path d={platePath} fill="rgba(245,238,238,0.06)" stroke="rgba(245,238,238,0.75)" strokeWidth="2.2" />
        <path d="M 192 185 L 300 144 L 408 185 L 300 226 Z" fill="none" stroke="rgba(245,238,238,0.38)" strokeWidth="1.4" />
        <line x1="245" y1="164" x2="355" y2="206" stroke="rgba(245,238,238,0.3)" strokeWidth="1.2" />
        <line x1="355" y1="164" x2="245" y2="206" stroke="rgba(245,238,238,0.3)" strokeWidth="1.2" />
      </motion.g>

      {/* Layer 3: Glowing LED Module Array */}
      <motion.g style={{ y: layer3Y }}>
        <path d={platePath} fill="rgba(255,58,69,0.09)" stroke="#ff3a45" strokeWidth="1.6" />
        {[-2, -1, 0, 1, 2].map((u) =>
          [-1, 0, 1].map((v) => {
            const x = 300 + u * 34 + v * 22;
            const y = 185 + u * 13 - v * 10;
            return (
              <motion.circle
                key={`${u}-${v}`}
                cx={x}
                cy={y}
                r="4"
                fill="#fff"
                stroke="#ff3a45"
                strokeWidth="2"
                filter={`url(#glow-${uid})`}
                style={{ opacity: ledOp }}
              />
            );
          }),
        )}
      </motion.g>

      {/* Layer 4: 3D Acrylic Face */}
      <motion.g style={{ y: layer4Y }}>
        <path d={platePath} fill="rgba(255,255,255,0.14)" stroke="#ffffff" strokeWidth="1.8" />
        <g transform="translate(300 185) matrix(0.92 -0.35 0.92 0.35 0 0)">
          <text
            x="0"
            y="14"
            textAnchor="middle"
            fill="#fff"
            fontFamily="Big Shoulders Display, sans-serif"
            fontWeight="900"
            fontSize="44"
            letterSpacing="6"
            filter={`url(#glow-${uid})`}
          >
            JMD
          </text>
        </g>
      </motion.g>

      {/* Leader callouts */}
      <motion.g style={{ opacity: calloutOp }} fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.4">
        <line x1="450" y1="118" x2="482" y2="104" stroke="#ff5a62" strokeWidth="1" />
        <text x="488" y="108" fill="#fff">ACRYLIC FACE</text>

        <line x1="450" y1="162" x2="482" y2="162" stroke="#ff5a62" strokeWidth="1" />
        <text x="488" y="166" fill="#ff5a62">LED MODULES</text>

        <line x1="150" y1="208" x2="118" y2="208" stroke="rgba(245,238,238,0.55)" strokeWidth="1" />
        <text x="112" y="212" textAnchor="end" fill="rgba(245,238,238,0.8)">METAL FRAME</text>

        <line x1="150" y1="256" x2="118" y2="270" stroke="rgba(245,238,238,0.55)" strokeWidth="1" />
        <text x="112" y="274" textAnchor="end" fill="rgba(245,238,238,0.8)">ACP BACKING</text>
      </motion.g>
    </svg>
  );
}

/** 04 — CNC & Fabrication: gantry head slides along cutting rail tracing vector letters with spark glow */
export function Stage04Fabrication({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const jLen = useTransform(progress, [0.06, 0.28], [0, 1]);
  const mLen = useTransform(progress, [0.26, 0.62], [0, 1]);
  const dLen = useTransform(progress, [0.58, 0.92], [0, 1]);
  const headX = useTransform(progress, [0.06, 0.92], [116, 484]);
  const sparkOp = useTransform(progress, [0.06, 0.14, 0.88, 0.98], [0, 1, 1, 0.25]);
  const statusOp = useTransform(progress, [0.06, 0.22], [0.2, 1]);

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      <rect x="78" y="102" width="444" height="222" fill="#130f10" stroke="rgba(245,238,238,0.38)" strokeWidth="1.6" />
      <rect x="96" y="120" width="408" height="186" fill="rgba(255,255,255,0.025)" stroke="rgba(245,238,238,0.18)" />

      {[120, 480].map((cx) => (
        <g key={cx}>
          <rect x={cx - 10} y="92" width="20" height="16" fill="#2b2526" stroke="rgba(245,238,238,0.5)" />
          <rect x={cx - 10} y="316" width="20" height="16" fill="#2b2526" stroke="rgba(245,238,238,0.5)" />
        </g>
      ))}

      <g fill="none" stroke="rgba(245,238,238,0.16)" strokeWidth="3" strokeDasharray="4 5">
        <path d="M168 152 V250 C168 272 150 282 126 282" />
        <path d="M226 282 V168 C226 146 266 146 266 168 V282 M266 168 C266 146 306 146 306 168 V282" />
        <path d="M358 282 V152 H406 C444 152 464 176 464 217 C464 258 444 282 406 282 Z" />
      </g>

      <g fill="none" stroke="#ff3a45" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" filter={`url(#glow-${uid})`}>
        <motion.path d="M168 152 V250 C168 272 150 282 126 282" style={{ pathLength: jLen }} />
        <motion.path
          d="M226 282 V168 C226 146 266 146 266 168 V282 M266 168 C266 146 306 146 306 168 V282"
          style={{ pathLength: mLen }}
        />
        <motion.path
          d="M358 282 V152 H406 C444 152 464 176 464 217 C464 258 444 282 406 282 Z"
          style={{ pathLength: dLen }}
        />
      </g>

      <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M168 152 V250 C168 272 150 282 126 282" style={{ pathLength: jLen }} />
        <motion.path
          d="M226 282 V168 C226 146 266 146 266 168 V282 M266 168 C266 146 306 146 306 168 V282"
          style={{ pathLength: mLen }}
        />
        <motion.path
          d="M358 282 V152 H406 C444 152 464 176 464 217 C464 258 444 282 406 282 Z"
          style={{ pathLength: dLen }}
        />
      </g>

      <motion.g style={{ x: headX }}>
        <rect x="-12" y="72" width="24" height="270" fill="rgba(40,34,35,0.82)" stroke="rgba(245,238,238,0.5)" strokeWidth="1.2" />
        <rect x="-16" y="194" width="32" height="32" rx="3" fill="#ff3a45" stroke="#fff" strokeWidth="1.5" />
        <motion.circle cx="0" cy="210" r="14" fill="rgba(255,90,98,0.5)" filter={`url(#glow-${uid})`} style={{ opacity: sparkOp }} />
        <motion.circle cx="0" cy="210" r="5" fill="#fff" style={{ opacity: sparkOp }} />
        <motion.g style={{ opacity: sparkOp }} stroke="#ffbe76" strokeWidth="1.6" strokeLinecap="round">
          <line x1="0" y1="210" x2="-18" y2="196" />
          <line x1="0" y1="210" x2="17" y2="194" />
          <line x1="0" y1="210" x2="-14" y2="228" />
          <line x1="0" y1="210" x2="20" y2="224" />
        </motion.g>
      </motion.g>

      <rect x="64" y="64" width="472" height="10" fill="#2b2526" stroke="rgba(245,238,238,0.38)" />
      <rect x="64" y="340" width="472" height="10" fill="#2b2526" stroke="rgba(245,238,238,0.38)" />

      <text x="96" y="52" fill="rgba(245,238,238,0.65)" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6">
        AXIS: X-Y GANTRY · LASER CUT &amp; ROUTING
      </text>
      <motion.text
        x="504"
        y="52"
        textAnchor="end"
        fill="#ff5a62"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="9.5"
        letterSpacing="1.6"
        style={{ opacity: statusOp }}
      >
        CUTTING ACTIVE
      </motion.text>
    </svg>
  );
}

/** 05 — Bench QA & Light Test: sign illuminates from dark wireframe to full glow + 3 QA checks pass */
export function Stage05Testing({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const power = useTransform(progress, [0.05, 0.58], [0, 1]);
  const meterWidth = useTransform(progress, [0.08, 0.72], [0, 368]);
  const check1 = useTransform(progress, [0.32, 0.48], [0, 1]);
  const check2 = useTransform(progress, [0.5, 0.66], [0, 1]);
  const check3 = useTransform(progress, [0.68, 0.84], [0, 1]);

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      <rect x="116" y="88" width="368" height="132" rx="4" fill="#1b1516" stroke="rgba(245,238,238,0.45)" strokeWidth="1.8" />
      <rect x="132" y="104" width="336" height="100" fill="#110d0e" stroke="rgba(245,238,238,0.18)" />

      <text
        x="300"
        y="178"
        textAnchor="middle"
        fill="none"
        stroke="rgba(245,238,238,0.38)"
        strokeWidth="1.6"
        fontFamily="Big Shoulders Display, sans-serif"
        fontWeight="900"
        fontSize="68"
        letterSpacing="8"
      >
        LIT UP
      </text>

      <motion.text
        x="300"
        y="178"
        textAnchor="middle"
        fill="#fff"
        filter={`url(#glow-${uid})`}
        fontFamily="Big Shoulders Display, sans-serif"
        fontWeight="900"
        fontSize="68"
        letterSpacing="8"
        style={{ opacity: power }}
      >
        LIT UP
      </motion.text>

      <motion.rect
        x="132"
        y="104"
        width="336"
        height="100"
        fill="rgba(255,58,69,0.2)"
        style={{ opacity: power }}
      />

      <text x="116" y="256" fill="rgba(245,238,238,0.65)" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6">
        LUMINANCE &amp; POWER STABILITY
      </text>
      <rect x="116" y="268" width="368" height="14" rx="2" fill="rgba(255,255,255,0.06)" stroke="rgba(245,238,238,0.22)" />
      <motion.rect
        x="116"
        y="268"
        width={meterWidth}
        height="14"
        rx="2"
        fill="#ff3a45"
        filter={`url(#glow-${uid})`}
      />

      {[
        { x: 176, label: 'UNIFORM GLOW', op: check1 },
        { x: 300, label: 'WEATHER SEAL', op: check2 },
        { x: 424, label: 'LOAD CHECK', op: check3 },
      ].map((badge) => (
        <g key={badge.label}>
          <circle cx={badge.x} cy="322" r="18" fill="rgba(255,255,255,0.04)" stroke="rgba(245,238,238,0.25)" strokeWidth="1.4" />
          <motion.circle
            cx={badge.x}
            cy="322"
            r="18"
            fill="rgba(255,58,69,0.18)"
            stroke="#ff3a45"
            strokeWidth="2"
            style={{ opacity: badge.op }}
          />
          <motion.path
            d={`M${badge.x - 7} 322l4.8 4.8 9.2-9.6`}
            fill="none"
            stroke="#fff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: badge.op }}
          />
          <text
            x={badge.x}
            y="356"
            textAnchor="middle"
            fill="rgba(245,238,238,0.75)"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="8.8"
            letterSpacing="1.2"
          >
            {badge.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** 06 — Packing & Delivery: crated sign travels securely from WORKSHOP to SITE with rotating wheels & route trace */
export function Stage06Delivery({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const truckX = useTransform(progress, [0.05, 0.85], [104, 412]);
  const routeLen = useTransform(progress, [0.05, 0.85], [0, 1]);
  const wheelRot = useTransform(progress, [0.05, 0.85], [0, 540]);
  const arrivedOp = useTransform(progress, [0.76, 0.92], [0, 1]);
  const crateSealOp = useTransform(progress, [0.1, 0.28], [0, 1]);

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      {/* Top route progress header */}
      <text x="64" y="54" fill="rgba(245,238,238,0.68)" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6">
        ROUTE: GOREGAON WORKSHOP → CLIENT SITE
      </text>
      <motion.text
        x="536"
        y="54"
        textAnchor="end"
        fill="#ff5a62"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="9.5"
        letterSpacing="1.6"
        style={{ opacity: arrivedOp }}
      >
        DELIVERED
      </motion.text>

      {/* Origin & Destination landmarks */}
      <g>
        <rect x="52" y="182" width="44" height="62" fill="#1b1516" stroke="rgba(245,238,238,0.4)" strokeWidth="1.4" />
        <rect x="62" y="210" width="24" height="34" fill="rgba(255,58,69,0.12)" stroke="rgba(255,58,69,0.5)" strokeWidth="1" />
        <text x="74" y="172" textAnchor="middle" fill="rgba(245,238,238,0.65)" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" letterSpacing="1.2">
          WORKSHOP
        </text>
      </g>

      <g>
        <path
          d="M526 168c-11 0-20 9-20 20 0 15 20 34 20 34s20-19 20-34c0-11-9-20-20-20z"
          fill="rgba(255,58,69,0.14)"
          stroke="#ff3a45"
          strokeWidth="1.8"
        />
        <motion.circle cx="526" cy="188" r="7" fill="#ff3a45" filter={`url(#glow-${uid})`} style={{ opacity: arrivedOp }} />
        <circle cx="526" cy="188" r="4" fill="#fff" />
        <text x="526" y="156" textAnchor="middle" fill="#ff5a62" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" letterSpacing="1.4">
          SITE DROP
        </text>
      </g>

      {/* Road baseline */}
      <line x1="48" y1="244" x2="552" y2="244" stroke="rgba(245,238,238,0.32)" strokeWidth="1.6" />
      <line x1="48" y1="262" x2="552" y2="262" stroke="rgba(245,238,238,0.14)" strokeWidth="1" strokeDasharray="8 10" />

      {/* Active route progress line */}
      <line x1="74" y1="296" x2="526" y2="296" stroke="rgba(245,238,238,0.2)" strokeWidth="2" />
      <motion.line
        x1="74"
        y1="296"
        x2="526"
        y2="296"
        stroke="#ff3a45"
        strokeWidth="2.6"
        filter={`url(#glow-${uid})`}
        style={{ pathLength: routeLen }}
      />
      <circle cx="74" cy="296" r="4.5" fill="#fff" stroke="#ff3a45" strokeWidth="2" />
      <motion.circle cx="526" cy="296" r="5" fill="#ff3a45" stroke="#fff" strokeWidth="1.5" style={{ opacity: arrivedOp }} />

      {/* Delivery Truck carrying crated illuminated sign */}
      <motion.g style={{ x: truckX }}>
        {/* Cargo crate frame */}
        <rect x="-12" y="158" width="94" height="68" rx="3" fill="#211b1c" stroke="rgba(245,238,238,0.82)" strokeWidth="1.6" />
        {/* Inner foam-wrapped JMD sign crate */}
        <rect x="-4" y="168" width="78" height="44" fill="#120e0f" stroke="#ff3a45" strokeWidth="1.4" strokeDasharray="4 3" />
        <text
          x="35"
          y="196"
          textAnchor="middle"
          fill="#fff"
          fontFamily="Big Shoulders Display, sans-serif"
          fontWeight="900"
          fontSize="20"
          letterSpacing="3"
        >
          JMD
        </text>
        {/* Diagonal strapping bands */}
        <motion.g stroke="#ff5a62" strokeWidth="1.2" opacity="0.8" style={{ opacity: crateSealOp }}>
          <line x1="16" y1="158" x2="16" y2="226" />
          <line x1="54" y1="158" x2="54" y2="226" />
        </motion.g>

        {/* Truck cab */}
        <path
          d="M82 178 H114 L130 202 V226 H82 Z"
          fill="#2a2425"
          stroke="rgba(245,238,238,0.82)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Windshield */}
        <path d="M90 185 H110 L121 200 H90 Z" fill="rgba(255,255,255,0.14)" stroke="rgba(245,238,238,0.45)" strokeWidth="1" />
        {/* Headlight glow */}
        <circle cx="130" cy="216" r="3" fill="#fff" filter={`url(#glow-${uid})`} />
        <polygon points="130,213 162,205 162,228 130,219" fill="rgba(255,230,200,0.12)" />

        {/* Chassis bar */}
        <rect x="-14" y="224" width="146" height="8" rx="1" fill="#171213" stroke="rgba(245,238,238,0.4)" strokeWidth="1" />

        {/* Rotating wheels centered at local (0, 0) for exact browser-proof rotation */}
        {[14, 102].map((wx) => (
          <g key={wx} transform={`translate(${wx} 233)`}>
            <motion.g style={{ rotate: wheelRot }}>
              <circle cx={0} cy={0} r="11" fill="#100c0d" stroke="rgba(245,238,238,0.88)" strokeWidth="2" />
              <circle cx={0} cy={0} r="3.5" fill="#ff3a45" />
              <line x1={-8} y1={0} x2={8} y2={0} stroke="rgba(245,238,238,0.5)" strokeWidth="1.2" />
              <line x1={0} y1={-8} x2={0} y2={8} stroke="rgba(245,238,238,0.5)" strokeWidth="1.2" />
            </motion.g>
          </g>
        ))}

        {/* Transit motion trails */}
        <g stroke="#ff5a62" strokeWidth="1.4" strokeLinecap="round" opacity="0.65">
          <line x1="-24" y1="176" x2="-46" y2="176" />
          <line x1="-20" y1="194" x2="-56" y2="194" />
          <line x1="-26" y1="212" x2="-42" y2="212" />
        </g>
      </motion.g>

      {/* Bottom status chips */}
      <g fontFamily="IBM Plex Mono, monospace" fontSize="8.8" letterSpacing="1.3">
        <text x="74" y="324" fill="rgba(245,238,238,0.72)">FOAM &amp; CRATE</text>
        <text x="300" y="324" textAnchor="middle" fill="rgba(245,238,238,0.72)">STRAPPED TRANSIT</text>
        <motion.text x="526" y="324" textAnchor="end" fill="#ff5a62" style={{ opacity: arrivedOp }}>
          READY TO RIG
        </motion.text>
      </g>

      {/* Arrived check badge */}
      <motion.g style={{ opacity: arrivedOp }}>
        <rect x="234" y="346" width="132" height="24" rx="12" fill="rgba(255,58,69,0.18)" stroke="#ff3a45" strokeWidth="1.2" />
        <circle cx="255" cy="358" r="3.5" fill="#ff3a45" filter={`url(#glow-${uid})`} />
        <text x="268" y="362" fill="#fff" fontFamily="IBM Plex Mono, monospace" fontSize="9.2" letterSpacing="1.6">
          ON-SITE DROP
        </text>
      </motion.g>
    </svg>
  );
}

/** 07 — Site Installation: finished sign lowers onto storefront fascia, bolts lock, lights power ON */
export function Stage07Installation({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const hoistY = useTransform(progress, [0.04, 0.58], [-74, 0]);
  const cableH = useTransform(progress, [0.04, 0.58], [76, 150]);
  const cableOp = useTransform(progress, [0.58, 0.72], [0.85, 0]);
  const switchOn = useTransform(progress, [0.64, 0.88], [0, 1]);
  const boltOp = useTransform(progress, [0.56, 0.68], [0, 1]);

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      <line x1="48" y1="336" x2="552" y2="336" stroke="rgba(245,238,238,0.45)" strokeWidth="1.6" />

      <rect x="96" y="138" width="408" height="198" fill="#181314" stroke="rgba(245,238,238,0.5)" strokeWidth="1.6" />
      <rect x="96" y="138" width="408" height="82" fill="#211b1c" stroke="rgba(245,238,238,0.22)" />

      <rect x="128" y="238" width="112" height="98" fill="rgba(255,255,255,0.04)" stroke="rgba(245,238,238,0.28)" />
      <rect x="258" y="238" width="84" height="98" fill="rgba(255,220,200,0.05)" stroke="rgba(245,238,238,0.42)" />
      <line x1="300" y1="238" x2="300" y2="336" stroke="rgba(245,238,238,0.28)" />
      <rect x="360" y="238" width="112" height="98" fill="rgba(255,255,255,0.04)" stroke="rgba(245,238,238,0.28)" />

      <motion.polygon
        points="160,202 440,202 508,336 92,336"
        fill={`url(#warm-${uid})`}
        style={{ opacity: switchOn }}
      />

      <motion.g style={{ opacity: cableOp }}>
        <line x1="180" y1="24" x2="420" y2="24" stroke="rgba(245,238,238,0.55)" strokeWidth="3" />
        <motion.line x1="206" y1="24" x2="206" y2={cableH} stroke="#ff5a62" strokeWidth="1.6" strokeDasharray="4 3" />
        <motion.line x1="394" y1="24" x2="394" y2={cableH} stroke="#ff5a62" strokeWidth="1.6" strokeDasharray="4 3" />
      </motion.g>

      <motion.g style={{ y: hoistY }}>
        <rect
          x="152"
          y="150"
          width="296"
          height="56"
          rx="2"
          fill="#100c0d"
          stroke="rgba(245,238,238,0.8)"
          strokeWidth="1.6"
        />
        <motion.rect
          x="152"
          y="150"
          width="296"
          height="56"
          rx="2"
          fill="none"
          stroke="#ff3a45"
          strokeWidth="2.4"
          filter={`url(#glow-${uid})`}
          style={{ opacity: switchOn }}
        />
        <text
          x="300"
          y="191"
          textAnchor="middle"
          fill="rgba(245,238,238,0.35)"
          fontFamily="Big Shoulders Display, sans-serif"
          fontWeight="900"
          fontSize="40"
          letterSpacing="6"
        >
          JMD DÉCOR
        </text>
        <motion.text
          x="300"
          y="191"
          textAnchor="middle"
          fill="#fff"
          filter={`url(#glow-${uid})`}
          fontFamily="Big Shoulders Display, sans-serif"
          fontWeight="900"
          fontSize="40"
          letterSpacing="6"
          style={{ opacity: switchOn }}
        >
          JMD DÉCOR
        </motion.text>
      </motion.g>

      {[168, 432].map((bx) => (
        <motion.circle
          key={bx}
          cx={bx}
          cy="178"
          r="4"
          fill="#ff3a45"
          stroke="#fff"
          strokeWidth="1.2"
          style={{ opacity: boltOp }}
        />
      ))}

      <motion.g style={{ opacity: switchOn }}>
        <rect x="242" y="348" width="116" height="24" rx="12" fill="rgba(255,58,69,0.18)" stroke="#ff3a45" strokeWidth="1.2" />
        <circle cx="264" cy="360" r="3.5" fill="#ff3a45" filter={`url(#glow-${uid})`} />
        <text x="278" y="364" fill="#fff" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.8">
          INSTALLED
        </text>
      </motion.g>
    </svg>
  );
}

/** 08 — After-Sales Support: industrial signage maintenance rig, wrench/calibration beam & steady module checks */
export function Stage08Support({ progress, showGrid = true }: SchematicProps) {
  const uid = useId().replace(/:/g, '');
  const beamX = useTransform(progress, [0.06, 0.72], [176, 424]);
  const beamOp = useTransform(progress, [0.04, 0.14, 0.78, 0.94], [0, 0.95, 0.95, 0.35]);
  const mod1 = useTransform(progress, [0.14, 0.3], [0.25, 1]);
  const mod2 = useTransform(progress, [0.28, 0.44], [0.25, 1]);
  const mod3 = useTransform(progress, [0.42, 0.58], [0.25, 1]);
  const mod4 = useTransform(progress, [0.56, 0.72], [0.25, 1]);
  const tile1 = useTransform(progress, [0.24, 0.4], [0, 1]);
  const tile2 = useTransform(progress, [0.38, 0.54], [0, 1]);
  const tile3 = useTransform(progress, [0.52, 0.68], [0, 1]);
  const tile4 = useTransform(progress, [0.66, 0.82], [0, 1]);
  const wrenchRot = useTransform(progress, [0.15, 0.75], [-18, 8]);
  const statusOp = useTransform(progress, [0.58, 0.82], [0.3, 1]);

  return (
    <svg viewBox="0 0 600 390" className="h-full w-full" aria-hidden="true">
      <BlueprintGrid uid={uid} showGrid={showGrid} />

      <text x="64" y="48" fill="rgba(245,238,238,0.68)" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6">
        MAINTENANCE &amp; UPKEEP · JMD CREW
      </text>
      <motion.text
        x="536"
        y="48"
        textAnchor="end"
        fill="#ff5a62"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="9.5"
        letterSpacing="1.6"
        style={{ opacity: statusOp }}
      >
        ALL MODULES LIT
      </motion.text>

      {/* Architectural storefront fascia undergoing maintenance inspection */}
      <rect x="92" y="78" width="416" height="122" fill="#181314" stroke="rgba(245,238,238,0.42)" strokeWidth="1.4" />
      <rect x="92" y="78" width="416" height="18" fill="#231c1d" stroke="rgba(245,238,238,0.18)" />

      {/* Installed illuminated sign cabinet */}
      <rect
        x="146"
        y="114"
        width="308"
        height="62"
        rx="2"
        fill="#100c0d"
        stroke="rgba(245,238,238,0.75)"
        strokeWidth="1.6"
      />
      <text
        x="300"
        y="156"
        textAnchor="middle"
        fill="#fff"
        fontFamily="Big Shoulders Display, sans-serif"
        fontWeight="900"
        fontSize="40"
        letterSpacing="6"
        filter={`url(#glow-${uid})`}
      >
        JMD DÉCOR
      </text>

      {/* Inspection spotlight / calibration rail sweeping across the fascia */}
      <motion.g style={{ x: beamX, opacity: beamOp }}>
        <polygon points="-14,96 14,96 28,196 -28,196" fill={`url(#beam-${uid})`} />
        <rect x="-12" y="90" width="24" height="6" rx="1" fill="#ff3a45" filter={`url(#glow-${uid})`} />
        <line x1="0" y1="96" x2="0" y2="198" stroke="rgba(255,90,98,0.75)" strokeWidth="1.4" strokeDasharray="3 3" />
      </motion.g>

      {/* Subtle architectural mounting bolts */}
      {[160, 440].map((bx) => (
        <circle key={bx} cx={bx} cy="145" r="3.5" fill="#ff3a45" stroke="#fff" strokeWidth="1" />
      ))}

      {/* Subtle angled wrench calibration emblem (left margin of fascia) */}
      <g transform="translate(116 145)">
        <motion.g style={{ rotate: wrenchRot }}>
          <path
            d="M-4 -14a6 6 0 0 0-7 8l14 14a6 6 0 0 0 8-7l-4 1-5-5 1-4-7-7z"
            fill="#231c1d"
            stroke="#ff5a62"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </motion.g>
      </g>

      {/* Subtle sun/moon day-night visibility indicator (right margin of fascia) */}
      <g transform="translate(480 145)">
        <circle cx="0" cy="0" r="11" fill="#171213" stroke="rgba(245,238,238,0.35)" strokeWidth="1.2" />
        <path d="M-2 -6a6 6 0 1 0 6.5 9.5A5.2 5.2 0 1 1 -2 -6z" fill="#ff5a62" />
      </g>

      {/* 4 LED Module Strip Indicator Bars (architectural hardware check) */}
      <g>
        <text x="92" y="226" fill="rgba(245,238,238,0.58)" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" letterSpacing="1.4">
          ILLUMINATION BANKS · 01–04
        </text>
        {[
          { x: 92, op: mod1, lbl: 'LED 01' },
          { x: 199, op: mod2, lbl: 'LED 02' },
          { x: 306, op: mod3, lbl: 'LED 03' },
          { x: 413, op: mod4, lbl: 'LED 04' },
        ].map((m) => (
          <g key={m.lbl}>
            <rect x={m.x} y="236" width="95" height="16" rx="1.5" fill="rgba(255,255,255,0.04)" stroke="rgba(245,238,238,0.22)" strokeWidth="1" />
            <motion.rect
              x={m.x + 2}
              y="238"
              width="91"
              height="12"
              rx="1"
              fill="#ff3a45"
              filter={`url(#glow-${uid})`}
              style={{ opacity: m.op }}
            />
            <text
              x={m.x + 47.5}
              y="247"
              textAnchor="middle"
              fill="#fff"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="7.8"
              letterSpacing="1.2"
            >
              {m.lbl}
            </text>
          </g>
        ))}
      </g>

      {/* 2x2 Industrial Maintenance Checklist Grid (clean signage drafting tiles) */}
      {[
        { x: 92, y: 274, title: 'FASCIA CLEANING', sub: 'ACRYLIC & ACP CARE', op: tile1 },
        { x: 306, y: 274, title: 'LED RETROFITS', sub: 'EVEN BRIGHTNESS', op: tile2 },
        { x: 92, y: 318, title: 'POWER & DRIVERS', sub: 'WIRING & LOAD QA', op: tile3 },
        { x: 306, y: 318, title: 'REPAIR CREW', sub: 'ON-SITE SERVICE', op: tile4 },
      ].map((t) => (
        <g key={t.title}>
          <rect x={t.x} y={t.y} width="202" height="34" rx="1.5" fill="rgba(255,255,255,0.03)" stroke="rgba(245,238,238,0.22)" strokeWidth="1.2" />
          <motion.rect
            x={t.x}
            y={t.y}
            width="202"
            height="34"
            rx="1.5"
            fill="rgba(255,58,69,0.12)"
            stroke="#ff3a45"
            strokeWidth="1.3"
            style={{ opacity: t.op }}
          />
          <rect x={t.x + 12} y={t.y + 10} width="14" height="14" rx="1.5" fill="none" stroke="rgba(245,238,238,0.4)" strokeWidth="1.1" />
          <motion.path
            d={`M${t.x + 15} ${t.y + 17}l3 3 5.5-5.8`}
            fill="none"
            stroke="#fff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: t.op }}
          />
          <text
            x={t.x + 36}
            y={t.y + 16}
            fill="#fff"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="9"
            fontWeight="600"
            letterSpacing="1.2"
          >
            {t.title}
          </text>
          <text
            x={t.x + 36}
            y={t.y + 27}
            fill="rgba(245,238,238,0.58)"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="7.5"
            letterSpacing="1.1"
          >
            {t.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

export const STAGE_SCHEMATICS: React.ComponentType<SchematicProps>[] = [
  Stage01Order,
  Stage02Survey,
  Stage03Materials,
  Stage04Fabrication,
  Stage05Testing,
  Stage06Delivery,
  Stage07Installation,
  Stage08Support,
];
