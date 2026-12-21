import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Box, Mail, MapPin, Phone } from 'lucide-react';
import { SHOWCASE_ITEMS, SITE } from '../data/site';
import { LaserPlate } from './LaserPlate';

const HeroSignageStage = lazy(() =>
  import('./three/HeroSignageStage').then((m) => ({ default: m.HeroSignageStage })),
);

interface HeroProps {
  theme: 'light' | 'dark';
  onNavigate: (id: string) => void;
  onOpenQuote: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ theme, onNavigate, onOpenQuote }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const scrollPRef = useRef(0);
  const [enable3D, setEnable3D] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    scrollPRef.current = v;
  });
  const getScrollProgress = useCallback(() => scrollPRef.current, []);
  const plateY = useTransform(scrollYProgress, [0, 1], [0, -44]);

  // Defer heavy Three.js bundle until after initial paint & idle ONLY on capable desktop devices.
  // Keeps mobile & Lighthouse LCP/TBT lightning fast while still delivering 3D automatically on desktop.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency < 4;

    if (reduced || !isDesktop || conn?.saveData || lowCores) return;

    let cancelled = false;
    const activate = () => {
      if (!cancelled) setEnable3D(true);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (win.requestIdleCallback) {
      const idleId = win.requestIdleCallback(activate, { timeout: 2200 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = window.setTimeout(activate, 1600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const heroRectRef = useRef<DOMRect | null>(null);
  const pointerRafRef = useRef(0);
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const updateHeroRect = () => {
      if (heroRef.current) heroRectRef.current = heroRef.current.getBoundingClientRect();
    };
    updateHeroRect();
    window.addEventListener('resize', updateHeroRect, { passive: true });
    return () => {
      window.removeEventListener('resize', updateHeroRect);
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !heroRef.current) return;
    pendingPointerRef.current = { x: e.clientX, y: e.clientY };
    if (!pointerRafRef.current) {
      pointerRafRef.current = requestAnimationFrame(() => {
        pointerRafRef.current = 0;
        const el = heroRef.current;
        const pt = pendingPointerRef.current;
        if (!el || !pt) return;
        const r = heroRectRef.current ?? el.getBoundingClientRect();
        heroRectRef.current = r;
        const mx = ((pt.x - r.left) / Math.max(1, r.width)) * 100;
        const my = ((pt.y - r.top) / Math.max(1, r.height)) * 100;
        el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
        el.style.setProperty('--my', `${my.toFixed(1)}%`);
      });
    }
  };

  return (
    <section
      id="top"
      ref={heroRef}
      onPointerMove={handlePointerMove}
      className="hero-surface studio-halo relative flex min-h-[100svh] flex-col justify-center pt-[clamp(92px,11vh,128px)] pb-[clamp(36px,4.5vw,60px)]"
    >
      <div className="wrap relative z-10">
        <div className="grid grid-cols-1 items-center gap-[clamp(32px,4.5vw,68px)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1.02fr)]">
          {/* Copy — immediately painted at opacity 1 for instant LCP */}
          <div className="min-w-0">
            <p className="font-mono-tech mb-4 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
              <span
                className="inline-block h-[2px] w-10 bg-[var(--accent)]"
                style={{ boxShadow: '0 0 10px var(--glow)' }}
                aria-hidden="true"
              />
              <span>
                Welcome to <strong className="font-semibold text-[var(--accent)]">JMD</strong> Décor
              </span>
            </p>

            <h1 className="font-display text-[clamp(3.6rem,9.8vw,8.8rem)] leading-[0.86] font-black uppercase">
              <span className="sr-only">We bring brands to life.</span>
              <span className="block overflow-hidden pb-[0.04em]" aria-hidden="true">
                <motion.span
                  initial={{ y: 18 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="inline-block whitespace-nowrap"
                >
                  We bring
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.04em]" aria-hidden="true">
                <motion.span
                  initial={{ y: 22 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
                  className="inline-block whitespace-nowrap"
                >
                  brands to
                </motion.span>
              </span>
              <span className="mt-[0.26em] block" aria-hidden="true">
                <span className="sign-cabinet">
                  {['L', 'I', 'F', 'E', '.'].map((ch, k) => (
                    <span
                      key={ch}
                      className="sign-letter inline-block"
                      style={{ '--k': k } as React.CSSProperties}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              </span>
            </h1>

            <p className="mt-5 max-w-[46ch] text-[clamp(1.02rem,1.4vw,1.18rem)] leading-relaxed text-[var(--fg-2)]">
              Through <strong className="font-semibold text-[var(--fg)]">turnkey signage solutions</strong>,
              innovative brand elements, and program management support services.
            </p>

            <p className="font-mono-tech mt-4 max-w-[46ch] border-l-2 border-[var(--accent)] pl-4 text-[0.74rem] leading-[1.8] font-medium tracking-[0.1em] text-[var(--fg-2)] uppercase">
              {SITE.tagline}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenQuote}
                data-cursor="QUOTE"
                className="font-mono-tech btn-chamfer group inline-flex cursor-pointer items-center gap-2.5 bg-[var(--accent-solid)] px-6 py-3.5 text-[0.76rem] font-medium tracking-[0.14em] text-white uppercase shadow-[0_14px_34px_-12px_var(--glow)]"
              >
                <span>Start a project</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <a
                href="#showcase"
                data-cursor="WORK"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('showcase');
                }}
                className="font-mono-tech btn-chamfer inline-flex items-center gap-2 bg-[var(--fg)] px-6 py-3.5 text-[0.76rem] font-medium tracking-[0.14em] text-[var(--bg)] uppercase"
              >
                See our work
              </a>
            </div>

            {/* Quick reach row */}
            <div className="font-mono-tech mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.76rem] text-[var(--fg-2)]">
              {SITE.contacts.map((person) => (
                <a
                  key={person.phone}
                  href={`tel:${person.tel}`}
                  className="inline-flex items-center gap-1.5 border-b border-[var(--line)] pb-0.5 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  {person.phone}
                </a>
              ))}
              <a
                href={`mailto:${SITE.primaryEmail}`}
                className="inline-flex items-center gap-1.5 border-b border-[var(--line)] pb-0.5 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                {SITE.primaryEmail}
              </a>
            </div>
          </div>

          {/* Instant LaserPlate → Seamless Lazy 3D Signage Studio upgrade */}
          <motion.div
            style={{ y: plateY }}
            className="mx-auto w-full max-w-[580px] lg:mx-0 lg:max-w-none"
          >
            <div className="relative">
              {enable3D ? (
                <Suspense fallback={<LaserPlate />}>
                  <HeroSignageStage theme={theme} scrollProgress={getScrollProgress} />
                </Suspense>
              ) : (
                <>
                  <LaserPlate />
                  <button
                    type="button"
                    onClick={() => setEnable3D(true)}
                    className="font-mono-tech absolute right-3 bottom-3 z-20 inline-flex cursor-pointer items-center gap-1.5 border border-white/25 bg-[#120e0f]/92 px-3 py-1.5 text-[0.6rem] font-medium tracking-[0.14em] text-white uppercase transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-solid)]"
                  >
                    <Box className="h-3 w-3" aria-hidden="true" />
                    <span>Launch 3D</span>
                  </button>
                </>
              )}
            </div>

            <div className="font-mono-tech mt-4 flex items-center justify-between px-1 text-[0.68rem] tracking-[0.14em] text-[var(--fg-2)] uppercase">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                Goregaon (W), Mumbai
              </span>
              <span className="text-[var(--accent)]">{SITE.categories.join(' · ')}</span>
            </div>
          </motion.div>
        </div>

        {/* Crisp factual metrics strip */}
        <div className="mt-10 grid grid-cols-2 border border-[var(--line)] bg-[var(--surface)]/80 md:grid-cols-4">
          {[
            { value: `${SITE.years}+`, label: 'Years building brands' },
            { value: String(SHOWCASE_ITEMS.length), label: 'Featured installations' },
            { value: '04', label: 'Turnkey service stages' },
            { value: 'MUM', label: 'Goregaon (W) workshop' },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`px-5 py-5 md:px-7 ${
                idx > 0 ? 'border-l border-[var(--line)]' : ''
              } ${idx >= 2 ? 'border-t border-[var(--line)] md:border-t-0' : ''} ${
                idx === 2 ? 'border-l-0 md:border-l' : ''
              }`}
            >
              <p className="font-display text-4xl leading-none font-black tracking-tight text-[var(--fg)] tabular-nums md:text-5xl">
                {stat.value}
              </p>
              <p className="font-mono-tech mt-1.5 text-[0.68rem] tracking-[0.14em] text-[var(--fg-2)] uppercase">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('about')}
          aria-label="Scroll to About section"
          className="font-mono-tech mx-auto mt-7 flex cursor-pointer items-center gap-3 text-[0.62rem] tracking-[0.22em] text-[var(--fg-2)] uppercase transition-colors hover:text-[var(--accent)]"
        >
          <span className="h-px w-8 bg-current opacity-50" />
          <span>Scroll to explore</span>
          <span className="inline-block animate-bounce text-[var(--accent)]" aria-hidden="true">↓</span>
          <span className="h-px w-8 bg-current opacity-50" />
        </button>
      </div>
    </section>
  );
}
