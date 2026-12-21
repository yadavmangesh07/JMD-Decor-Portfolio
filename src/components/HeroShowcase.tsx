import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SHOWCASE_ITEMS, SITE, type ShowcaseItem } from '../data/site';
import { JmdLogo } from './JmdLogo';
import { TiltCard } from './TiltCard';

interface HeroShowcaseProps {
  onSelectItem: (item: ShowcaseItem, visibleItems: ShowcaseItem[]) => void;
}

const HERO_PICKS = ['nykaa-luxe', 'lush', 'mrdiy', 'next-storefront'] as const;
const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_MS = 4800;

/**
 * Modern editorial hero stage showcasing real JMD Décor architectural installations
 * inside a layered, softly tilted gallery frame with clean switcher controls and
 * the authentic JMD SVG mark (replacing the old-school boxed 3D plate).
 */
export function HeroShowcase({ onSelectItem }: HeroShowcaseProps) {
  const items = useMemo(() => {
    const picked = HERO_PICKS.map((id) => SHOWCASE_ITEMS.find((x) => x.id === id)).filter(
      (x): x is ShowcaseItem => Boolean(x),
    );
    return picked.length > 0 ? picked : SHOWCASE_ITEMS.slice(0, 4);
  }, []);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const count = items.length;
  const active = items[activeIdx] ?? items[0];
  const nextItem = items[(activeIdx + 1) % count] ?? items[0];

  const goTo = useCallback(
    (idx: number) => {
      setActiveIdx(((idx % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || paused || count <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [inView, paused, count]);

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative mx-auto w-full max-w-[600px] lg:mx-0 lg:max-w-none"
    >
      <div className="relative pt-3 pr-3 sm:pt-4 sm:pr-4">
        {/* Layered offset background card peeking cleanly behind for editorial depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-6 left-6 hidden overflow-hidden border border-[var(--line-strong)] bg-[var(--plate)] opacity-55 transition-transform duration-500 sm:block"
        >
          <img
            src={nextItem.src}
            alt=""
            width={nextItem.width}
            height={nextItem.height}
            loading="lazy"
            decoding="async"
            className="h-full w-full scale-105 object-cover opacity-45 blur-[1px]"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0c090a]/75 via-[#0c090a]/25 to-transparent" />
        </div>

        {/* Main Interactive Gallery Frame */}
        <TiltCard maxTilt={3.5} className="relative z-10">
          <div className="relative aspect-[5/4] w-full overflow-hidden border border-[var(--line-strong)] bg-[var(--plate)] shadow-[0_28px_70px_-34px_rgba(0,0,0,0.65)] sm:aspect-[16/13]">
            <AnimatePresence initial={false} mode="sync">
              <motion.button
                key={active.id}
                type="button"
                onClick={() => onSelectItem(active, SHOWCASE_ITEMS)}
                aria-label={`Inspect ${active.name} — ${active.tag} full size`}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.72, ease: EASE }}
                className="group absolute inset-0 block h-full w-full cursor-zoom-in border-0 bg-transparent p-0 text-left"
              >
                <img
                  src={active.src}
                  alt={`${active.name} — ${active.tag}`}
                  width={active.width}
                  height={active.height}
                  loading={activeIdx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={activeIdx === 0 ? 'high' : undefined}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                />
              </motion.button>
            </AnimatePresence>

            {/* Clean scrim so caption stays effortless to read */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0c090a]/90 via-[#0c090a]/40 to-transparent"
            />

            {/* Real crisp JMD brand badge anchored softly top-left */}
            <div className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center gap-2.5 border border-white/15 bg-[#0c090a]/72 px-3 py-1.5 backdrop-blur-md">
              <JmdLogo className="h-4.5 w-auto" onDark decorative />
              <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
              <span className="font-mono-tech text-[0.58rem] tracking-[0.16em] text-white/85 uppercase">
                {SITE.years}+ Yrs Craft
              </span>
            </div>

            {/* Bottom minimal project caption + Inspect button */}
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 flex items-end justify-between gap-4 p-4 sm:p-6">
              <div className="min-w-0">
                <p className="font-mono-tech text-[0.6rem] tracking-[0.16em] text-[#ff6b73] uppercase">
                  {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} · {active.tag}
                </p>
                <div className="mt-1 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={active.id}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      transition={{ duration: 0.28, ease: EASE }}
                      className="font-display truncate text-[clamp(1.7rem,3vw,2.5rem)] leading-none font-black text-white uppercase"
                    >
                      {active.name}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectItem(active, SHOWCASE_ITEMS)}
                aria-label={`View ${active.name} full size`}
                className="pointer-events-auto font-mono-tech inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-white/25 bg-[#0c090a]/70 px-3.5 py-2 text-[0.62rem] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-solid)]"
              >
                <span className="hidden sm:inline">View</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </TiltCard>
      </div>

      {/* Minimal Under-Frame Chapter Switcher (zero clutter over the photo) */}
      <div
        role="tablist"
        aria-label="Featured signage installations"
        className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => goTo(idx)}
              className={`group relative cursor-pointer overflow-hidden border px-3 py-2 text-left transition-colors ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--surface)] text-[var(--fg)]'
                  : 'border-[var(--line)] bg-transparent text-[var(--fg-2)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]'
              }`}
            >
              <span className="block font-mono-tech text-[0.58rem] tracking-[0.14em] text-[var(--fg-3)] uppercase">
                0{idx + 1}
              </span>
              <span className="mt-0.5 block truncate font-display text-[1rem] leading-tight font-bold uppercase">
                {item.name}
              </span>

              {/* Auto-advance progress hairline */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--line)]"
              >
                {isActive && (
                  <motion.span
                    key={`${activeIdx}-${paused ? 'p' : 'r'}-${inView ? 'v' : 'h'}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: inView && !paused ? 1 : 0 }}
                    transition={{
                      duration: inView && !paused ? AUTO_MS / 1000 : 0.2,
                      ease: 'linear',
                    }}
                    className="block h-full w-full origin-left bg-[var(--accent)]"
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
