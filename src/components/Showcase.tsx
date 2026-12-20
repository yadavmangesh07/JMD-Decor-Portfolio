import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import {
  SHOWCASE_FILTERS,
  SHOWCASE_ITEMS,
  type ShowcaseCategory,
  type ShowcaseItem,
} from '../data/site';
import { TiltCard } from './TiltCard';
import { FeaturedDeck } from './FeaturedDeck';

interface ShowcaseProps {
  onSelectItem: (item: ShowcaseItem, visibleItems: ShowcaseItem[]) => void;
  onScrollTo: (target: string, extraOffset?: number) => void;
}

const CHAPTERS: {
  id: Exclude<ShowcaseCategory, 'all'>;
  num: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'after-dark',
    num: '01',
    title: 'After dark',
    subtitle: 'Halo-lit letters, backlit scripts, and custom neon built to own the night.',
  },
  {
    id: 'facades',
    num: '02',
    title: 'Facades & large format',
    subtitle: 'ACP cladding, rooftop structures, wall letters, and architectural hoardings.',
  },
  {
    id: 'retail',
    num: '03',
    title: 'Retail & malls',
    subtitle: 'High-impact mall fascias, dimensional letters, lightboxes, and launch hoardings.',
  },
];

const CHAPTER_LABEL: Record<ShowcaseCategory, string> = {
  all: 'All 3 chapters',
  'after-dark': '01 / 03 · After dark',
  facades: '02 / 03 · Facades',
  retail: '03 / 03 · Retail',
};

function useColumnCount() {
  const [cols, setCols] = useState(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  });

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 640) setCols(1);
      else if (window.innerWidth < 1024) setCols(2);
      else setCols(3);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return cols;
}

function packMasonry(items: ShowcaseItem[], colCount: number): ShowcaseItem[][] {
  const buckets: { h: number; items: { item: ShowcaseItem; originalIdx: number }[] }[] =
    Array.from({ length: colCount }, () => ({ h: 0, items: [] }));

  const indexed = items.map((item, originalIdx) => ({ item, originalIdx }));
  const sorted = [...indexed].sort((a, b) => {
    const ra = a.item.height / a.item.width;
    const rb = b.item.height / b.item.width;
    return rb - ra;
  });

  for (const entry of sorted) {
    let best = 0;
    for (let i = 1; i < buckets.length; i++) {
      if (buckets[i].h < buckets[best].h) best = i;
    }
    const relH = Math.min(1.5, Math.max(0.45, entry.item.height / entry.item.width));
    buckets[best].items.push(entry);
    buckets[best].h += relH + 0.18;
  }

  return buckets.map((b) =>
    b.items.sort((a, c) => a.originalIdx - c.originalIdx).map((e) => e.item),
  );
}

