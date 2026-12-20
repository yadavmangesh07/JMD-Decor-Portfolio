import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ShowcaseItem } from '../data/site';

interface FeaturedDeckProps {
  items: ShowcaseItem[];
  onSelectItem: (item: ShowcaseItem) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_INTERVAL_MS = 5200;

const CATEGORY_LABEL: Record<ShowcaseItem['category'], string> = {
  'after-dark': 'After dark',
  facades: 'Facades & large format',
  retail: 'Retail & malls',
};

/**
 * Modern editorial split spotlight replacing the old-school rotating 3D ring.
 * Pairs a widescreen curtain-wipe stage with an interactive numbered case-study index
 * (and a swipeable horizontal filmstrip on mobile). Zero extra WebGL context overhead.
 */
export function FeaturedDeck({ items, onSelectItem }: FeaturedDeckProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const count = items.length;

  const goTo = useCallback(
    (nextIdx: number) => {
      if (count === 0) return;
      const wrapped = ((nextIdx % count) + count) % count;
      setDirection(wrapped >= activeIdx ? 1 : -1);
      setActiveIdx(wrapped);
    },
    [activeIdx, count],
  );

  const step = useCallback(
    (delta: number) => {
      if (count === 0) return;
      setDirection(delta >= 0 ? 1 : -1);
      setActiveIdx((prev) => ((prev + delta) % count + count) % count);
    },
    [count],
  );

  // Only auto-advance while visible on screen and user isn't hovering/reduced-motion
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || paused || count <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % count);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [inView, paused, count]);

  if (count === 0) return null;

  const activeItem = items[activeIdx] ?? items[0];

  return (
    <div
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          step(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          step(-1);
        }
      }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured installations showcase"
      className="mt-10 overflow-hidden border border-[var(--line-strong)] bg-[var(--plate)] text-[var(--plate-fg)] shadow-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      {/* Top minimal telemetry header + live auto-progress hairline */}
      <div className="relative flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 font-mono-tech text-[0.62rem] tracking-[0.18em] text-white/75 uppercase">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          Featured Spotlight
        </span>

        <div className="flex items-center gap-4">
          <span className="hidden text-white/60 sm:inline">Hover index or use arrows</span>
          <span className="tabular-nums text-white">
            {String(activeIdx + 1).padStart(2, '0')}{' '}
            <span className="text-white/60">/ {String(count).padStart(2, '0')}</span>
          </span>
        </div>

        {/* Auto-advance progress bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-[-1px] left-0 h-[2px] bg-white/10"
        >
          <motion.div
            key={`${activeIdx}-${paused ? 'p' : 'r'}-${inView ? 'v' : 'h'}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: inView && !paused ? 1 : 0 }}
            transition={{
              duration: inView && !paused ? AUTO_INTERVAL_MS / 1000 : 0.2,
              ease: 'linear',
            }}
            className="h-full w-full origin-left bg-[var(--accent)] will-change-transform"
          />
        </div>
      </div>

      {/* Main Split Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)]">
        {/* Left: Widescreen Spotlight Viewport */}
        <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#0c090a] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[500px]">
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={activeItem.id}
              initial={{
                opacity: 0,
                clipPath:
                  direction >= 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
                scale: 1.06,
              }}
              animate={{
                opacity: 1,
                clipPath: 'inset(0 0% 0 0%)',
                scale: 1,
              }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.62, ease: EASE }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.12}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55 || info.velocity.x < -380) step(1);
                else if (info.offset.x > 55 || info.velocity.x > 380) step(-1);
              }}
              onClick={() => onSelectItem(activeItem)}
              data-cursor="ZOOM"
              className="absolute inset-0 cursor-zoom-in"
            >
              <img
                src={activeItem.src}
                alt={`${activeItem.name} — ${activeItem.tag}`}
                width={activeItem.width}
                height={activeItem.height}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover select-none"
              />
            </motion.div>
          </AnimatePresence>

          {/* Subtle gradient scrim for crisp bottom typography */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0c090a]/92 via-[#0c090a]/42 to-transparent"
          />

          {/* Bottom floating caption bar */}
          <div className="absolute right-0 bottom-0 left-0 z-10 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[0.6rem] tracking-[0.16em] uppercase">
                <span className="border border-white/25 bg-black/45 px-2 py-0.5 text-white/90 backdrop-blur-sm">
                  {CATEGORY_LABEL[activeItem.category]}
                </span>
                <span className="text-[#ff6b73]">{activeItem.tag}</span>
              </div>

              <div className="mt-2 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.h3
                    key={activeItem.id}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-60%', opacity: 0 }}
                    transition={{ duration: 0.34, ease: EASE }}
                    className="font-display text-[clamp(2rem,4.4vw,3.6rem)] leading-[0.92] font-black text-white uppercase"
                  >
                    {activeItem.name}
                  </motion.h3>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous featured project"
                className="grid h-10 w-10 cursor-pointer place-items-center border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-solid)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next featured project"
                className="grid h-10 w-10 cursor-pointer place-items-center border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-solid)]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectItem(activeItem);
                }}
                data-cursor="ZOOM"
                aria-label={`Inspect ${activeItem.name} full size`}
                className="font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[var(--accent-solid)] px-4 text-[0.62rem] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[var(--accent-deep)]"
              >
                <span className="hidden sm:inline">Inspect</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Desktop Interactive Numbered Case-Study Index */}
        <div
          role="tablist"
          aria-label="Select featured installation"
          className="hidden border-l border-white/10 lg:flex lg:flex-col"
        >
          {items.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onMouseEnter={() => goTo(idx)}
                onFocus={() => goTo(idx)}
                onClick={() => {
                  if (active) onSelectItem(item);
                  else goTo(idx);
                }}
                data-cursor={active ? 'ZOOM' : 'VIEW'}
                className={`group relative flex flex-1 cursor-pointer items-center justify-between gap-3 border-b border-white/8 px-5 py-3 text-left transition-colors last:border-b-0 ${
                  active ? 'bg-white/[0.06] text-white' : 'bg-transparent text-white/70 hover:bg-white/[0.03] hover:text-white'
                }`}
              >
                {/* Crisp animated crimson active bar */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-[3px] bg-[var(--accent)] transition-transform duration-300 ${
                    active ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-50'
                  }`}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={`font-mono-tech text-[0.6rem] tabular-nums transition-colors ${
                        active ? 'text-[#ff6b73]' : 'text-white/60'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display truncate text-[1.35rem] leading-none font-bold uppercase">
                      {item.name}
                    </span>
                  </div>
                  <p
                    className={`mt-1 truncate pl-[1.65rem] font-mono-tech text-[0.55rem] tracking-[0.12em] uppercase transition-colors ${
                      active ? 'text-white/80' : 'text-white/60'
                    }`}
                  >
                    {item.tag}
                  </p>
                </div>

                {/* Tiny sleek thumbnail preview inside the active/hovered row */}
                <div
                  className={`h-10 w-14 shrink-0 overflow-hidden border transition-all duration-300 ${
                    active
                      ? 'border-[var(--accent)] opacity-100'
                      : 'border-white/10 opacity-45 group-hover:opacity-90'
                  }`}
                >
                  <img
                    src={item.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile / Tablet (< lg): Clean horizontal filmstrip selector */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-white/10 bg-black/30 p-3 lg:hidden">
        {items.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(idx)}
              className={`group flex w-28 shrink-0 cursor-pointer flex-col overflow-hidden border text-left transition-colors ${
                active ? 'border-[var(--accent)] bg-white/[0.06]' : 'border-white/12 opacity-65 hover:opacity-100'
              }`}
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-black">
                <img
                  src={item.src}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="truncate px-2 py-1.5 font-mono-tech text-[0.55rem] tracking-[0.1em] text-white uppercase">
                {String(idx + 1).padStart(2, '0')} · {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
