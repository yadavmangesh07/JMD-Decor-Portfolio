import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { JmdLogo } from './JmdLogo';

interface PreloaderProps {
  onComplete: () => void;
}

const EASE = [0.76, 0, 0.24, 1] as const;

export function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 950;
    let rafId = 0;
    let closeTimer = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setProgress(Math.round(eased * 100));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        closeTimer = window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (closeTimer) window.clearTimeout(closeTimer);
    };
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading JMD Décor 3D Studio"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.72, ease: EASE }}
          onClick={() => {
            setVisible(false);
            onComplete();
          }}
          className="fixed inset-0 z-[200] flex cursor-pointer flex-col items-center justify-center bg-[#0c090a] text-[#f5eeee]"
          style={{ clipPath: 'inset(0 0 0% 0)' }}
        >
          {/* Drafting frame ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-6 left-6 h-5 w-5 border-t-2 border-l-2 border-[#ff3a45]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-6 right-6 h-5 w-5 border-t-2 border-r-2 border-[#ff3a45]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-6 h-5 w-5 border-b-2 border-l-2 border-[#ff3a45]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-6 bottom-6 h-5 w-5 border-r-2 border-b-2 border-[#ff3a45]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <div className="relative">
              <JmdLogo className="h-14 w-auto md:h-20" onDark />
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.15, 0.85, 0.55] }}
                transition={{ duration: 0.9, times: [0, 0.5, 1] }}
                className="pointer-events-none absolute -inset-6 -z-10 rounded-full blur-2xl"
                style={{ background: 'radial-gradient(circle, rgba(255,58,69,0.52), transparent 70%)' }}
              />
            </div>

            <div className="mt-8 w-56 md:w-72">
              <div className="mb-2 flex items-center justify-between font-mono-tech text-[0.62rem] tracking-[0.2em] text-white/55 uppercase">
                <span>Initializing 3D Studio</span>
                <span className="text-[#ff5a62] tabular-nums">
                  {String(progress).padStart(3, '0')}%
                </span>
              </div>
              <div className="h-[2px] w-full overflow-hidden bg-white/10">
                <div
                  className="h-full origin-left bg-[#ff3a45] transition-transform duration-75"
                  style={{
                    transform: `scaleX(${progress / 100})`,
                    boxShadow: '0 0 12px rgba(255,58,69,0.8)',
                  }}
                />
              </div>
            </div>

            <p className="font-mono-tech mt-5 text-[0.58rem] tracking-[0.24em] text-white/35 uppercase">
              Goregaon (W) · Mumbai · Est. 25+ Yrs
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
