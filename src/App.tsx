import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { About } from './components/About';
import { Clients } from './components/Clients';
import { Contact } from './components/Contact';
import { CustomCursor } from './components/CustomCursor';
import { DraftingFrame } from './components/DraftingFrame';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { ProcessJourney } from './components/ProcessJourney';
import { Services } from './components/Services';
import { Showcase } from './components/Showcase';
import { Toast } from './components/Toast';
import type { ShowcaseItem } from './data/site';
import { useActiveSection } from './hooks/useActiveSection';
import { useLenis } from './hooks/useLenis';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';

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
  const [ready, setReady] = useState(false);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const anyOverlayOpen = lightboxState !== null || quoteOpen || menuLocked || !ready;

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

  const handlePreloaderDone = useCallback(() => {
    setReady(true);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Preloader onComplete={handlePreloaderDone} />
      <CustomCursor />

      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollTo('about');
        }}
        className="font-mono-tech fixed -top-16 left-3 z-[120] bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-white no-underline transition-[top] focus:top-3"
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
        <Hero theme={theme} onNavigate={scrollTo} onOpenQuote={handleOpenQuote} />
        <Marquee />
        <About />
        <Clients onSelectItem={handleSelectItem} />
        <Services onOpenQuote={handleOpenQuote} />
        <ProcessJourney onScrollTo={scrollTo} onOpenQuote={handleOpenQuote} />
        <Showcase onSelectItem={handleSelectItem} onScrollTo={scrollTo} />
        <Contact onCopy={showToast} onOpenQuote={handleOpenQuote} />
      </main>

      <Footer onNavigateTop={() => scrollTo('top')} />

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
