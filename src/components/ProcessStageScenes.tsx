import { motion, useTransform, type MotionValue } from 'framer-motion';

interface SceneProps {
  /** Normalized 0..1 progress within this specific stage */
  progress: MotionValue<number>;
}

/** 01 · Order & Brief — Approved quote sheet, storefront brief & crimson stamp */
function OrderScene({ progress }: SceneProps) {
  const row1 = useTransform(progress, [0.05, 0.25], [0, 1]);
  const row2 = useTransform(progress, [0.22, 0.44], [0, 1]);
  const row3 = useTransform(progress, [0.4, 0.62], [0, 1]);
  const stampOpacity = useTransform(progress, [0.62, 0.78], [0, 1]);
  const stampScale = useTransform(progress, [0.6, 0.8], [1.75, 1]);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="relative w-full max-w-[440px] border border-white/18 bg-[#181314] p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-white/12 pb-3">
          <div>
            <p className="font-mono-tech text-[0.58rem] tracking-[0.2em] text-[#ff5a62] uppercase">
              Project Brief · #JMD-01
            </p>
            <p className="font-display mt-0.5 text-2xl leading-none font-black uppercase text-white">
              Signage Order Intake
            </p>
          </div>
          <span className="font-mono-tech border border-white/15 bg-white/5 px-2 py-1 text-[0.55rem] tracking-[0.14em] text-white/70 uppercase">
            Step 01
          </span>
        </div>

        {/* Checklist rows drawing progressively */}
        <div className="mt-4 flex flex-col gap-3">
          {[
            { label: 'Brand Logo & Artwork', meta: 'VECTOR SVG / AI', prog: row1 },
            { label: 'Storefront Photo & Dimensions', meta: '4,800 × 1,200 MM', prog: row2 },
            { label: 'Finish & Budget Quote', meta: 'APPROVED SCOPE', prog: row3 },
          ].map((item) => (
            <motion.div
              key={item.label}
              style={{ opacity: item.prog }}
              className="flex items-center justify-between gap-3 border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-5 w-5 shrink-0 place-items-center bg-[var(--accent)] text-[0.65rem] font-bold text-white">
                  ✓
                </span>
                <span className="text-[0.82rem] font-semibold text-white/90">{item.label}</span>
              </div>
              <span className="font-mono-tech hidden text-[0.54rem] tracking-[0.12em] text-white/50 uppercase sm:inline">
                {item.meta}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Animated color swatch + schedule footer */}
        <div className="mt-4 flex items-center justify-between border-t border-white/12 pt-3 font-mono-tech text-[0.56rem] tracking-[0.14em] text-white/55 uppercase">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-[#ec1c24]" />
            <span className="h-2.5 w-2.5 bg-[#221c1d] ring-1 ring-white/25" />
            <span className="h-2.5 w-2.5 bg-white" />
            <span className="ml-1">Palette Locked</span>
          </span>
          <span>Timeline Ready</span>
        </div>

        {/* Slam-down Approved Stamp */}
        <motion.div
          style={{ opacity: stampOpacity, scale: stampScale, rotate: -10 }}
          className="font-mono-tech pointer-events-none absolute right-5 bottom-12 border-[2.5px] border-[#ff3a45] bg-[#140e0f]/90 px-3.5 py-1.5 text-[0.72rem] font-bold tracking-[0.22em] text-[#ff4c57] uppercase shadow-[0_0_24px_rgba(255,58,69,0.45)]"
        >
          Brief Locked
        </motion.div>
      </div>
    </div>
  );
}

/** 02 · Site Survey & CAD — Laser rangefinder measuring fascia + live CAD blueprint */
function SurveyScene({ progress }: SceneProps) {
  const beamW = useTransform(progress, [0.05, 0.55], ['0%', '100%']);
  const cadOpacity = useTransform(progress, [0.42, 0.85], [0, 1]);
  const laserX = useTransform(progress, [0.08, 0.88], ['8%', '92%']);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="relative w-full max-w-[460px]">
        {/* Width dimension arrow */}
        <div className="mb-2 flex items-center gap-2 font-mono-tech text-[0.6rem] tracking-[0.16em] text-[#ff5a62] uppercase">
          <span className="h-px flex-1 bg-[#ff3a45]/60" />
          <span>← 4,800 MM WIDTH →</span>
          <span className="h-px flex-1 bg-[#ff3a45]/60" />
        </div>

        {/* Storefront fascia wall being laser-scanned */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border border-white/25 bg-[#1b1517]">
          {/* Blueprint grid overlay fading in */}
          <motion.div
            style={{
              opacity: cadOpacity,
              backgroundImage:
                'linear-gradient(rgba(255,58,69,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,58,69,0.16) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
            className="absolute inset-0"
          />

          {/* Fascia horizontal mounting bar */}
          <div className="relative mx-auto mt-[14%] flex h-[34%] w-[78%] items-center justify-center border border-dashed border-white/35 bg-white/[0.04]">
            <motion.div
              style={{ width: beamW }}
              className="absolute inset-y-0 left-0 bg-[var(--accent)]/18"
            />
            <span className="font-display relative z-10 text-3xl font-black tracking-[0.18em] text-white/35 uppercase sm:text-4xl">
              JMD CAD
            </span>
            {/* Power point marker */}
            <span className="font-mono-tech absolute -right-2 -bottom-5 flex items-center gap-1 text-[0.52rem] tracking-[0.12em] text-amber-300 uppercase">
              ⚡ Power Point
            </span>
          </div>

          {/* Ground storefront windows silhouette */}
          <div className="absolute right-[11%] bottom-0 left-[11%] grid h-[30%] grid-cols-3 gap-2 pt-2">
            {[0, 1, 2].map((w) => (
              <div key={w} className="border-t border-x border-white/15 bg-white/[0.03]" />
            ))}
          </div>

          {/* Sweeping red laser scanner bar */}
          <motion.div
            style={{ left: laserX }}
            className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#ff3a45] shadow-[0_0_16px_4px_rgba(255,58,69,0.75)]"
          >
            <span className="absolute top-2 -left-1 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_10px_#ff3a45]" />
          </motion.div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[0.58rem] tracking-[0.14em] text-white/65 uppercase">
          <span>Height: 1,200 MM</span>
          <span className="text-[#ff5a62]">● Laser Survey Active</span>
          <span>1:1 Shop Drawing</span>
        </div>
      </div>
    </div>
  );
}

/** 03 · Material & LED Spec — Crystal-clear 4-layer CSS 3D Isometric Exploded Stack */
function MaterialsScene({ progress }: SceneProps) {
  const spread = useTransform(progress, [0.05, 0.72], [0.18, 1]);
  const z1 = useTransform(spread, (v) => `${-52 * v}px`);
  const z2 = useTransform(spread, (v) => `${-8 * v}px`);
  const z3 = useTransform(spread, (v) => `${38 * v}px`);
  const z4 = useTransform(spread, (v) => `${86 * v}px`);
  const labelOp = useTransform(progress, [0.32, 0.62], [0, 1]);

  const layers = [
    { num: '01', name: '4mm Brushed ACP Backplate', bg: 'bg-[#2a2426] border-white/25', z: z1, tag: 'Weatherproof Base' },
    { num: '02', name: 'MS Steel Sub-Frame Truss', bg: 'bg-[#3d3437]/95 border-white/30', z: z2, tag: 'Structural Rig' },
    { num: '03', name: 'IP67 LED Module Array', bg: 'bg-[#5c1218]/95 border-[#ff4c57]/70', z: z3, tag: 'High-Lumen Diodes' },
    { num: '04', name: '3D Acrylic Face · JMD', bg: 'bg-[#d9141e]/95 border-white/75', z: z4, tag: 'Gloss UV Front' },
  ];

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="grid w-full max-w-[490px] grid-cols-1 items-center gap-6 sm:grid-cols-[1.1fr_0.9fr]">
        {/* Crisp 3D Isometric Stack */}
        <div
          className="relative mx-auto h-[230px] w-[220px] sm:h-[250px] sm:w-[230px]"
          style={{ perspective: '900px' }}
        >
          <div
            className="relative h-full w-full"
            style={{
              transform: 'rotateX(54deg) rotateZ(-28deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {layers.map((layer, idx) => (
              <motion.div
                key={layer.num}
                style={{ translateZ: layer.z }}
                className={`absolute inset-x-4 top-[26%] flex h-[48%] items-center justify-center border-2 shadow-xl ${layer.bg}`}
              >
                {idx === 1 && (
                  <div
                    aria-hidden="true"
                    className="h-full w-full opacity-55"
                    style={{
                      backgroundImage:
                        'linear-gradient(rgba(255,255,255,0.45) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.45) 2px, transparent 2px)',
                      backgroundSize: '26px 22px',
                    }}
                  />
                )}
                {idx === 2 && (
                  <div className="grid grid-cols-5 gap-2.5">
                    {Array.from({ length: 10 }).map((_, d) => (
                      <span
                        key={d}
                        className="h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_10px_#ff3a45]"
                      />
                    ))}
                  </div>
                )}
                {idx === 3 && (
                  <span className="font-display text-4xl font-black tracking-wider text-white">
                    JMD
                  </span>
                )}
                {idx === 0 && (
                  <span className="font-mono-tech text-[0.58rem] tracking-[0.2em] text-white/60 uppercase">
                    ACP PANEL
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Clear Labeled Spec Callouts */}
        <motion.div style={{ opacity: labelOp }} className="flex flex-col gap-2">
          {[...layers].reverse().map((layer) => (
            <div
              key={layer.num}
              className="flex items-center justify-between gap-2 border-l-2 border-[var(--accent)] bg-white/[0.04] px-3 py-2"
            >
              <div>
                <p className="text-[0.76rem] font-bold text-white leading-tight">{layer.name}</p>
                <p className="font-mono-tech text-[0.52rem] tracking-[0.12em] text-white/50 uppercase">
                  {layer.tag}
                </p>
              </div>
              <span className="font-mono-tech text-[0.6rem] font-semibold text-[#ff5a62]">
                {layer.num}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/** 04 · CNC & Fabrication — Moving gantry router cutting JMD letters with cut meter */
function CncScene({ progress }: SceneProps) {
  const gantryX = useTransform(progress, [0.05, 0.92], ['12%', '86%']);
  const headY = useTransform(progress, [0.05, 0.3, 0.6, 0.92], ['32%', '68%', '28%', '62%']);
  const cutWidth = useTransform(progress, [0.05, 0.92], ['0%', '100%']);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-[460px]">
        {/* CNC Machine Bed */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border-2 border-white/25 bg-[#171213]">
          {/* Table T-slot lines */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 28px)',
            }}
          />

          {/* Raw ACP Sheet being routed */}
          <div className="absolute inset-[14%] flex items-center justify-center border border-white/20 bg-[#231d1f]">
            {/* Uncut ghost outline */}
            <span className="font-display text-stroke-plate text-[4.4rem] leading-none font-black tracking-[0.12em] opacity-35 sm:text-[5.2rem]">
              JMD
            </span>
            {/* Freshly laser/CNC routed bright crimson reveal */}
            <motion.div
              style={{ width: cutWidth }}
              className="absolute inset-y-0 left-0 flex items-center overflow-hidden"
            >
              <span className="font-display w-full text-center text-[4.4rem] leading-none font-black tracking-[0.12em] text-[#ff3a45] sm:text-[5.2rem]" style={{ textShadow: '0 0 18px rgba(255,58,69,0.65)' }}>
                JMD
              </span>
            </motion.div>
          </div>

          {/* Moving Overhead Gantry Bridge */}
          <motion.div
            style={{ left: gantryX }}
            className="pointer-events-none absolute inset-y-0 w-3.5 -translate-x-1/2 border-x border-white/30 bg-[#3a3235]/95 shadow-2xl"
          >
            {/* Moving Router Spindle Carriage */}
            <motion.div
              style={{ top: headY }}
              className="absolute left-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-[var(--accent)] shadow-[0_0_24px_8px_rgba(255,112,56,0.85)]"
            >
              <span className="h-2 w-2 rounded-full bg-white" />
            </motion.div>
          </motion.div>
        </div>

        {/* Live fabrication cut progress bar */}
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[0.58rem] tracking-[0.16em] text-white/65 uppercase">
            <span>CNC Router · Goregaon Workshop</span>
            <span className="text-[#ff5a62]">Routing · Welding · Wiring</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden bg-white/10">
            <motion.div
              style={{ width: cutWidth }}
              className="h-full bg-[var(--accent)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** 05 · Bench QA & Light Test — Sequential J→M→D power-on + Lux scan + pass checks */
function QaScene({ progress }: SceneProps) {
  const jLit = useTransform(progress, [0.05, 0.25], [0.15, 1]);
  const mLit = useTransform(progress, [0.22, 0.44], [0.15, 1]);
  const dLit = useTransform(progress, [0.4, 0.62], [0.15, 1]);
  const scanX = useTransform(progress, [0.1, 0.85], ['-10%', '110%']);
  const passOp = useTransform(progress, [0.58, 0.82], [0, 1]);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-[460px]">
        <div className="relative overflow-hidden border border-white/15 bg-[#0c090a] px-6 py-10 text-center">
          <p className="font-mono-tech mb-4 text-[0.56rem] tracking-[0.22em] text-white/45 uppercase">
            Darkroom Bench Luminance Test
          </p>

          <div className="relative inline-flex items-center gap-3">
            {[
              { ch: 'J', op: jLit },
              { ch: 'M', op: mLit },
              { ch: 'D', op: dLit },
            ].map((item) => (
              <motion.span
                key={item.ch}
                style={{
                  opacity: item.op,
                  textShadow: '0 0 12px #ff3a45, 0 0 32px rgba(255,58,69,0.75)',
                }}
                className="font-display text-[5rem] leading-none font-black text-white sm:text-[6rem]"
              >
                {item.ch}
              </motion.span>
            ))}
          </div>

          {/* Sweeping Lux Scanner */}
          <motion.div
            style={{ left: scanX }}
            className="pointer-events-none absolute inset-y-0 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-emerald-400/25 to-transparent"
          />
        </div>

        {/* Crisp Live Pass Readouts */}
        <motion.div
          style={{ opacity: passOp }}
          className="mt-3 grid grid-cols-3 gap-2 font-mono-tech text-[0.55rem] tracking-[0.12em] uppercase"
        >
          {[
            { k: 'Uniformity', v: '98% PASS' },
            { k: 'Thermal', v: '38°C OK' },
            { k: 'IP67 Seal', v: 'VERIFIED' },
          ].map((stat) => (
            <div key={stat.k} className="border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-2 text-center">
              <p className="text-white/55">{stat.k}</p>
              <p className="mt-0.5 font-semibold text-emerald-400">{stat.v}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/** 06 · Packing & Delivery — Crated sign strapped shut + scroll-driven JMD delivery van */
function DeliveryScene({ progress }: SceneProps) {
  const strapScale = useTransform(progress, [0.04, 0.36], [0, 1]);
  const vanLeft = useTransform(progress, [0.18, 0.94], ['2%', '74%']);
  const roadFill = useTransform(progress, [0.18, 0.94], ['6%', '88%']);
  const wheelRotate = useTransform(progress, [0.18, 0.94], [0, 720]);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-[460px]">
        {/* Wooden protective crate housing */}
        <div className="relative mx-auto flex h-[132px] w-full max-w-[290px] items-center justify-center border-[3px] border-[#b79065] bg-[#2a2119] shadow-2xl">
          <div className="pointer-events-none absolute inset-0 border-[9px] border-[#8b6844]/55" />
          <div className="text-center">
            <span className="font-display text-3xl font-black tracking-[0.16em] text-white/85">
              JMD
            </span>
            <p className="font-mono-tech mt-0.5 text-[0.5rem] tracking-[0.2em] text-[#e5be91] uppercase">
              Foam-Wrapped · Fragile ↑
            </p>
          </div>
          <motion.span
            style={{ scaleY: strapScale }}
            className="absolute inset-y-0 left-[24%] w-2.5 origin-top bg-[var(--accent)]"
          />
          <motion.span
            style={{ scaleY: strapScale }}
            className="absolute inset-y-0 right-[24%] w-2.5 origin-bottom bg-[var(--accent)]"
          />
        </div>

        {/* Scroll-driven JMD Delivery Van gliding along highway track */}
        <div className="relative mt-11 pt-7">
          <motion.div
            style={{ left: vanLeft }}
            className="pointer-events-none absolute top-[-18px] w-[108px] will-change-transform"
          >
            <svg viewBox="0 0 120 62" className="h-auto w-full overflow-visible" aria-hidden="true">
              {/* Soft warm headlight beam */}
              <polygon points="110,33 142,24 142,46 110,42" fill="rgba(255,232,168,0.22)" />
              {/* Cargo body */}
              <rect x="6" y="10" width="72" height="36" rx="2" fill="#231c1e" stroke="#f5eeee" strokeWidth="1.6" strokeOpacity="0.85" />
              <rect x="6" y="34" width="72" height="5" fill="#d9141e" />
              {/* JMD livery on cargo side */}
              <text
                x="42"
                y="29"
                textAnchor="middle"
                fill="#ffffff"
                fontFamily="Big Shoulders Display, sans-serif"
                fontWeight="900"
                fontSize="16"
                letterSpacing="1.6"
              >
                JMD
              </text>
              {/* Van cab */}
              <path d="M78 18 H96 L110 30 V46 H78 Z" fill="#2f2628" stroke="#f5eeee" strokeWidth="1.6" strokeOpacity="0.85" strokeLinejoin="round" />
              {/* Windshield */}
              <path d="M82 22 H94 L104 31 H82 Z" fill="#637b92" fillOpacity="0.72" />
              {/* Headlight & taillight */}
              <rect x="107" y="34" width="4" height="5" rx="1" fill="#ffe6a3" />
              <rect x="4" y="34" width="3" height="6" rx="1" fill="#ff3a45" />
              {/* Front & rear bumpers */}
              <rect x="3" y="44" width="110" height="3" rx="1" fill="#463d40" />
              {/* Rear wheel */}
              <g transform="translate(28 47)">
                <circle r="9.5" fill="#0f0c0d" stroke="#d9d2d3" strokeWidth="2" />
                <motion.g style={{ rotate: wheelRotate }}>
                  <line x1="-5" y1="0" x2="5" y2="0" stroke="#ff5a62" strokeWidth="1.8" />
                  <line x1="0" y1="-5" x2="0" y2="5" stroke="#ff5a62" strokeWidth="1.8" />
                </motion.g>
                <circle r="2.2" fill="#f5eeee" />
              </g>
              {/* Front wheel */}
              <g transform="translate(92 47)">
                <circle r="9.5" fill="#0f0c0d" stroke="#d9d2d3" strokeWidth="2" />
                <motion.g style={{ rotate: wheelRotate }}>
                  <line x1="-5" y1="0" x2="5" y2="0" stroke="#ff5a62" strokeWidth="1.8" />
                  <line x1="0" y1="-5" x2="0" y2="5" stroke="#ff5a62" strokeWidth="1.8" />
                </motion.g>
                <circle r="2.2" fill="#f5eeee" />
              </g>
            </svg>
          </motion.div>

          {/* Road surface & dashed highway center line */}
          <div className="relative h-[5px] w-full overflow-hidden bg-white/15">
            <motion.div
              style={{ width: roadFill }}
              className="h-full bg-[var(--accent)]"
            />
          </div>
          <div
            aria-hidden="true"
            className="mt-1 h-[2px] w-full opacity-35"
            style={{
              backgroundImage: 'repeating-linear-gradient(90deg, #fff 0 12px, transparent 12px 24px)',
            }}
          />

          <div className="mt-2.5 flex items-center justify-between font-mono-tech text-[0.56rem] tracking-[0.15em] text-white/60 uppercase">
            <span>Goregaon Workshop</span>
            <span>Client Site Drop</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 07 · Site Installation — Rigging hoist lowers glowing JMD sign onto storefront */
function InstallScene({ progress }: SceneProps) {
  const signY = useTransform(progress, [0.05, 0.72], ['-68%', '0%']);
  const glowOp = useTransform(progress, [0.68, 0.92], [0.15, 1]);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="relative aspect-[16/10] w-full max-w-[460px] overflow-hidden border border-white/15 bg-[#120e0f]">
        {/* Storefront building facade */}
        <div className="absolute right-[8%] bottom-0 left-[8%] top-[24%] border-x border-t border-white/15 bg-[#1f191b]">
          {/* Mounted Fascia Dock */}
          <div className="relative mx-auto mt-[8%] flex h-[34%] w-[78%] items-center justify-center border border-dashed border-white/25">
            {/* Twin Rigging Cables + Descending Sign */}
            <motion.div style={{ y: signY }} className="relative flex flex-col items-center">
              <div className="pointer-events-none absolute -top-32 flex w-[84%] justify-between">
                <span className="h-32 w-[2px] bg-white/65" />
                <span className="h-32 w-[2px] bg-white/65" />
              </div>
              <motion.div
                style={{ opacity: glowOp }}
                className="border border-white/20 bg-[#140e0f] px-6 py-2 shadow-[0_0_32px_rgba(255,58,69,0.75)]"
              >
                <span
                  className="font-display text-4xl leading-none font-black tracking-[0.14em] text-white"
                  style={{ textShadow: '0 0 14px #ff3a45' }}
                >
                  JMD
                </span>
              </motion.div>
            </motion.div>
          </div>

          {/* Canopy awning + illuminated glass windows */}
          <div className="mt-2 h-2.5 w-full bg-[#332a2d]" />
          <motion.div
            style={{ opacity: glowOp }}
            className="grid h-[42%] grid-cols-3 gap-2.5 p-3"
          >
            {[0, 1, 2].map((w) => (
              <div
                key={w}
                className="border border-amber-200/25 bg-gradient-to-b from-amber-200/25 to-amber-100/5"
              />
            ))}
          </motion.div>
        </div>

        <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between font-mono-tech text-[0.55rem] tracking-[0.16em] text-white/65 uppercase">
          <span>Crane Rigging & Mount</span>
          <motion.span style={{ opacity: glowOp }} className="text-[#ff5a62]">
            ● Live Switch-On Handover
          </motion.span>
        </div>
      </div>
    </div>
  );
}

/** 08 · After-Sales Support — Active mounted sign with care & warranty diagnostics */
function SupportScene({ progress }: SceneProps) {
  const pulseOp = useTransform(progress, [0.1, 0.7], [0.4, 1]);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-[460px]">
        <div className="relative border border-white/15 bg-[#161113] p-6 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/12 px-3 py-1 font-mono-tech text-[0.56rem] tracking-[0.18em] text-emerald-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Warranty & Care Active
          </div>

          <p
            className="font-display my-4 text-6xl leading-none font-black tracking-[0.14em] text-white"
            style={{ textShadow: '0 0 18px rgba(255,58,69,0.7)' }}
          >
            JMD
          </p>

          <motion.div
            style={{ opacity: pulseOp }}
            className="grid grid-cols-2 gap-2.5 text-left"
          >
            {[
              { t: 'Periodic Cleaning', d: 'Gloss & facade upkeep' },
              { t: 'LED & Driver Care', d: 'Fast module retrofits' },
              { t: 'Power Diagnostics', d: 'Load & seal inspection' },
              { t: 'Priority Repairs', d: 'Rapid Mumbai dispatch' },
            ].map((item) => (
              <div key={item.t} className="border border-white/12 bg-white/[0.03] px-3 py-2.5">
                <p className="text-[0.76rem] font-bold text-white leading-tight">{item.t}</p>
                <p className="font-mono-tech mt-0.5 text-[0.52rem] tracking-[0.1em] text-white/50 uppercase">
                  {item.d}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export const PROCESS_STORY_SCENES = [
  OrderScene,
  SurveyScene,
  MaterialsScene,
  CncScene,
  QaScene,
  DeliveryScene,
  InstallScene,
  SupportScene,
] as const;
