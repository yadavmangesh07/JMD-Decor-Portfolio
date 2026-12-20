import { useEffect, useRef } from 'react';

/**
 * Desktop-only precision drafting reticle cursor with smooth spring lag
 * and contextual micro-labels via `data-cursor="..."`.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let rx = tx;
    let ry = ty;
    let visible = false;
    let activeLabel = '';
    let hoveringInteractive = false;
    let rafId = 0;

    const updateHoverState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        activeLabel = '';
        hoveringInteractive = false;
        return;
      }
      const cursorEl = target.closest('[data-cursor]');
      if (cursorEl) {
        activeLabel = cursorEl.getAttribute('data-cursor') || '';
        hoveringInteractive = true;
        return;
      }
      const interactive = target.closest('a, button, [role="button"], input, textarea, select');
      activeLabel = '';
      hoveringInteractive = Boolean(interactive);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
      updateHoverState(e.target);
    };

    const onLeave = () => {
      visible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const onDown = () => {
      ring.style.setProperty('--cs', '0.82');
    };
    const onUp = () => {
      ring.style.setProperty('--cs', '1');
    };

    const tick = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;

      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(var(--cs, 1))`;

      if (activeLabel) {
        ring.classList.add('cursor-labeled');
        ring.classList.remove('cursor-hover');
        if (label.textContent !== activeLabel) label.textContent = activeLabel;
      } else if (hoveringInteractive) {
        ring.classList.add('cursor-hover');
        ring.classList.remove('cursor-labeled');
        if (label.textContent !== '') label.textContent = '';
      } else {
        ring.classList.remove('cursor-hover', 'cursor-labeled');
        if (label.textContent !== '') label.textContent = '';
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[130] hidden lg:block">
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[var(--accent)] opacity-0 transition-opacity duration-200 will-change-transform"
        style={{ boxShadow: '0 0 10px var(--glow)' }}
      />
      <div
        ref={ringRef}
        className="custom-cursor-ring fixed top-0 left-0 grid place-items-center rounded-full border border-[var(--accent)]/60 opacity-0 transition-[width,height,background-color,border-color,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-mono-tech text-[0.58rem] font-semibold tracking-[0.14em] text-white uppercase whitespace-nowrap"
        />
      </div>
    </div>
  );
}
