import { useEffect, useRef } from 'react';
import { useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { SECTION_LABELS } from '../data/site';

interface DraftingFrameProps {
  activeSection: string;
}

export function DraftingFrame({ activeSection }: DraftingFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railMkRef = useRef<HTMLSpanElement | null>(null);
  const ftTRef = useRef<HTMLSpanElement | null>(null);
  const ftRRef = useRef<HTMLSpanElement | null>(null);
  const ftBRef = useRef<HTMLSpanElement | null>(null);
  const ftLRef = useRef<HTMLSpanElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const metricsRef = useRef({ fw: 1, fh: 1, perim: 4, railH: 1 });

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.0008,
  });

  useEffect(() => {
    const measure = () => {
      if (!frameRef.current) return;
      const r = frameRef.current.getBoundingClientRect();
      const fw = Math.max(1, r.width);
      const fh = Math.max(1, r.height);
      const railH = railRef.current ? Math.max(1, railRef.current.clientHeight) : 1;
      metricsRef.current = { fw, fh, perim: 2 * (fw + fh), railH };
    };
    measure();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    if (ro && frameRef.current) ro.observe(frameRef.current);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useMotionValueEvent(smoothProgress, 'change', (p) => {
    const clamped = Math.min(1, Math.max(0, p));
    const { fw, fh, perim, railH } = metricsRef.current;
    const len = perim * (0.03 + 0.97 * clamped);

    const applyEdge = (el: HTMLSpanElement | null, axis: 'scaleX' | 'scaleY', raw: number) => {
      if (!el) return;
      const v = Math.min(1, Math.max(0, raw));
      el.style.opacity = v > 0.001 ? '1' : '0';
      if (v > 0.001) {
        el.style.transform = `${axis}(${v.toFixed(4)})`;
      }
    };

    applyEdge(ftTRef.current, 'scaleX', len / fw);
    applyEdge(ftRRef.current, 'scaleY', (len - fw) / fh);
    applyEdge(ftBRef.current, 'scaleX', (len - fw - fh) / fw);
    applyEdge(ftLRef.current, 'scaleY', (len - 2 * fw - fh) / fh);

    if (railMkRef.current) {
      railMkRef.current.style.transform = `translate3d(0, ${(clamped * railH).toFixed(2)}px, 0)`;
    }
    const nextPct = String(Math.round(clamped * 100));
    if (pctRef.current && pctRef.current.textContent !== nextPct) {
      pctRef.current.textContent = nextPct;
    }
  });

  const label = SECTION_LABELS[activeSection] ?? 'Welcome';

  return (
    <div
      ref={frameRef}
      aria-hidden="true"
      className="pointer-events-none fixed z-[65]"
      style={{
        top: 'calc(var(--frame) + env(safe-area-inset-top, 0px))',
        right: 'calc(var(--frame) + env(safe-area-inset-right, 0px))',
        bottom: 'calc(var(--frame) + env(safe-area-inset-bottom, 0px))',
        left: 'calc(var(--frame) + env(safe-area-inset-left, 0px))',
        contain: 'layout style',
      }}
    >
      <div className="absolute inset-0 border border-[var(--line)]" />

      <span
        ref={ftTRef}
        className="absolute top-0 right-0 left-0 h-[2.5px] origin-left bg-[var(--accent)] opacity-0 will-change-transform"
        style={{ boxShadow: '0 0 6px var(--glow), 0 0 14px var(--glow)', transform: 'scaleX(0)' }}
      />
      <span
        ref={ftRRef}
        className="absolute top-0 right-0 bottom-0 w-[2.5px] origin-top bg-[var(--accent)] opacity-0 will-change-transform"
        style={{ boxShadow: '0 0 6px var(--glow), 0 0 14px var(--glow)', transform: 'scaleY(0)' }}
      />
      <span
        ref={ftBRef}
        className="absolute right-0 bottom-0 left-0 h-[2.5px] origin-right bg-[var(--accent)] opacity-0 will-change-transform"
        style={{ boxShadow: '0 0 6px var(--glow), 0 0 14px var(--glow)', transform: 'scaleX(0)' }}
      />
      <span
        ref={ftLRef}
        className="absolute top-0 bottom-0 left-0 w-[2.5px] origin-bottom bg-[var(--accent)] opacity-0 will-change-transform"
        style={{ boxShadow: '0 0 6px var(--glow), 0 0 14px var(--glow)', transform: 'scaleY(0)' }}
      />

      {/* Corner registration brackets */}
      <i className="absolute -top-[2px] -left-[2px] h-5 w-5 border-t-[3px] border-l-[3px] border-[var(--fg)] md:h-7 md:w-7" />
      <i className="absolute -top-[2px] -right-[2px] h-5 w-5 border-t-[3px] border-r-[3px] border-[var(--fg)] md:h-7 md:w-7" />
      <i className="absolute -bottom-[2px] -left-[2px] h-5 w-5 border-b-[3px] border-l-[3px] border-[var(--fg)] md:h-7 md:w-7" />
      <i className="absolute -right-[2px] -bottom-[2px] h-5 w-5 border-r-[3px] border-b-[3px] border-[var(--fg)] md:h-7 md:w-7" />

      {/* Center registration marks */}
      <i className="absolute -top-[9px] left-1/2 -ml-[9px] hidden h-[18px] w-[18px] rounded-full border-[1.5px] border-[var(--fg-2)] bg-[var(--bg)] sm:block">
        <span className="absolute -top-[5px] -bottom-[5px] left-1/2 w-[1.5px] -translate-x-1/2 bg-[var(--fg-2)]" />
        <span className="absolute top-1/2 -right-[5px] -left-[5px] h-[1.5px] -translate-y-1/2 bg-[var(--fg-2)]" />
      </i>
      <i className="absolute -bottom-[9px] left-1/2 -ml-[9px] hidden h-[18px] w-[18px] rounded-full border-[1.5px] border-[var(--fg-2)] bg-[var(--bg)] sm:block">
        <span className="absolute -top-[5px] -bottom-[5px] left-1/2 w-[1.5px] -translate-x-1/2 bg-[var(--fg-2)]" />
        <span className="absolute top-1/2 -right-[5px] -left-[5px] h-[1.5px] -translate-y-1/2 bg-[var(--fg-2)]" />
      </i>

      {/* Left ruler rail */}
      <div
        ref={railRef}
        className="ruler-ticks absolute top-[84px] bottom-[72px] left-2 hidden w-4 xl:block"
      >
        <span
          ref={railMkRef}
          className="absolute top-0 -left-1 h-[2px] w-[26px] bg-[var(--accent)] will-change-transform"
          style={{ boxShadow: '0 0 10px var(--glow)', transform: 'translate3d(0,0,0)' }}
        />
      </div>

      {/* Right vertical section telemetry */}
      <div
        className="font-mono-tech absolute top-1/2 right-2.5 hidden -translate-y-1/2 rotate-180 items-center text-[0.66rem] tracking-[0.22em] text-[var(--fg-2)] uppercase whitespace-nowrap xl:flex"
        style={{ writingMode: 'vertical-rl' }}
      >
        <b className="font-medium text-[var(--accent)]">{label}</b>
        <span className="my-2 opacity-40">/</span>
        <span ref={pctRef}>0</span>%
      </div>
    </div>
  );
}
