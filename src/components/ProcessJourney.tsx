import { useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { PROCESS_STAGES, type ProcessStage } from '../data/process';
import { PROCESS_STORY_SCENES } from './ProcessStageScenes';

interface ProcessJourneyProps {
  onScrollTo: (target: string | number, extraOffset?: number) => void;
  onOpenQuote: () => void;
}

const STAGE_COUNT = PROCESS_STAGES.length;
const DWELL_RATIO = 0.78; // 78% calm unhurried viewing/animation per station, 22% smooth glide to next
const EASE = [0.22, 1, 0.36, 1] as const;

/** Build piecewise stops so camera rests smoothly on each station then glides without any blink/break */
function buildRailCurve(count: number) {
  const span = 1 / count;
  const stops: number[] = [];
  const xs: string[] = [];

  for (let i = 0; i < count; i++) {
    const start = i * span;
    const dwellEnd = i === count - 1 ? 1 : start + span * DWELL_RATIO;
    const pct = `-${(i * (100 / count)).toFixed(4)}%`;
    stops.push(start, dwellEnd);
    xs.push(pct, pct);
  }
  return { stops, xs };
}

/** Inline scroll-linked visual preview for mobile / tablet viewports (< lg) */
function MobileStagePreview({ stage, idx }: { stage: ProcessStage; idx: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 90%', 'center 42%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.45 });
  const Scene = PROCESS_STORY_SCENES[idx];
  const totalLabel = String(STAGE_COUNT).padStart(2, '0');

  return (
    <div
      ref={ref}
      className="mt-4 overflow-hidden border border-[var(--plate-line)] bg-[#141011] lg:hidden"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 font-mono-tech text-[0.6rem] tracking-[0.16em] text-white/60 uppercase">
        <span>
          <strong className="font-semibold text-[#ff5a62]">{stage.num}</strong> · {stage.badge}
        </span>
        <span>
          {stage.num} / {totalLabel}
        </span>
      </div>
      <div className="min-h-[260px] w-full">
        <Scene progress={smooth} />
      </div>
    </div>
  );
}

/** Permanently mounted station panel along the unbroken horizontal rail (zero unmount/blink!) */
function RailStation({
  idx,
  smoothProgress,
}: {
  idx: number;
  smoothProgress: MotionValue<number>;
}) {
  const span = 1 / STAGE_COUNT;
  const start = idx === 0 ? 0 : idx * span - span * 0.14;
  const end = idx * span + span * DWELL_RATIO;
  const localProgress = useTransform(smoothProgress, [start, end], [0, 1]);
  const Scene = PROCESS_STORY_SCENES[idx];
  const stage = PROCESS_STAGES[idx];

  return (
    <div
      className="relative h-full shrink-0"
      style={{ width: `${100 / STAGE_COUNT}%` }}
    >
      <Scene progress={localProgress} />

      {/* Subtle architectural divider tick connecting adjacent stages along the assembly line */}
      {idx < STAGE_COUNT - 1 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-5 right-0 bottom-5 w-px bg-white/10"
        >
          <span className="font-mono-tech absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 bg-[#141011] px-2 text-[0.52rem] tracking-[0.2em] text-white/60 uppercase whitespace-nowrap">
            {stage.num} → {PROCESS_STAGES[idx + 1].num}
          </span>
        </div>
      )}
    </div>
  );
}

