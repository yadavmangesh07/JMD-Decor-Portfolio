import { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Layers, Sparkles, Sun } from 'lucide-react';
import { JmdLogo } from './JmdLogo';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Modern frameless architectural sign sculpture built with pure GPU CSS 3D,
 * real exact JmdLogo SVG, damped pointer parallax, orbiting hairline arcs,
 * dynamic specular sheen, interactive 4-layer CAD explode, and Halo/Studio lighting.
 * Zero WebGL overhead — instant frame-0 paint and silky 120fps everywhere.
 */
export function HeroSignMotion() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [haloMode, setHaloMode] = useState(true);

  // Raw pointer coords normalized -0.5..0.5 (updated with zero React re-renders)
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const smoothX = useSpring(px, { stiffness: 120, damping: 22, mass: 0.5 });
  const smoothY = useSpring(py, { stiffness: 120, damping: 22, mass: 0.5 });

  // Damped 3D tilt for the floating architectural monolith
  const rotY = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const rotX = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  // Dynamic specular reflection sweeping across the frosted glass face
  const sheenX = useTransform(smoothX, [-0.5, 0.5], ['15%', '85%']);
  const sheenY = useTransform(smoothY, [-0.5, 0.5], ['15%', '85%']);
  const sheenBg = useMotionTemplate`radial-gradient(360px circle at ${sheenX} ${sheenY}, rgba(255,255,255,0.22), transparent 62%)`;

  // Subtle counter-parallax for floating status chips
  const chip1X = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const chip1Y = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const chip2X = useTransform(smoothX, [-0.5, 0.5], [12, -12]);
  const chip2Y = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  const handleLeave = () => {
    px.set(0);
    py.set(0);
  };

  const expRotX = exploded ? 24 : 0;
  const expRotY = exploded ? -22 : 0;

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative mx-auto flex aspect-[5/4.2] w-full max-w-[600px] flex-col items-center justify-center select-none lg:mx-0 lg:max-w-none"
      style={{ perspective: '1250px' }}
    >
      {/* Ambient frameless backlight aura breathing smoothly behind the monolith */}
      <motion.div
        aria-hidden="true"
        animate={{
          scale: haloMode ? [1, 1.07, 1] : 0.94,
          opacity: haloMode ? [0.55, 0.78, 0.55] : 0.2,
        }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-[12%] rounded-full blur-[64px]"
        style={{
          background: haloMode
            ? 'radial-gradient(circle, rgba(236,28,36,0.52) 0%, rgba(198,16,25,0.22) 48%, transparent 74%)'
            : 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(180,175,176,0.12) 52%, transparent 76%)',
        }}
      />

      {/* Precision orbiting hairline rings (modern museum sculpture feel) */}
      <motion.div
        aria-hidden="true"
        style={{
          rotateX: rotX,
          rotateY: rotY,
          transformStyle: 'preserve-3d',
        }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        {/* Outer subtle slow orbital ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
          className="absolute h-[84%] w-[84%] max-h-[440px] max-w-[440px] rounded-full border border-[var(--line-strong)]/60"
        >
          <span
            className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[var(--accent)]"
            style={{ boxShadow: haloMode ? '0 0 14px var(--glow)' : 'none' }}
          />
        </motion.div>

        {/* Inner counter-rotating precision ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="absolute h-[64%] w-[64%] max-h-[340px] max-w-[340px] rounded-full border border-dashed border-[var(--line-strong)]/50"
        >
          <span className="absolute right-4 bottom-8 h-1.5 w-1.5 rounded-full bg-[var(--fg-2)]/70" />
        </motion.div>
      </motion.div>

      {/* Centerpiece: Floating Multi-Layer 3D Architectural Sign Monolith */}
      <motion.div
        onClick={() => setExploded((v) => !v)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExploded((v) => !v);
          }
        }}
        aria-label={exploded ? 'Assemble sign layers' : 'Explode sign layers to inspect construction'}
        style={{
          rotateX: rotX,
          rotateY: rotY,
          transformStyle: 'preserve-3d',
        }}
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 h-[56%] w-[80%] max-h-[290px] max-w-[430px] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        <motion.div
          animate={{ rotateX: expRotX, rotateY: expRotY }}
          transition={{ duration: 0.72, ease: EASE }}
          className="relative h-full w-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Layer 1: Brushed Anodized ACP Backing Slab */}
          <motion.div
            animate={{ z: exploded ? -62 : 0 }}
            transition={{ duration: 0.72, ease: EASE }}
            style={{
              transformStyle: 'preserve-3d',
              background:
                'linear-gradient(145deg, #1f1a1b 0%, #120e0f 55%, #191416 100%)',
            }}
            className="absolute inset-0 rounded-2xl border border-white/14 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.72)]"
          >
            {/* Subtle horizontal brushed grain sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl opacity-30"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 4px)',
              }}
            />
            {exploded && (
              <span className="font-mono-tech absolute bottom-3 left-4 text-[0.54rem] tracking-[0.18em] text-white/65 uppercase">
                01 · Brushed ACP Base
              </span>
            )}
          </motion.div>

          {/* Layer 2: Internal Structural MS Frame */}
          <motion.div
            animate={{
              z: exploded ? -18 : 2,
              opacity: exploded ? 1 : 0,
            }}
            transition={{ duration: 0.72, ease: EASE }}
            className="pointer-events-none absolute inset-3 rounded-xl border border-white/28"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          >
            <span className="font-mono-tech absolute bottom-2 left-3 text-[0.54rem] tracking-[0.18em] text-white/75 uppercase">
              02 · Structural Frame
            </span>
          </motion.div>

          {/* Layer 3: Diffused LED Halo Light Plane */}
          <motion.div
            animate={{
              z: exploded ? 24 : 4,
              opacity: haloMode ? (exploded ? 0.96 : 0.85) : 0.14,
            }}
            transition={{ duration: 0.72, ease: EASE }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl border border-white/10"
            style={{
              background: exploded
                ? 'radial-gradient(62% 62% at 50% 50%, rgba(255,60,72,0.45), rgba(20,12,14,0.3) 76%)'
                : 'radial-gradient(54% 58% at 50% 50%, rgba(255,52,64,0.42), transparent 72%)',
            }}
          >
            {exploded && (
              <span className="font-mono-tech absolute bottom-3 left-4 text-[0.54rem] tracking-[0.18em] text-[#ff8d94] uppercase">
                03 · LED Halo Diffuser
              </span>
            )}
          </motion.div>

          {/* Layer 4: Exact Official JMD Logo Acrylic Face + Pointer Specular Sheen */}
          <motion.div
            animate={{ z: exploded ? 68 : 16 }}
            transition={{ duration: 0.72, ease: EASE }}
            className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/18 bg-gradient-to-br from-white/[0.08] via-transparent to-black/20 px-8"
            style={{
              backdropFilter: exploded ? 'blur(2px)' : undefined,
              boxShadow: haloMode
                ? 'inset 0 1px 0 rgba(255,255,255,0.22), 0 0 42px -12px rgba(236,28,36,0.48)'
                : 'inset 0 1px 0 rgba(255,255,255,0.26)',
            }}
          >
            {/* Pointer-tracked glass sheen */}
            <motion.div
              aria-hidden="true"
              style={{ background: sheenBg }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Exact real JMD SVG mark — razor-sharp at every angle */}
            <div
              className="relative z-10 w-[72%] max-w-[260px] transition-all duration-500"
              style={{
                filter: haloMode
                  ? 'drop-shadow(0 0 22px rgba(255,48,60,0.72)) drop-shadow(0 10px 24px rgba(0,0,0,0.5))'
                  : 'drop-shadow(0 10px 20px rgba(0,0,0,0.45))',
              }}
            >
              <JmdLogo className="h-auto w-full" onDark />
            </div>

            <p className="font-mono-tech relative z-10 mt-5 text-[0.58rem] font-medium tracking-[0.26em] text-white/70 uppercase">
              ACP · LED · Neon · Fabrication
            </p>

            {/* Subtle top hairline glint */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-10 left-10 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Modern floating glass status pill — top-left parallax */}
      <motion.div
        style={{ x: chip1X, y: chip1Y }}
        className="pointer-events-none absolute top-6 left-2 z-20 hidden items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface-glass)] px-3.5 py-1.5 shadow-lg backdrop-blur-md sm:inline-flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
        <span className="font-mono-tech text-[0.58rem] font-medium tracking-[0.16em] text-[var(--fg)] uppercase">
          Interactive Sign Layers
        </span>
      </motion.div>

      {/* Modern minimal control pill — bottom center/right parallax */}
      <motion.div
        style={{ x: chip2X, y: chip2Y }}
        className="relative z-20 mt-7 flex flex-wrap items-center justify-center gap-2 sm:absolute sm:right-2 sm:bottom-5 sm:mt-0"
      >
        <button
          type="button"
          onClick={() => setExploded((v) => !v)}
          className={`font-mono-tech inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.6rem] font-medium tracking-[0.14em] uppercase backdrop-blur-md transition-all ${
            exploded
              ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-white shadow-md'
              : 'border-[var(--line-strong)] bg-[var(--surface-glass)] text-[var(--fg)] hover:border-[var(--accent)]'
          }`}
        >
          <Layers className="h-3 w-3" aria-hidden="true" />
          <span>{exploded ? 'Stack layers' : 'Explode layers'}</span>
        </button>

        <button
          type="button"
          onClick={() => setHaloMode((v) => !v)}
          aria-label={haloMode ? 'Switch sign lighting to studio' : 'Switch sign lighting to halo glow'}
          className="font-mono-tech inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface-glass)] px-3.5 py-1.5 text-[0.6rem] font-medium tracking-[0.14em] text-[var(--fg)] uppercase backdrop-blur-md transition-colors hover:border-[var(--accent)]"
        >
          {haloMode ? (
            <>
              <Sparkles className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              <span>Halo Glow</span>
            </>
          ) : (
            <>
              <Sun className="h-3 w-3 text-amber-500" aria-hidden="true" />
              <span>Studio</span>
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
