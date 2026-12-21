import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';

export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.115,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    let running = false;
    const raf = (time: number) => {
      if (document.hidden) {
        running = false;
        rafId = 0;
        return;
      }
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    const startRaf = () => {
      if (!running && !document.hidden) {
        running = true;
        rafId = requestAnimationFrame(raf);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        running = false;
      } else {
        startRaf();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    startRaf();

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) cancelAnimationFrame(rafId);
      running = false;
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback((target: string | number, extraOffset = 0) => {
    const lenis = lenisRef.current;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (target === 'top' || target === 0) {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.15 });
      } else {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
      return;
    }

    if (typeof target === 'number') {
      const clampedY = Math.max(0, Math.round(target));
      if (lenis) {
        lenis.scrollTo(clampedY, {
          duration: 0.9,
          easing: (x) => 1 - Math.pow(1 - x, 3),
        });
      } else {
        window.scrollTo({ top: clampedY, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
      return;
    }

    if (typeof target === 'string') {
      const id = target.replace(/^#/, '');
      const el = document.getElementById(id);
      if (!el) return;
      const nav = document.querySelector('header[data-nav-root]');
      const navHeight = nav ? nav.getBoundingClientRect().height : 80;
      const targetY = Math.max(
        0,
        Math.round(el.getBoundingClientRect().top + window.scrollY - (navHeight + extraOffset)),
      );
      if (lenis) {
        lenis.scrollTo(targetY, {
          duration: 0.9,
          easing: (x) => 1 - Math.pow(1 - x, 3),
        });
      } else {
        window.scrollTo({ top: targetY, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }
  }, []);

  return { stop, start, scrollTo };
}