export function Showcase({ onSelectItem, onScrollTo }: ShowcaseProps) {
  const [activeTab, setActiveTab] = useState<ShowcaseCategory>('all');
  const colCount = useColumnCount();
  const sectionRef = useRef<HTMLElement | null>(null);
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const tabBtnRefs = useRef<Partial<Record<ShowcaseCategory, HTMLButtonElement | null>>>({});
  const chapterRefs = useRef<Partial<Record<Exclude<ShowcaseCategory, 'all'>, HTMLDivElement | null>>>({});
  const lockSpyUntilRef = useRef<number>(0);

  // Smooth GPU scroll progress bar across the showcase chapters
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 25%', 'end 80%'],
  });
  const barScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const counts = useMemo(() => {
    const map: Record<ShowcaseCategory, number> = {
      all: SHOWCASE_ITEMS.length,
      'after-dark': 0,
      facades: 0,
      retail: 0,
    };
    for (const item of SHOWCASE_ITEMS) {
      map[item.category] += 1;
    }
    return map;
  }, []);

  const chaptersData = useMemo(
    () =>
      CHAPTERS.map((ch) => {
        const items = SHOWCASE_ITEMS.filter((item) => item.category === ch.id);
        return { ...ch, items, columns: packMasonry(items, colCount) };
      }),
    [colCount],
  );

  // Automatically switch active tab pill as the user scrolls through each chapter
  useEffect(() => {
    let rafId = 0;

    const updateActiveFromScroll = () => {
      rafId = 0;
      if (performance.now() < lockSpyUntilRef.current) return;

      const navH = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '80',
      );
      const barH = tabBarRef.current ? tabBarRef.current.getBoundingClientRect().height : 56;
      const triggerY = navH + barH + Math.min(180, window.innerHeight * 0.24);

      let next: ShowcaseCategory = 'all';
      for (const ch of CHAPTERS) {
        const el = chapterRefs.current[ch.id];
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          next = ch.id;
        }
      }
      setActiveTab((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActiveFromScroll);
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Keep active tab pill scrolled into view on narrow mobile horizontal strip
  useEffect(() => {
    const btn = tabBtnRefs.current[activeTab];
    if (!btn) return;
    const scroller = btn.closest('[role="tablist"]');
    if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
    const btnLeft = btn.offsetLeft;
    const targetLeft = btnLeft - (scroller.clientWidth - btn.clientWidth) / 2;
    scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [activeTab]);

  const handleTabClick = (id: ShowcaseCategory) => {
    setActiveTab(id);
    // Briefly pause scroll spy so smooth scroll doesn't flicker intermediate pills
    lockSpyUntilRef.current = performance.now() + 980;
    const barH = tabBarRef.current ? tabBarRef.current.getBoundingClientRect().height : 58;

    if (id === 'all') {
      onScrollTo('showcase', 8);
    } else {
      onScrollTo(`showcase-${id}`, barH + 24);
    }
  };

  const featuredItems = useMemo(() => {
    const picks = ['lush', 'nykaa-luxe', 'mrdiy', 'reliance', 'next-storefront', 'palmonas-fascia', 'godrej', 'mango'];
    const found = picks
      .map((id) => SHOWCASE_ITEMS.find((item) => item.id === id))
      .filter((x): x is ShowcaseItem => Boolean(x));
    return found.length >= 4 ? found : SHOWCASE_ITEMS.slice(0, 8);
  }, []);

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="pt-[clamp(76px,10vw,148px)] pb-[clamp(76px,10vw,148px)]"
    >
      {/* Section Header */}
      <div className="wrap">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ Showcase</span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </p>

        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.92] font-extrabold uppercase text-balance">
              Signs we have made
            </h2>
          </motion.div>
          <p className="max-w-[46ch] text-[0.98rem] text-[var(--fg-2)] lg:justify-self-end lg:text-right">
            Hover the featured index or swipe the spotlight, then browse all three chapters below.
            Tap any photo to inspect full size.
          </p>
        </div>

        {/* Modern Editorial Featured Spotlight Deck */}
        <FeaturedDeck
          items={featuredItems}
          onSelectItem={(item) => onSelectItem(item, SHOWCASE_ITEMS)}
        />
      </div>

      {/* Sticky Auto-Switching Tab Bar */}
      <div
        ref={tabBarRef}
        className="sticky z-40 mt-8 border-y border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-md transition-colors"
        style={{ top: 'var(--nav-h, 80px)' }}
      >
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <div
            role="tablist"
            aria-label="Showcase categories — updates automatically while scrolling"
            className="no-scrollbar flex min-w-0 flex-nowrap items-center gap-1 overflow-x-auto"
          >
            {SHOWCASE_FILTERS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabBtnRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabClick(tab.id)}
                  className={`font-mono-tech relative shrink-0 cursor-pointer rounded-full px-3.5 py-2 text-[0.71rem] font-medium tracking-[0.12em] uppercase whitespace-nowrap transition-colors sm:px-4 ${
                    active ? 'text-white' : 'text-[var(--fg-2)] hover:text-[var(--fg)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="showcase-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[var(--accent-solid)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    <span
                      className={`text-[0.64rem] tabular-nums ${
                        active ? 'text-white/85' : 'text-[var(--fg-3)]'
                      }`}
                    >
                      {counts[tab.id]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <span className="font-mono-tech hidden shrink-0 items-center gap-2 text-[0.68rem] tracking-[0.15em] text-[var(--fg-2)] uppercase whitespace-nowrap tabular-nums md:inline-flex">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full transition-colors ${
                activeTab === 'all' ? 'bg-[var(--fg-3)]' : 'bg-[var(--accent)]'
              }`}
              style={
                activeTab === 'all' ? undefined : { boxShadow: '0 0 8px var(--glow)' }
              }
            />
            {CHAPTER_LABEL[activeTab]}
          </span>
        </div>

        {/* Smooth GPU scroll progress hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: barScaleX }}
          className="h-[2px] w-full origin-left bg-[var(--accent)] will-change-transform"
        />
      </div>

      {/* Continuous Scroll Chapters */}
      <div className="wrap mt-10 flex flex-col gap-[clamp(56px,8vw,108px)]">
        {chaptersData.map((chapter) => {
          const isCurrent = activeTab === chapter.id;
          return (
            <div
              key={chapter.id}
              id={`showcase-${chapter.id}`}
              ref={(el) => {
                chapterRefs.current[chapter.id] = el;
              }}
              className="scroll-mt-[164px]"
            >
              {/* Chapter Header */}
              <div className="mb-7 flex flex-col gap-2 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-3">
                    <span
                      className={`font-mono-tech text-[0.74rem] font-medium tracking-[0.16em] transition-colors duration-300 ${
                        isCurrent ? 'text-[var(--accent)]' : 'text-[var(--fg-3)]'
                      }`}
                    >
                      {chapter.num}
                    </span>
                    <h3 className="font-display text-[clamp(2rem,4vw,3.1rem)] leading-none font-extrabold uppercase">
                      {chapter.title}
                    </h3>
                  </div>
                  <p className="mt-2 max-w-[54ch] text-[0.92rem] text-[var(--fg-2)]">
                    {chapter.subtitle}
                  </p>
                </div>
                <span className="font-mono-tech shrink-0 text-[0.68rem] tracking-[0.16em] text-[var(--fg-2)] uppercase tabular-nums">
                  {chapter.items.length} photos
                </span>
              </div>

              {/* Balanced Masonry Grid */}
              <div
                className="grid gap-5 md:gap-6"
                style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
              >
                {chapter.columns.map((col, colIdx) => (
                  <div key={colIdx} className="flex min-w-0 flex-col gap-6 md:gap-7">
                    {col.map((item) => {
                      const isCompact = item.width <= 320;
                      return (
                        <figure
                          key={item.id}
                          className="brk group m-0"
                          style={{ '--bl': '15px' } as React.CSSProperties}
                        >
                          <TiltCard maxTilt={5.5}>
                            <button
                              type="button"
                              data-cursor="ZOOM"
                              onClick={() => onSelectItem(item, SHOWCASE_ITEMS)}
                              aria-label={`View larger: ${item.name}, ${item.tag}`}
                              className="relative block w-full cursor-zoom-in overflow-hidden bg-[var(--bg-2)] text-left focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                            >
                              <div
                                className={`relative w-full overflow-hidden ${
                                  isCompact ? 'grid place-items-center bg-[var(--plate)] p-3' : ''
                                }`}
                                style={{
                                  aspectRatio: `${item.width} / ${item.height}`,
                                }}
                              >
                                <img
                                  src={item.src}
                                  alt={`${item.name} — ${item.tag}`}
                                  width={item.width}
                                  height={item.height}
                                  loading="lazy"
                                  decoding="async"
                                  className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] ${
                                    isCompact ? 'object-contain' : 'object-cover'
                                  }`}
                                />
                              </div>

                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-black/15 to-transparent p-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                              >
                                <span className="font-mono-tech text-[0.65rem] tracking-[0.14em] text-white/90 uppercase">
                                  {chapter.title}
                                </span>
                                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm">
                                  <Maximize2 className="h-3.5 w-3.5" />
                                </span>
                              </div>
                            </button>
                          </TiltCard>

                          <figcaption className="font-mono-tech flex items-baseline justify-between gap-3 pt-2.5 text-[0.7rem] tracking-[0.09em] uppercase">
                            <span className="font-medium text-[var(--fg)]">{item.name}</span>
                            <em className="shrink-0 text-right text-[0.66rem] text-[var(--fg-2)] not-italic">
                              {item.tag}
                            </em>
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
