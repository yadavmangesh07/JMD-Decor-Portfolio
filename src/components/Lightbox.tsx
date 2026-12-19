import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { ShowcaseItem } from '../data/site';

interface LightboxProps {
  items: ShowcaseItem[];
  index: number;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export default function Lightbox({ items, index, onClose, onChangeIndex }: LightboxProps) {
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const item = items[index];

  const goPrev = useCallback(() => {
    setZoomed(false);
    onChangeIndex((index - 1 + items.length) % items.length);
  }, [index, items.length, onChangeIndex]);

  const goNext = useCallback(() => {
    setZoomed(false);
    onChangeIndex((index + 1) % items.length);
  }, [index, items.length, onChangeIndex]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, goPrev, goNext]);

  if (!item) return null;

  const isLowRes = item.width <= 320;
  // Cap enlargement on small archive photos so they stay crisp instead of pixelated
  const maxWidthStyle = isLowRes
    ? `min(92vw, ${Math.max(460, item.width * 2.1)}px)`
    : 'min(90vw, 1280px)';

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer: ${item.name}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#090708]/94 p-4 text-[#f5eeee] backdrop-blur-xl sm:p-8"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 56px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 28px)',
      }}
    >
      {/* Top bar controls */}
      <div
        className="absolute right-4 left-4 flex items-center justify-between sm:right-6 sm:left-6"
        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}
      >
        <span className="font-mono-tech text-[0.72rem] tracking-[0.16em] text-white/65 uppercase tabular-nums">
          {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>

        <div className="flex items-center gap-2">
          {!isLowRes && (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/25 bg-white/5 text-white transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]"
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
          )}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/25 bg-white/5 text-white transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Previous button */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous photo"
        className="absolute bottom-5 left-4 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/25 bg-[#161112]/80 text-white backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] sm:top-1/2 sm:bottom-auto sm:left-6 sm:-translate-y-1/2"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Next button */}
      <button
        type="button"
        onClick={goNext}
        aria-label="Next photo"
        className="absolute right-4 bottom-5 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/25 bg-[#161112]/80 text-white backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] sm:top-1/2 sm:right-6 sm:bottom-auto sm:-translate-y-1/2"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Swipeable image container */}
      <AnimatePresence mode="wait">
        <motion.figure
          key={item.id}
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -8 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          drag={zoomed ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            if (info.offset.x > 65 || info.velocity.x > 400) goPrev();
            else if (info.offset.x < -65 || info.velocity.x < -400) goNext();
          }}
          className="m-0 flex max-w-full flex-col items-center gap-4"
        >
          <div className={`overflow-auto ${isLowRes ? 'rounded-sm border border-white/10 bg-[#171213] p-4' : ''}`}>
            <img
              src={item.src}
              alt={`${item.name} — ${item.tag}`}
              onClick={() => !isLowRes && setZoomed((z) => !z)}
              draggable={false}
              style={{
                maxWidth: maxWidthStyle,
                maxHeight: '72vh',
                transform: zoomed ? 'scale(1.65)' : 'scale(1)',
                cursor: isLowRes ? 'default' : zoomed ? 'zoom-out' : 'zoom-in',
              }}
              className="block h-auto w-auto select-none transition-transform duration-300"
            />
          </div>

          <figcaption className="font-mono-tech flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 text-center text-[0.74rem] tracking-[0.14em] uppercase">
            <em className="font-semibold text-[#ff5a62] not-italic">{item.name}</em>
            <span className="text-white/85">{item.tag}</span>
            {isLowRes && (
              <span className="text-[0.64rem] text-white/45">
                Archive photo ({item.width}×{item.height})
              </span>
            )}
          </figcaption>
        </motion.figure>
      </AnimatePresence>
    </motion.div>
  );
}
