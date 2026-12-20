import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PROCESS_STAGES, type ProcessStage } from '../data/process';
import { STAGE_SCHEMATICS } from './ProcessSchematics';
import { ProcessScene3D } from './three/ProcessScene3D';

interface ProcessJourneyProps {
  onScrollTo: (target: string | number, extraOffset?: number) => void;
  onOpenQuote: () => void;
}

const STAGE_COUNT = PROCESS_STAGES.length;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Inline self-scrolling schematic card for mobile / tablet viewports (< lg) */
function MobileStagePreview({
  stage,
  idx,
}: {
  stage: ProcessStage;
  idx: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 90%', 'center 38%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.6 });
  const Schematic = STAGE_SCHEMATICS[idx];
  const totalLabel = String(STAGE_COUNT).padStart(2, '0');

  return (
    <div
      ref={ref}
      className="mt-4 overflow-hidden border border-[var(--plate-line)] bg-[var(--plate)] lg:hidden"
    >
      <div className="flex items-center justify-between border-b border-[var(--plate-line)] px-3.5 py-2 font-mono-tech text-[0.62rem] tracking-[0.16em] text-[var(--plate-muted)] uppercase">
        <span>
          <strong className="font-semibold text-[var(--accent)]">{stage.num}</strong> · {stage.badge}
        </span>
        <span>
          {stage.num} / {totalLabel}
        </span>
      </div>
      <div className="aspect-[600/390] w-full">
        <Schematic progress={smooth} showGrid />
      </div>
    </div>
  );
}

