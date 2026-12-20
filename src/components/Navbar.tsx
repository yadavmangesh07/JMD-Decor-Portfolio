import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Moon, Phone, Sun, X } from 'lucide-react';
import { NAV_SECTIONS, SITE } from '../data/site';
import type { Theme } from '../hooks/useTheme';
import { JmdLogo } from './JmdLogo';

interface NavbarProps {
  activeSection: string;
  theme: Theme;
  onToggleTheme: () => void;
  onNavigate: (target: string) => void;
  onOpenQuote: () => void;
  onLockScroll: (locked: boolean) => void;
}

export function Navbar({
  activeSection,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenQuote,
  onLockScroll,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateNavHeight = () => {
      if (!navRef.current) return;
      const h = Math.round(navRef.current.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--nav-h', `${h}px`);
    };
    updateNavHeight();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(updateNavHeight) : null;
    if (ro && navRef.current) ro.observe(navRef.current);
    window.addEventListener('resize', updateNavHeight, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateNavHeight);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      onLockScroll(false);
      return;
    }
    onLockScroll(true);
    const id = window.setTimeout(() => closeBtnRef.current?.focus(), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        );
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
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, onLockScroll]);

  const handleNavClick = (id: string) => {
    const wasOpen = menuOpen;
    setMenuOpen(false);
    if (wasOpen) {
      window.setTimeout(() => onNavigate(id), 180);
    } else {
      onNavigate(id);
    }
  };

  return (
    <>
      <header
        ref={navRef}
        data-nav-root
        className={`fixed top-0 right-0 left-0 z-[60] transition-all duration-300 ${
          scrolled
            ? 'border-b border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
        style={{
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + var(--frame) + 12px)',
          paddingBottom: '12px',
        }}
      >
        <div className="wrap flex items-center justify-between gap-3">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('top');
            }}
            aria-label="JMD Décor — back to top"
            className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 shadow-sm transition-colors hover:border-[var(--accent)]"
          >
            <JmdLogo className="h-7 w-auto md:h-8" decorative />
          </a>

          {/* Desktop center nav pill with shared layoutId indicator */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-0.5 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 shadow-sm lg:flex"
          >
            {NAV_SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(sec.id);
                  }}
                  className={`font-mono-tech relative rounded-full px-4 py-2 text-[0.72rem] font-medium tracking-[0.14em] uppercase transition-colors ${
                    isActive ? 'text-white' : 'text-[var(--fg-2)] hover:text-[var(--fg)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-0 rounded-full bg-[var(--accent-solid)]"
                    />
                  )}
                  <span className="relative z-10">{sec.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <a
              href={`tel:${SITE.contacts[0].tel}`}
              className="font-mono-tech hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[0.74rem] font-medium tracking-[0.06em] shadow-sm transition-colors hover:border-[var(--accent)] sm:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{SITE.contacts[0].phone}</span>
            </a>

            <button
              type="button"
              onClick={onOpenQuote}
              className="font-mono-tech btn-chamfer hidden cursor-pointer items-center gap-1.5 bg-[var(--accent-solid)] px-4 py-2.5 text-[0.7rem] font-medium tracking-[0.14em] text-white uppercase md:inline-flex"
            >
              <span>Get quote</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] shadow-sm transition-all duration-300 hover:rotate-12 hover:border-[var(--accent)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ scale: 0.6, opacity: 0, rotate: -45 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.6, opacity: 0, rotate: 45 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ scale: 0.6, opacity: 0, rotate: 45 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.6, opacity: 0, rotate: -45 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Moon className="h-4 w-4 text-[var(--fg)]" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] shadow-sm transition-colors hover:border-[var(--accent)] lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={dialogRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[90] flex flex-col justify-center bg-[var(--plate)] px-7 text-[var(--plate-fg)]"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top, 0px) + 72px)',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 32px)',
            }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuBtnRef.current?.focus();
              }}
              aria-label="Close menu"
              className="absolute grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-[var(--plate-line)] text-[var(--plate-fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{
                top: 'calc(env(safe-area-inset-top, 0px) + 20px)',
                right: 'max(20px, env(safe-area-inset-right, 0px))',
              }}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_SECTIONS.map((sec, idx) => (
                <motion.a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(sec.id);
                  }}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * idx, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-stroke-plate text-[clamp(3.2rem,14vw,5.6rem)] leading-[0.98] font-black uppercase transition-colors hover:text-[var(--accent)]"
                  style={{ WebkitTextStrokeColor: activeSection === sec.id ? 'var(--accent)' : undefined }}
                >
                  {sec.label}
                </motion.a>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenQuote();
                }}
                className="font-mono-tech btn-chamfer inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-solid)] px-5 py-3 text-xs font-medium tracking-[0.14em] text-white uppercase"
              >
                Request a quote
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href={`tel:${SITE.contacts[0].tel}`}
                className="font-mono-tech inline-flex items-center gap-2 border border-[var(--plate-line)] px-4 py-3 text-xs tracking-[0.12em] uppercase"
              >
                <Phone className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                Call now
              </a>
            </motion.div>

            <div className="font-mono-tech mt-8 border-t border-[var(--plate-line)] pt-5 text-xs leading-relaxed tracking-[0.08em] text-[var(--plate-muted)]">
              <p>
                {SITE.contacts[0].phone} / {SITE.contacts[1].phone}
              </p>
              <p className="mt-1">{SITE.primaryEmail}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
