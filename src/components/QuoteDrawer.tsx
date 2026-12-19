import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Mail, MessageCircle, X } from 'lucide-react';
import { SITE } from '../data/site';

interface QuoteDrawerProps {
  onClose: () => void;
  onSent: (msg: string) => void;
}

const SERVICE_OPTIONS = [
  '3D / Illuminated Signage',
  'ACP Facade & Cladding',
  'Neon & Halo-lit Letters',
  'Large-Format Printing / Hoardings',
  'Maintenance & Repairs',
];

function normalizeWhatsAppNumber(raw?: string): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '').replace(/^0+/, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

export default function QuoteDrawer({ onClose, onSent }: QuoteDrawerProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [city, setCity] = useState('Mumbai');
  const [notes, setNotes] = useState('');

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const pointerDownOnBackdrop = useRef(false);
  const hasFocusedRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (!drawerRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      opener?.focus({ preventScroll: true });
    };
  }, []);

  const message = useMemo(() => {
    const lines = [
      'Hi JMD Décor,',
      '',
      `I’d like to request a quote for: ${service}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      company.trim() ? `Brand / Company: ${company.trim()}` : null,
      city.trim() ? `Location: ${city.trim()}` : null,
      notes.trim() ? `Project details: ${notes.trim()}` : null,
    ].filter((line): line is string => line !== null);
    return lines.join('\n');
  }, [name, company, service, city, notes]);

  const whatsappNumber = normalizeWhatsAppNumber(SITE.contacts?.[0]?.whatsapp);
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    : '';

  const primaryEmail = SITE.primaryEmail?.trim() ?? '';
  const subject = `Signage Quote Inquiry — ${service}${company.trim() ? ` (${company.trim()})` : ''}`;
  const mailtoHref = primaryEmail
    ? `mailto:${primaryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
    : '';

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(message);
      onSent('Copied project brief to clipboard');
    } catch {
      onSent('Could not copy automatically — please copy your brief manually');
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onPointerDown={(e) => {
        pointerDownOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pointerDownOnBackdrop.current && e.target === e.currentTarget) {
          onClose();
        }
        pointerDownOnBackdrop.current = false;
      }}
      className="fixed inset-0 z-[95] flex justify-end bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        ref={drawerRef}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        onAnimationComplete={(def) => {
          if (
            !hasFocusedRef.current &&
            typeof def === 'object' &&
            def !== null &&
            'x' in def &&
            def.x === 0
          ) {
            hasFocusedRef.current = true;
            if (window.matchMedia('(pointer: fine)').matches) {
              firstInputRef.current?.focus({ preventScroll: true });
            }
          }
        }}
        className="flex h-dvh w-full max-w-[460px] flex-col overflow-hidden border-l border-[var(--line)] bg-[var(--bg)] text-[var(--fg)] shadow-2xl"
      >
        <div className="shrink-0 border-b border-[var(--line)] px-6 pt-6 pb-5 sm:px-8 sm:pt-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono-tech text-[0.68rem] tracking-[0.2em] text-[var(--accent)] uppercase">
                / Quick quote
              </p>
              <h2
                id="quote-title"
                className="font-display mt-1 text-4xl leading-none font-black uppercase"
              >
                Start a project
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quote drawer"
              className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--line)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <X className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-4 text-sm text-[var(--fg-2)]">
            Fill in a few quick details and send your brief straight to our team via WhatsApp or
            email — no waiting for forms to sync.
          </p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="flex min-h-0 flex-1 flex-col">
          <div
            data-lenis-prevent
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-6 py-5 sm:px-8"
          >
            <label className="block">
              <span className="font-mono-tech mb-1.5 block text-[0.68rem] tracking-[0.16em] text-[var(--fg-2)] uppercase">
                Your name
              </span>
              <input
                ref={firstInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Please Enter Your Name Here"
                className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </label>

            <label className="block">
              <span className="font-mono-tech mb-1.5 block text-[0.68rem] tracking-[0.16em] text-[var(--fg-2)] uppercase">
                Brand / Company
              </span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Studio North Retail"
                className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </label>

            <div>
              <span className="font-mono-tech mb-2 block text-[0.68rem] tracking-[0.16em] text-[var(--fg-2)] uppercase">
                Signage type
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SERVICE_OPTIONS.map((opt) => {
                  const selected = service === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setService(opt)}
                      aria-pressed={selected}
                      className={`font-mono-tech cursor-pointer border px-2.5 py-1.5 text-[0.66rem] tracking-[0.06em] transition-colors ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--line)] bg-[var(--surface)] text-[var(--fg-2)] hover:border-[var(--fg)] hover:text-[var(--fg)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="font-mono-tech mb-1.5 block text-[0.68rem] tracking-[0.16em] text-[var(--fg-2)] uppercase">
                City / Site location
              </span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai"
                className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </label>

            <label className="block">
              <span className="font-mono-tech mb-1.5 block text-[0.68rem] tracking-[0.16em] text-[var(--fg-2)] uppercase">
                Brief / Dimensions / Timeline
              </span>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Storefront width, indoor/outdoor, target opening date..."
                className="w-full resize-y border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <div className="shrink-0 flex flex-col gap-2.5 border-t border-[var(--line)] bg-[var(--bg)] px-6 py-4 sm:px-8 sm:pb-6">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  onSent('Opening WhatsApp with your project brief');
                  closeTimerRef.current = window.setTimeout(() => onCloseRef.current(), 150);
                }}
                className="font-mono-tech btn-chamfer flex w-full cursor-pointer items-center justify-center gap-2 bg-[var(--accent)] px-5 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-white no-underline uppercase"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send via WhatsApp
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onSent('WhatsApp number is missing in site data')}
                className="font-mono-tech btn-chamfer flex w-full cursor-not-allowed items-center justify-center gap-2 bg-[var(--accent)]/60 px-5 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-white uppercase"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send via WhatsApp
              </button>
            )}

            {mailtoHref ? (
              <a
                href={mailtoHref}
                onClick={() =>
                  onSent('Opening email draft — or tap Copy brief if no email app opens')
                }
                className="font-mono-tech btn-chamfer flex w-full cursor-pointer items-center justify-center gap-2 bg-[var(--fg)] px-5 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-[var(--bg)] no-underline uppercase"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Send via Email
              </a>
            ) : null}

            <button
              type="button"
              onClick={handleCopyBrief}
              className="font-mono-tech flex w-full cursor-pointer items-center justify-center gap-2 border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-[0.68rem] font-medium tracking-[0.14em] text-[var(--fg-2)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy brief
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}