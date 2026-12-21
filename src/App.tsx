import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CustomCursor } from './components/CustomCursor';
import { DraftingFrame } from './components/DraftingFrame';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import type { ShowcaseItem } from './data/site';
import { useActiveSection } from './hooks/useActiveSection';
import { useLenis } from './hooks/useLenis';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';

// Lazy-load below-the-fold sections & overlays so initial critical bundle is tiny
const About = lazy(() => import('./components/About').then((m) => ({ default: m.About })));
const Clients = lazy(() => import('./components/Clients').then((m) => ({ default: m.Clients })));
const Services = lazy(() => import('./components/Services').then((m) => ({ default: m.Services })));
const ProcessJourney = lazy(() =>
  import('./components/ProcessJourney').then((m) => ({ default: m.ProcessJourney })),
);
const Showcase = lazy(() => import('./components/Showcase').then((m) => ({ default: m.Showcase })));
const Contact = lazy(() => import('./components/Contact').then((m) => ({ default: m.Contact })));
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })));
const Lightbox = lazy(() => import('./components/Lightbox'));
const QuoteDrawer = lazy(() => import('./components/QuoteDrawer'));

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { start, stop, scrollTo } = useLenis();
  const activeSection = useActiveSection();
  const { message, show: showToast } = useToast();

  const [lightboxState, setLightboxState] = useState<{
    items: ShowcaseItem[];
    index: number;
  } | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [menuLocked, setMenuLocked] = useState(false);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const anyOverlayOpen = lightboxState !== null || quoteOpen || menuLocked;

  useEffect(() => {
    if (anyOverlayOpen) {
      stop();
      document.body.style.overflow = 'hidden';
    } else {
      start();
      document.body.style.overflow = '';
    }
  }, [anyOverlayOpen, start, stop]);

  const handleSelectItem = useCallback((item: ShowcaseItem, visibleItems: ShowcaseItem[]) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const idx = Math.max(0, visibleItems.findIndex((x) => x.id === item.id));
    setLightboxState({ items: visibleItems, index: idx });
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxState(null);
    window.setTimeout(() => lastFocusedRef.current?.focus(), 40);
  }, []);

  const handleOpenQuote = useCallback(() => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setQuoteOpen(true);
  }, []);

  const handleCloseQuote = useCallback(() => {
    setQuoteOpen(false);
    window.setTimeout(() => lastFocusedRef.current?.focus(), 40);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <CustomCursor />

      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollTo('about');
        }}
        className="font-mono-tech fixed -top-16 left-3 z-[120] bg-[var(--accent-solid)] px-4 py-2.5 text-xs font-medium text-white no-underline transition-[top] focus:top-3"
      >
        Skip to content
      </a>

      <DraftingFrame activeSection={activeSection} />

      <Navbar
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={scrollTo}
        onOpenQuote={handleOpenQuote}
        onLockScroll={setMenuLocked}
      />

      <main>
        <Hero onNavigate={scrollTo} onOpenQuote={handleOpenQuote} onSelectItem={handleSelectItem} />
        <Marquee />
        <Suspense fallback={<div className="min-h-[40vh]" aria-hidden="true" />}>
          <About />
          <Clients onSelectItem={handleSelectItem} />
          <Services onOpenQuote={handleOpenQuote} />
          <ProcessJourney onScrollTo={scrollTo} onOpenQuote={handleOpenQuote} />
          <Showcase onSelectItem={handleSelectItem} onScrollTo={scrollTo} />
          <Contact onCopy={showToast} onOpenQuote={handleOpenQuote} />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer onNavigateTop={() => scrollTo('top')} />
      </Suspense>

      <AnimatePresence>
        {lightboxState && (
          <Suspense fallback={null}>
            <Lightbox
              items={lightboxState.items}
              index={lightboxState.index}
              onClose={handleCloseLightbox}
              onChangeIndex={(next) =>
                setLightboxState((prev) => (prev ? { ...prev, index: next } : null))
              }
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quoteOpen && (
          <Suspense fallback={null}>
            <QuoteDrawer onClose={handleCloseQuote} onSent={showToast} />
          </Suspense>
        )}
      </AnimatePresence>

      <Toast message={message} />
    </div>
  );
}