export function ProcessJourney({ onScrollTo, onOpenQuote }: ProcessJourneyProps) {
  const cinemaRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: cinemaRef,
    offset: ['start start', 'end end'],
  });

  // Silky cinema spring that plays the unbroken 3D world forward & backward smoothly
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 92,
    damping: 26,
    mass: 0.62,
    restDelta: 0.0004,
  });

  useMotionValueEvent(smoothProgress, 'change', (p) => {
    const clamped = Math.min(0.9999, Math.max(0, p));
    const idx = Math.min(STAGE_COUNT - 1, Math.max(0, Math.floor(clamped * STAGE_COUNT)));
    setActiveIdx((prev) => (prev === idx ? prev : idx));
    if (pctRef.current) {
      const txt = `${Math.round(clamped * 100)}%`;
      if (pctRef.current.textContent !== txt) pctRef.current.textContent = txt;
    }
  });

  const jumpToStage = (idx: number) => {
    setActiveIdx(idx);
    const el = cinemaRef.current;
    if (el && window.innerWidth >= 1024) {
      const rect = el.getBoundingClientRect();
      const startY = rect.top + window.scrollY;
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetP = (idx + 0.5) / STAGE_COUNT;
      onScrollTo(startY + totalScrollable * targetP);
    } else {
      onScrollTo(`process-step-${PROCESS_STAGES[idx].id}`, 24);
    }
  };

  const activeStage = PROCESS_STAGES[activeIdx] ?? PROCESS_STAGES[0];
  const totalLabel = String(STAGE_COUNT).padStart(2, '0');

  return (
    <section id="process" className="relative bg-[#0c090a] text-[#f5eeee]">
      {/* DESKTOP: Full-Bleed Sticky Continuous 3D Cinema Scroll Track */}
      <div ref={cinemaRef} className="relative hidden lg:block" style={{ height: '580vh' }}>
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Full-bleed WebGL 3D Stage */}
          <ProcessScene3D progress={smoothProgress} />

          {/* Subtle top & bottom gradient scrims for crisp UI contrast without hiding center 3D action */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0c090a]/90 via-[#0c090a]/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0c090a]/92 via-[#0c090a]/45 to-transparent"
          />

          {/* Top Floating HUD: Section Label + Clickable Chapter Timeline */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-20"
            style={{ paddingTop: 'calc(var(--nav-h, 78px) + 14px)' }}
          >
            <div className="wrap flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="font-mono-tech text-[0.7rem] font-medium tracking-[0.2em] text-[#ff4c57] uppercase">
                  / Process
                </span>
                <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
                <span className="font-mono-tech text-[0.7rem] tracking-[0.16em] text-white/80 uppercase tabular-nums">
                  {activeStage.num} / {totalLabel} · {activeStage.badge}
                </span>
              </div>

              <div
                className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/12 bg-black/45 p-1 backdrop-blur-xl"
                role="tablist"
                aria-label="Jump to stage in 3D process film"
              >
                {PROCESS_STAGES.map((st, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => jumpToStage(idx)}
                      className={`font-mono-tech relative cursor-pointer rounded-full px-3 py-1.5 text-[0.6rem] font-medium tracking-[0.12em] uppercase whitespace-nowrap transition-colors ${
                        active ? 'text-white' : 'text-white/55 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="process-cinema-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-[var(--accent)]"
                        />
                      )}
                      <span className="relative z-10">{st.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Floating Editorial Overlay */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-8">
            <div className="wrap flex items-end justify-between gap-8">
              {/* Bottom-left active stage info card */}
              <div className="pointer-events-auto max-w-[460px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.36, ease: EASE }}
                    className="border border-white/12 bg-[#0c090a]/62 p-6 backdrop-blur-xl"
                  >
                    <p className="font-mono-tech text-[0.65rem] font-medium tracking-[0.2em] text-[#ff5a62] uppercase">
                      Stage {activeStage.num} · {activeStage.badge}
                    </p>
                    <h2 className="font-display mt-2 text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[0.92] font-black uppercase">
                      {activeStage.title}
                    </h2>
                    <p className="mt-2.5 text-[0.94rem] leading-relaxed text-white/75">
                      {activeStage.description}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {activeStage.outputs.map((out) => (
                        <li
                          key={out}
                          className="font-mono-tech border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[0.6rem] tracking-[0.12em] text-white/85 uppercase"
                        >
                          {out}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom-right live scroll progress & CTA */}
              <div className="pointer-events-auto flex flex-col items-end gap-3 text-right">
                <button
                  type="button"
                  onClick={onOpenQuote}
                  data-cursor="QUOTE"
                  className="font-mono-tech btn-chamfer inline-flex cursor-pointer items-center gap-2 bg-[var(--accent)] px-5 py-3 text-[0.7rem] font-medium tracking-[0.14em] text-white uppercase shadow-[0_14px_34px_-12px_var(--glow)]"
                >
                  <span>Start a project</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <div className="w-64">
                  <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[0.6rem] tracking-[0.18em] text-white/55 uppercase">
                    <span>Scroll to play · Drag to orbit</span>
                    <span ref={pctRef} className="text-[#ff5a62] tabular-nums">
                      0%
                    </span>
                  </div>
                  <div className="h-[2px] w-full overflow-hidden bg-white/15">
                    <motion.div
                      style={{
                        scaleX: smoothProgress,
                        boxShadow: '0 0 12px var(--glow)',
                      }}
                      className="h-full w-full origin-left bg-[var(--accent)] will-change-transform"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Crisp Scroll Timeline + Inline Vector Schematics */}
      <div className="py-[clamp(68px,10vw,112px)] lg:hidden">
        <div className="wrap">
          <p className="font-mono-tech mb-5 flex items-center gap-3 text-[0.74rem] font-medium tracking-[0.2em] text-[#ff4c57] uppercase">
            <span>/ Process</span>
            <span className="h-px flex-1 bg-white/15" />
          </p>
          <h2 className="font-display text-[clamp(2.6rem,8vw,4rem)] leading-[0.92] font-extrabold uppercase">
            Order to support
          </h2>
          <p className="mt-3 max-w-[44ch] text-[0.96rem] text-white/70">
            Every step from initial brief through CAD survey, fabrication, QA, delivery, rigging,
            and ongoing care.
          </p>

          <ol className="m-0 mt-10 flex list-none flex-col gap-6 p-0">
            {PROCESS_STAGES.map((stage, idx) => (
              <li
                key={stage.id}
                id={`process-step-${stage.id}`}
                className="scroll-mt-28 border border-white/12 bg-white/[0.03] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-[0.66rem] font-medium tracking-[0.18em] text-[#ff5a62] uppercase">
                    Stage {stage.num} / {totalLabel}
                  </span>
                  <span className="font-mono-tech border border-white/15 px-2 py-0.5 text-[0.6rem] tracking-[0.14em] text-white/65 uppercase">
                    {stage.badge}
                  </span>
                </div>
                <h3 className="font-display mt-2.5 text-[2.1rem] leading-[0.94] font-extrabold uppercase">
                  {stage.title}
                </h3>
                <p className="mt-2.5 text-[0.94rem] leading-relaxed text-white/72">
                  {stage.description}
                </p>
                <ul className="mt-3.5 flex flex-wrap gap-1.5">
                  {stage.outputs.map((out) => (
                    <li
                      key={out}
                      className="font-mono-tech border border-white/15 px-2 py-1 text-[0.6rem] tracking-[0.1em] text-white/80 uppercase"
                    >
                      {out}
                    </li>
                  ))}
                </ul>
                <MobileStagePreview stage={stage} idx={idx} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
