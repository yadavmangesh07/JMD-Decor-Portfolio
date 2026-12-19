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
import { STAGE_SCHEMATICS } from './ProcessSchematics';

interface ProcessJourneyProps {
  onScrollTo: (target: string | number, extraOffset?: number) => void;
  onOpenQuote: () => void;
}

const STAGE_COUNT = PROCESS_STAGES.length;
const SCROLL_START_PCT = 0.38;
const SCROLL_END_PCT = 0.62;
const DWELL_RATIO = 0.68; // 68% stationary stage build/read, 32% smooth rail glide to next station
const EASE = [0.22, 1, 0.36, 1] as const;

/** Build piecewise progress stops so camera parks cleanly on each station, then glides continuously to the next */
function buildCameraCurve(count: number) {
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

/** Permanently mounted station panel along the unbroken horizontal blueprint track (zero unmount/blink) */
function TrackStation({
  idx,
  smoothProgress,
}: {
  idx: number;
  smoothProgress: MotionValue<number>;
}) {
  const span = 1 / STAGE_COUNT;
  const start = idx === 0 ? 0 : idx * span - span * 0.16;
  const end = idx * span + span * DWELL_RATIO;
  const localProgress = useTransform(smoothProgress, [start, end], [0, 1]);
  const Schematic = STAGE_SCHEMATICS[idx];
  const stage = PROCESS_STAGES[idx];

  return (
    <div
      className="relative h-full shrink-0"
      style={{ width: `${100 / STAGE_COUNT}%` }}
    >
      <Schematic progress={localProgress} showGrid={false} />

      {/* Subtle architectural divider tick between adjacent blueprint frames */}
      {idx < STAGE_COUNT - 1 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-0 bottom-4 w-px bg-[var(--plate-line)]"
        >
          <span className="font-mono-tech absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 bg-[var(--plate)] px-2 text-[0.55rem] tracking-[0.2em] text-white/30 uppercase whitespace-nowrap">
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
  const stagePctRef = useRef<HTMLSpanElement | null>(null);

  const { stops, xs } = useMemo(() => buildCameraCurve(STAGE_COUNT), []);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: [`start ${SCROLL_START_PCT * 100}%`, `end ${SCROLL_END_PCT * 100}%`],
  });

  // Weighted, unhurried hydraulic spring for silky cinema-grade scrolling
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 78,
    damping: 24,
    mass: 0.72,
    restDelta: 0.0005,
  });

  const cameraX = useTransform(smoothProgress, stops, xs);
  const railScale = useTransform(smoothProgress, [0, 1], [0.02, 1]);

  // Continuous background grid parallax creates real physical camera depth
  const gridParallaxX = useTransform(smoothProgress, [0, 1], ['0px', '-384px']);

  useMotionValueEvent(smoothProgress, 'change', (p) => {
    const clamped = Math.min(0.9999, Math.max(0, p));
    const span = 1 / STAGE_COUNT;
    const rawIdx = Math.floor(clamped / span);
    const nextIdx = Math.min(STAGE_COUNT - 1, Math.max(0, rawIdx));

    if (stagePctRef.current) {
      const local = (clamped - nextIdx * span) / (span * DWELL_RATIO);
      const pct = Math.min(100, Math.max(0, Math.round(local * 100)));
      const txt = `${pct}%`;
      if (stagePctRef.current.textContent !== txt) {
        stagePctRef.current.textContent = txt;
      }
    }

    setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const totalLabel = String(STAGE_COUNT).padStart(2, '0');

  const jumpToStage = (idx: number) => {
    setActiveIdx(idx);
    const timelineEl = timelineRef.current;
    if (timelineEl && window.innerWidth >= 1024) {
      const rect = timelineEl.getBoundingClientRect();
      const startY = rect.top + window.scrollY - window.innerHeight * SCROLL_START_PCT;
      const endY = rect.bottom + window.scrollY - window.innerHeight * SCROLL_END_PCT;
      const targetP = (idx + 0.56) / STAGE_COUNT;
      onScrollTo(startY + (endY - startY) * targetP);
    } else {
      onScrollTo(`process-step-${PROCESS_STAGES[idx].id}`, 24);
    }
  };

  return (
    <section
      id="process"
      className="bg-[var(--bg-2)] py-[clamp(76px,10vw,148px)]"
    >
      <div className="wrap">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ Process</span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </p>

        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.92] font-extrabold uppercase text-balance">
              Order to support
            </h2>
          </motion.div>
          <p className="max-w-[46ch] text-[0.98rem] text-[var(--fg-2)] lg:justify-self-end lg:text-right">
            One unbroken blueprint track from brief to ongoing upkeep — scroll slowly to watch the
            camera dwell on each build step and glide seamlessly into the next.
          </p>
        </div>

        {/* Split-screen scroll timeline + continuous 8-station horizontal camera console */}
        <div
          ref={timelineRef}
          className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-14"
        >
          {/* Left: Vertical scroll timeline with long calm reading runway */}
          <div className="relative pl-9 sm:pl-11 lg:py-10">
            <span
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-[13px] w-[2px] bg-[var(--line-strong)] sm:left-[15px]"
            />
            <motion.span
              aria-hidden="true"
              style={{
                scaleY: smoothProgress,
                boxShadow: '0 0 12px var(--glow)',
              }}
              className="absolute top-3 bottom-3 left-[13px] w-[2px] origin-top bg-[var(--accent)] will-change-transform sm:left-[15px]"
            />

            <ol className="m-0 flex list-none flex-col gap-6 p-0 lg:gap-20 lg:pb-20">
              {PROCESS_STAGES.map((stage, idx) => {
                const isActive = idx === activeIdx;
                const isDone = idx < activeIdx;

                return (
                  <li
                    key={stage.id}
                    id={`process-step-${stage.id}`}
                    className="relative flex scroll-mt-36 flex-col justify-center lg:min-h-[76vh]"
                  >
                    <button
                      type="button"
                      onClick={() => jumpToStage(idx)}
                      aria-label={`Jump to stage ${stage.num}: ${stage.title}`}
                      className={`absolute top-6 -left-9 grid h-7 w-7 cursor-pointer place-items-center rounded-full border-2 transition-all duration-500 sm:-left-11 sm:h-8 sm:w-8 lg:top-1/2 lg:-translate-y-1/2 ${
                        isActive
                          ? 'scale-110 border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_0_0_6px_rgba(217,20,30,0.2),0_0_16px_var(--glow)]'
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
                      className={`cursor-pointer border p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-7 ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--surface)] opacity-100 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.4)] lg:translate-x-1'
                          : isDone
                            ? 'border-[var(--line-strong)] bg-[var(--surface)]/80 opacity-85 hover:opacity-100'
                            : 'border-[var(--line)] bg-[var(--surface)]/65 opacity-60 hover:border-[var(--line-strong)] hover:opacity-95'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-mono-tech text-[0.68rem] font-medium tracking-[0.18em] uppercase transition-colors ${
                            isActive ? 'text-[var(--accent)]' : 'text-[var(--fg-3)]'
                          }`}
                        >
                          Stage {stage.num} / {totalLabel}
                        </span>
                        <span className="font-mono-tech border border-[var(--line)] bg-[var(--bg-2)] px-2 py-0.5 text-[0.62rem] tracking-[0.14em] text-[var(--fg-2)] uppercase">
                          {stage.badge}
                        </span>
                      </div>

                      <h3 className="font-display mt-3 text-[clamp(2rem,3.6vw,2.9rem)] leading-[0.94] font-extrabold uppercase">
                        {stage.title}
                      </h3>

                      <p className="mt-3 text-[0.97rem] leading-relaxed text-[var(--fg-2)]">
                        {stage.description}
                      </p>

                      <ul className="mt-4 flex flex-wrap gap-2">
                        {stage.outputs.map((out) => (
                          <li
                            key={out}
                            className={`font-mono-tech border px-2.5 py-1 text-[0.64rem] tracking-[0.1em] uppercase transition-colors duration-300 ${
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

          {/* Right: Sticky Continuous Blueprint Camera Track */}
          <aside
            aria-label="Continuous Order to Support blueprint animation"
            className="hidden lg:sticky lg:top-28 lg:block"
          >
            <div
              className="brk overflow-hidden border border-[var(--plate-line)] bg-[var(--plate)] text-[var(--plate-fg)] shadow-[0_32px_90px_-34px_rgba(0,0,0,0.65)]"
              style={{ '--bl': '24px' } as React.CSSProperties}
            >
              {/* Mechanical rolling odometer console header (zero unmount blink) */}
              <div className="flex items-center justify-between gap-4 border-b border-[var(--plate-line)] bg-black/25 px-5 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                    style={{ boxShadow: '0 0 10px var(--glow)' }}
                    aria-hidden="true"
                  />
                  <div className="h-5 overflow-hidden">
                    <motion.div
                      animate={{ y: -activeIdx * 20 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      {PROCESS_STAGES.map((st) => (
                        <div
                          key={st.id}
                          className="font-mono-tech flex h-5 items-center gap-2 text-[0.68rem] tracking-[0.16em] uppercase whitespace-nowrap"
                        >
                          <span className="font-semibold text-[var(--accent)]">
                            {st.num} / {totalLabel}
                          </span>
                          <span className="text-white/35">·</span>
                          <span className="text-white/92">{st.title}</span>
                        </div>
                      ))}
                    </motion.div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 font-mono-tech text-[0.62rem] tracking-[0.16em] text-[var(--plate-muted)] uppercase">
                  <div className="h-5 overflow-hidden">
                    <motion.div
                      animate={{ y: -activeIdx * 20 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      {PROCESS_STAGES.map((st) => (
                        <div
                          key={st.id}
                          className="flex h-5 items-center justify-end whitespace-nowrap"
                        >
                          {st.badge}
                        </div>
                      ))}
                    </motion.div>
                  </div>
                  <span ref={stagePctRef} className="w-8 text-right text-[#ff5a62] tabular-nums">
                    0%
                  </span>
                </div>
              </div>

              {/* Single unbroken 8-station horizontal Blueprint World */}
              <div className="relative aspect-[600/390] w-full overflow-hidden">
                {/* Parallax drafting grid */}
                <motion.div
                  aria-hidden="true"
                  style={{
                    backgroundPositionX: gridParallaxX,
                    backgroundImage:
                      'linear-gradient(rgba(245,238,238,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245,238,238,0.06) 1px, transparent 1px), linear-gradient(rgba(245,238,238,0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(245,238,238,0.11) 1px, transparent 1px)',
                    backgroundSize: '24px 24px, 24px 24px, 96px 96px, 96px 96px',
                  }}
                  className="pointer-events-none absolute inset-0"
                />

                {/* Unbroken horizontal camera strip (ALL 8 stations permanently mounted) */}
                <motion.div
                  style={{
                    width: `${STAGE_COUNT * 100}%`,
                    x: cameraX,
                  }}
                  className="relative flex h-full will-change-transform"
                >
                  {PROCESS_STAGES.map((stage, idx) => (
                    <TrackStation
                      key={stage.id}
                      idx={idx}
                      smoothProgress={smoothProgress}
                    />
                  ))}

                  {/* Continuous crimson pipeline conduit spanning all 8 stations */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-2 left-0 h-[2px] bg-white/10"
                  >
                    <motion.div
                      style={{
                        scaleX: railScale,
                        boxShadow: '0 0 12px var(--glow)',
                      }}
                      className="h-full w-full origin-left bg-[var(--accent)] will-change-transform"
                    />
                  </div>
                </motion.div>

                {/* Subtle viewport edge vignettes to frame the rolling blueprint camera */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[var(--plate)] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--plate)] to-transparent"
                />
              </div>

              {/* Console stepper controls + progress bar */}
              <div className="border-t border-[var(--plate-line)] bg-black/25 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="no-scrollbar flex min-w-0 flex-nowrap gap-0.5 overflow-x-auto"
                    role="tablist"
                    aria-label="Jump to process stage"
                  >
                    {PROCESS_STAGES.map((stage, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => jumpToStage(idx)}
                          className={`font-mono-tech relative shrink-0 cursor-pointer px-2 py-1.5 text-[0.6rem] tracking-[0.1em] uppercase whitespace-nowrap transition-colors ${
                            active ? 'text-white' : 'text-white/50 hover:text-white/90'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="process-console-pill"
                              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                              className="absolute inset-0 bg-[var(--accent)]"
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
                    className="font-mono-tech inline-flex shrink-0 cursor-pointer items-center gap-1 text-[0.62rem] font-medium tracking-[0.12em] text-[#ff5a62] uppercase whitespace-nowrap transition-colors hover:text-white"
                  >
                    <span>Start 01</span>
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
