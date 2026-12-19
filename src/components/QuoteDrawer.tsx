import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageCircle, X } from 'lucide-react';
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

export default function QuoteDrawer({ onClose, onSent }: QuoteDrawerProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [city, setCity] = useState('Mumbai');
  const [notes, setNotes] = useState('');
  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => firstInputRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input, textarea, select, a[href]',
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
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const buildMessage = () => {
    const lines = [
      'Hi JMD Décor,',
      '',
      `I’d like to request a quote for: ${service}`,
      name.trim() ? `Name: ${name.trim()}` : '',
      company.trim() ? `Brand / Company: ${company.trim()}` : '',
      city.trim() ? `Location: ${city.trim()}` : '',
      notes.trim() ? `Project details: ${notes.trim()}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/${SITE.contacts[0].whatsapp}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onSent('Opening WhatsApp with your project brief');
    onClose();
  };

  const handleEmail = () => {
    const subject = `Signage Quote Inquiry — ${service}${company.trim() ? ` (${company.trim()})` : ''}`;
    const mailto = `mailto:${SITE.primaryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage())}`;
    window.location.href = mailto;
    onSent('Opening email draft with your project brief');
    onClose();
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
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[95] flex justify-end bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        ref={drawerRef}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className="flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-[var(--line)] bg-[var(--bg)] p-6 text-[var(--fg)] shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <p className="font-mono-tech text-[0.68rem] tracking-[0.2em] text-[var(--accent)] uppercase">
              / Quick quote
            </p>
            <h2 id="quote-title" className="font-display mt-1 text-4xl leading-none font-black uppercase">
              Start a project
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote drawer"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[var(--line)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[var(--fg-2)]">
          Fill in a few quick details and send your brief straight to our team via WhatsApp or
          email — no waiting for forms to sync.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleWhatsApp();
          }}
          className="mt-6 flex flex-1 flex-col gap-4"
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
              placeholder="e.g. Priya Sharma"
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

          <div className="mt-auto flex flex-col gap-2.5 pt-4">
            <button
              type="submit"
              className="font-mono-tech btn-chamfer flex w-full cursor-pointer items-center justify-center gap-2 bg-[var(--accent)] px-5 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-white uppercase"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Send via WhatsApp
            </button>

            <button
              type="button"
              onClick={handleEmail}
              className="font-mono-tech btn-chamfer flex w-full cursor-pointer items-center justify-center gap-2 bg-[var(--fg)] px-5 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-[var(--bg)] uppercase"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Send via Email
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