export function ProcessJourney({ onScrollTo, onOpenQuote }: ProcessJourneyProps) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  const { stops, xs } = useMemo(() => buildRailCurve(STAGE_COUNT), []);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 42%', 'end 62%'],
  });

  // Calm, weighted spring so animations play unhurriedly and stay silky smooth
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.48,
    restDelta: 0.0004,
  });

  const railX = useTransform(smoothProgress, stops, xs);
  const gridParallaxX = useTransform(smoothProgress, [0, 1], ['0px', '-448px']);

  useMotionValueEvent(smoothProgress, 'change', (p) => {
    const clamped = Math.min(0.9999, Math.max(0, p));
    const idx = Math.min(STAGE_COUNT - 1, Math.max(0, Math.floor(clamped * STAGE_COUNT)));
    setActiveIdx((prev) => (prev === idx ? prev : idx));

    if (pctRef.current) {
      const span = 1 / STAGE_COUNT;
      const local = (clamped - idx * span) / (span * DWELL_RATIO);
      const pct = Math.min(100, Math.max(0, Math.round(local * 100)));
      const txt = `${pct}%`;
      if (pctRef.current.textContent !== txt) pctRef.current.textContent = txt;
    }
  });

  const jumpToStage = (idx: number) => {
    setActiveIdx(idx);
    onScrollTo(`process-step-${PROCESS_STAGES[idx].id}`, 28);
  };

  const totalLabel = String(STAGE_COUNT).padStart(2, '0');

  return (
    <section id="process" className="bg-[var(--bg-2)] py-[clamp(72px,9vw,136px)]">
      <div className="wrap">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ Process</span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </p>

        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.92] font-extrabold uppercase text-balance">
              Order to support
            </h2>
          </motion.div>
          <p className="max-w-[46ch] text-[0.98rem] text-[var(--fg-2)] lg:justify-self-end lg:text-right">
            One unbroken production track — scroll smoothly as the camera glides seamlessly from
            brief to survey, exploded build, CNC, QA, van dispatch, install, and care.
          </p>
        </div>

        {/* Split-Screen Story Timeline + Unbroken Horizontal Rail Console */}
        <div
          ref={timelineRef}
          className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-12"
        >
          {/* Left: Vertical Step Cards */}
          <div className="relative pl-9 sm:pl-11">
            <span
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-[13px] w-[2px] bg-[var(--line-strong)] sm:left-[15px]"
            />
            <motion.span
              aria-hidden="true"
              style={{ scaleY: smoothProgress }}
              className="absolute top-3 bottom-3 left-[13px] w-[2px] origin-top bg-[var(--accent)] will-change-transform sm:left-[15px]"
            />

            <ol className="m-0 flex list-none flex-col gap-5 p-0 lg:gap-20 lg:py-12">
              {PROCESS_STAGES.map((stage, idx) => {
                const isActive = idx === activeIdx;
                const isDone = idx < activeIdx;

                return (
                  <li
                    key={stage.id}
                    id={`process-step-${stage.id}`}
                    className="relative flex scroll-mt-32 flex-col justify-center lg:min-h-[92vh]"
                  >
                    <button
                      type="button"
                      onClick={() => jumpToStage(idx)}
                      aria-label={`Jump to stage ${stage.num}: ${stage.title}`}
                      className={`absolute top-6 -left-9 grid h-7 w-7 cursor-pointer place-items-center rounded-full border-2 transition-all duration-300 sm:-left-11 sm:h-8 sm:w-8 lg:top-1/2 lg:-translate-y-1/2 ${
                        isActive
                          ? 'scale-110 border-[var(--accent-solid)] bg-[var(--accent-solid)] text-white shadow-[0_0_0_5px_rgba(217,20,30,0.18)]'
                          : isDone
                            ? 'border-[var(--accent)] bg-[var(--bg-2)] text-[var(--accent)]'
                            : 'border-[var(--line-strong)] bg-[var(--surface)] text-[var(--fg-3)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <span className="font-mono-tech text-[0.62rem] font-semibold">
                          {stage.num}
                        </span>
                      )}
                    </button>

                    <div
                      onClick={() => jumpToStage(idx)}
                      className={`cursor-pointer border p-5 transition-all duration-300 sm:p-6 ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--surface)] opacity-100 shadow-lg lg:translate-x-1'
                          : isDone
                            ? 'border-[var(--line-strong)] bg-[var(--surface)]/85 opacity-85 hover:opacity-100'
                            : 'border-[var(--line)] bg-[var(--surface)]/65 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-mono-tech text-[0.66rem] font-medium tracking-[0.18em] uppercase ${
                            isActive ? 'text-[var(--accent)]' : 'text-[var(--fg-3)]'
                          }`}
                        >
                          Stage {stage.num} / {totalLabel}
                        </span>
                        <span className="font-mono-tech border border-[var(--line)] bg-[var(--bg-2)] px-2 py-0.5 text-[0.6rem] tracking-[0.14em] text-[var(--fg-2)] uppercase">
                          {stage.badge}
                        </span>
                      </div>

                      <h3 className="font-display mt-2.5 text-[clamp(1.9rem,3.2vw,2.6rem)] leading-[0.94] font-extrabold uppercase">
                        {stage.title}
                      </h3>

                      <p className="mt-2.5 text-[0.94rem] leading-relaxed text-[var(--fg-2)]">
                        {stage.description}
                      </p>

                      <ul className="mt-3.5 flex flex-wrap gap-1.5">
                        {stage.outputs.map((out) => (
                          <li
                            key={out}
                            className={`font-mono-tech border px-2 py-1 text-[0.6rem] tracking-[0.1em] uppercase ${
                              isActive
                                ? 'border-[var(--accent)]/40 bg-[var(--accent)]/[0.06] text-[var(--fg)]'
                                : 'border-[var(--line)] bg-transparent text-[var(--fg-2)]'
                            }`}
                          >
                            {out}
                          </li>
                        ))}
                      </ul>

                      <MobileStagePreview stage={stage} idx={idx} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right: Sticky Unbroken 8-Station Horizontal Filmstrip Console */}
          <aside
            aria-label="Continuous 8-stage production demonstration"
            className="hidden lg:sticky lg:top-28 lg:block"
          >
            <div
              className="brk overflow-hidden border border-[var(--plate-line)] bg-[#141011] text-[#f5eeee] shadow-2xl"
              style={{ '--bl': '22px' } as React.CSSProperties}
            >
              {/* Mechanical rolling odometer console header (zero unmount blink) */}
              <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-black/35 px-5 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                  <div className="h-5 overflow-hidden">
                    <motion.div
                      animate={{ y: -activeIdx * 20 }}
                      transition={{ duration: 0.42, ease: EASE }}
                    >
                      {PROCESS_STAGES.map((st) => (
                        <div
                          key={st.id}
                          className="font-mono-tech flex h-5 items-center gap-2 text-[0.68rem] tracking-[0.16em] uppercase whitespace-nowrap"
                        >
                          <span className="font-semibold text-[#ff6b73]">
                            {st.num} / {totalLabel}
                          </span>
                          <span className="text-white/60">·</span>
                          <span className="text-white">{st.title}</span>
                        </div>
                      ))}
                    </motion.div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 font-mono-tech text-[0.6rem] tracking-[0.14em] text-white/75 uppercase">
                  <div className="h-5 overflow-hidden">
                    <motion.div
                      animate={{ y: -activeIdx * 20 }}
                      transition={{ duration: 0.42, ease: EASE }}
                    >
                      {PROCESS_STAGES.map((st) => (
                        <div key={st.id} className="flex h-5 items-center justify-end whitespace-nowrap">
                          {st.badge}
                        </div>
                      ))}
                    </motion.div>
                  </div>
                  <span ref={pctRef} className="w-8 text-right text-[#ff6b73] tabular-nums">
                    0%
                  </span>
                </div>
              </div>

              {/* Unbroken horizontal camera strip (ALL 8 stations permanently mounted — ZERO blink!) */}
              <div className="relative aspect-[600/395] w-full overflow-hidden">
                {/* Continuous parallax blueprint grid backdrop */}
                <motion.div
                  aria-hidden="true"
                  style={{
                    backgroundPositionX: gridParallaxX,
                    backgroundImage:
                      'linear-gradient(rgba(255,255,255,0.038) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.038) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
                    backgroundSize: '28px 28px, 28px 28px, 112px 112px, 112px 112px',
                  }}
                  className="pointer-events-none absolute inset-0"
                />

                {/* Smooth gliding horizontal assembly track */}
                <motion.div
                  style={{
                    width: `${STAGE_COUNT * 100}%`,
                    x: railX,
                  }}
                  className="relative flex h-full will-change-transform"
                >
                  {PROCESS_STAGES.map((stage, idx) => (
                    <RailStation key={stage.id} idx={idx} smoothProgress={smoothProgress} />
                  ))}

                  {/* Continuous crimson pipeline conduit spanning all 8 stations */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-2 left-0 h-[2px] bg-white/10"
                  >
                    <motion.div
                      style={{ scaleX: smoothProgress }}
                      className="h-full w-full origin-left bg-[var(--accent)] will-change-transform"
                    />
                  </div>
                </motion.div>

                {/* Subtle edge vignettes framing the rolling viewport */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#141011] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#141011] to-transparent"
                />
              </div>

              {/* Bottom Stage Stepper Controls */}
              <div className="border-t border-white/10 bg-black/35 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-nowrap gap-0.5 overflow-x-auto" role="tablist" aria-label="Jump to process stage">
                    {PROCESS_STAGES.map((stage, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => jumpToStage(idx)}
                          className={`font-mono-tech relative shrink-0 cursor-pointer px-2.5 py-1.5 text-[0.6rem] tracking-[0.1em] uppercase transition-colors ${
                            active ? 'text-white' : 'text-white/65 hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="process-stage-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                              className="absolute inset-0 bg-[var(--accent-solid)]"
                            />
                          )}
                          <span className="relative z-10">{stage.shortTitle}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={onOpenQuote}
                    className="font-mono-tech inline-flex shrink-0 cursor-pointer items-center gap-1 text-[0.62rem] font-medium tracking-[0.12em] text-[#ff6b73] uppercase hover:text-white"
                  >
                    <span>Quote</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 h-[2px] w-full overflow-hidden bg-white/10">
                  <motion.div
                    style={{ scaleX: smoothProgress }}
                    className="h-full w-full origin-left bg-[var(--accent)] will-change-transform"
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
