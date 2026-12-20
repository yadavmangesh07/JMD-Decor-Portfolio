import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Wrench,
  Youtube,
} from 'lucide-react';
import { SITE } from '../data/site';
import { JmdLogo } from './JmdLogo';

interface ContactProps {
  onCopy: (text: string) => void;
  onOpenQuote: () => void;
}

const PROJECT_TYPES = [
  'ACP Facade',
  '3D LED Letters',
  'Neon Sign',
  'Mall Fascia',
  'Printing',
  'Maintenance',
] as const;

function CopyButton({ value, onCopy }: { value: string; onCopy: (text: string) => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopied(true);
      onCopy(`Copied ${value}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onCopy(`Press Ctrl+C to copy ${value}`);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${value}`}
      className="font-mono-tech inline-flex cursor-pointer items-center gap-1 border border-[var(--line)] px-2.5 py-1 text-[0.62rem] tracking-[0.14em] text-[var(--fg-2)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

function getIstWorkshopStatus(now: Date = new Date()): { isOpen: boolean; subtitle: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const totalMinutes = hour * 60 + minute;

  const isSunday = weekday === 'Sun';
  const openStart = 9 * 60 + 30; // 9:30 AM IST
  const openEnd = 20 * 60 + 30; // 8:30 PM IST
  const isOpen = !isSunday && totalMinutes >= openStart && totalMinutes < openEnd;

  if (isOpen) {
    return { isOpen: true, subtitle: 'Mon – Sat · 9:30 AM – 8:30 PM IST' };
  }
  if (isSunday || (weekday === 'Sat' && totalMinutes >= openEnd)) {
    return { isOpen: false, subtitle: 'Opens Mon · 9:30 AM IST' };
  }
  if (totalMinutes < openStart) {
    return { isOpen: false, subtitle: 'Opens today · 9:30 AM IST' };
  }
  return { isOpen: false, subtitle: 'Opens tomorrow · 9:30 AM IST' };
}

export function Contact({ onCopy, onOpenQuote }: ContactProps) {
  const [tab, setTab] = useState<'directory' | 'brief'>('directory');
  const [status, setStatus] = useState(() => getIstWorkshopStatus());
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ACP Facade');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => {
      setStatus(getIstWorkshopStatus());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const buildBriefText = () => {
    const lines = [
      `Hi JMD Décor team, I'd like to discuss a signage project.`,
      `• Project Type: ${selectedType}`,
      name.trim() ? `• Name: ${name.trim()}` : '',
      phone.trim() ? `• Phone/Email: ${phone.trim()}` : '',
      location.trim() ? `• Site Location / Width: ${location.trim()}` : '',
      notes.trim() ? `• Brief: ${notes.trim()}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const url = `https://wa.me/${SITE.contacts[0].whatsapp}?text=${encodeURIComponent(buildBriefText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onCopy('Opening WhatsApp with your project brief');
  };

  const handleSendEmail = () => {
    const subject = `Project Inquiry: ${selectedType}${name.trim() ? ` — ${name.trim()}` : ''}`;
    const url = `mailto:${SITE.primaryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBriefText())}`;
    window.location.href = url;
    onCopy('Opening email draft with your brief');
  };

  return (
    <section id="contact" className="bg-[var(--bg-2)] pb-[clamp(76px,10vw,136px)]">
      {/* Calm editorial transition marquee matching the rest of the site design */}
      <div
        onClick={onOpenQuote}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenQuote();
          }
        }}
        data-cursor="QUOTE"
        aria-label="Open project quote drawer"
        className="mq-group cursor-pointer overflow-hidden border-y border-[var(--line-strong)] bg-[var(--bg)] py-5 transition-colors hover:bg-[var(--surface)] md:py-6"
      >
        <div
          className="flex w-max mq-track-left will-change-transform"
          style={{ '--mq-dur': '34s' } as React.CSSProperties}
        >
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 items-center">
              {[0, 1, 2, 3].map((k) => (
                <div key={`${dup}-${k}`} className="flex items-center">
                  <span className="font-display px-6 text-[clamp(2rem,4.6vw,3.8rem)] leading-none font-black text-[var(--fg)] uppercase whitespace-nowrap md:px-9">
                    Ready to light up your brand?
                  </span>
                  <span className="h-2.5 w-2.5 shrink-0 rotate-45 bg-[var(--accent)]" />
                  <span className="font-display text-stroke-fg px-6 text-[clamp(2rem,4.6vw,3.8rem)] leading-none font-black uppercase whitespace-nowrap md:px-9">
                    Let’s talk signage
                  </span>
                  <span className="h-2.5 w-2.5 shrink-0 rotate-45 bg-[var(--fg)]/35" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="wrap pt-[clamp(64px,8vw,112px)]">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ Contact us</span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </p>

        <div className="grid grid-cols-1 items-start gap-[clamp(32px,5vw,68px)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* Left Column: Editorial CTA + Live Workshop Availability Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-display text-[clamp(2.6rem,5.8vw,5.1rem)] leading-[0.92] font-extrabold uppercase text-balance">
              Let’s build something iconic
            </h2>
            <p className="mt-4 max-w-[46ch] text-[clamp(1rem,1.3vw,1.12rem)] leading-relaxed text-[var(--fg-2)]">
              Share your storefront photo, approximate width, or brand artwork — our Goregaon
              workshop responds with finish direction, realistic timelines, and a clear quote.
            </p>

            {/* Workshop status & quick reach card */}
            <div className="mt-7 border border-[var(--plate-line)] bg-[var(--plate)] p-6 text-[var(--plate-fg)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono-tech text-[0.64rem] font-medium tracking-[0.16em] uppercase">
                  <span
                    className={`inline-flex items-center gap-2 ${
                      status.isOpen ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        status.isOpen ? 'bg-emerald-400' : 'bg-amber-300'
                      }`}
                    />
                    {status.isOpen ? 'Workshop Open' : 'Workshop Closed'}
                  </span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-2 text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Accepting Briefs
                  </span>
                </div>
                <span className="font-mono-tech text-[0.6rem] tracking-[0.14em] text-white/55 uppercase">
                  Goregaon (W), Mumbai
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SITE.contacts.map((person) => (
                  <a
                    key={person.phone}
                    href={`tel:${person.tel}`}
                    className="group flex items-center justify-between border border-white/12 bg-white/[0.04] px-4 py-3 transition-colors hover:border-[var(--accent)]"
                  >
                    <div>
                      <p className="font-mono-tech text-[0.58rem] tracking-[0.16em] text-white/55 uppercase">
                        {person.name}
                      </p>
                      <p className="font-mono-tech mt-0.5 text-[0.92rem] font-medium text-white group-hover:text-[#ff5a62]">
                        {person.phone}
                      </p>
                    </div>
                    <Phone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  </a>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[0.62rem] tracking-[0.12em] text-white/60 uppercase">
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#ff5a62]" aria-hidden="true" />
                  <span>Mon – Sat · 9:30 AM – 8:30 PM IST</span>
                </span>
                {!status.isOpen && (
                  <span className="text-amber-300/90">{status.subtitle}</span>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenQuote}
                data-cursor="QUOTE"
                className="font-mono-tech btn-chamfer group inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-solid)] px-6 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-white uppercase shadow-[0_14px_34px_-12px_var(--glow)]"
              >
                <span>Open quote builder</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href={`https://wa.me/${SITE.contacts[0].whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech btn-chamfer inline-flex items-center gap-2 bg-[var(--fg)] px-5 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-[var(--bg)] uppercase"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </motion.div>

          {/* Right Column: Interactive Studio Directory (default) & Quick Brief Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="brk min-w-0 border-2 border-[var(--fg)] bg-[var(--surface)]"
            style={{ '--bl': '20px' } as React.CSSProperties}
          >
            {/* Tab Bar: Studio Directory FIRST & default */}
            <div
              role="tablist"
              aria-label="Contact options"
              className="grid grid-cols-2 border-b-2 border-[var(--fg)]"
            >
              {[
                { id: 'directory' as const, label: '01 · Studio Directory' },
                { id: 'brief' as const, label: '02 · Quick Brief' },
              ].map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.id)}
                    className={`font-mono-tech relative cursor-pointer px-4 py-3.5 text-[0.68rem] font-semibold tracking-[0.16em] uppercase transition-colors ${
                      active
                        ? 'bg-[var(--fg)] text-[var(--bg)]'
                        : 'bg-transparent text-[var(--fg-2)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {tab === 'brief' ? (
                <motion.form
                  key="brief"
                  onSubmit={handleSendWhatsApp}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col gap-4 p-5 sm:p-7"
                >
                  <div>
                    <p className="font-mono-tech mb-2 text-[0.62rem] font-medium tracking-[0.16em] text-[var(--fg-2)] uppercase">
                      What are we building?
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PROJECT_TYPES.map((type) => {
                        const active = selectedType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setSelectedType(type)}
                            className={`font-mono-tech cursor-pointer border px-2.5 py-1.5 text-[0.62rem] font-medium tracking-[0.1em] uppercase transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-white'
                                : 'border-[var(--line-strong)] bg-transparent text-[var(--fg-2)] hover:border-[var(--fg)] hover:text-[var(--fg)]'
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-mono-tech text-[0.62rem] font-medium tracking-[0.16em] text-[var(--fg-2)] uppercase">
                        Your Name
                      </span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rohan Mehta"
                        className="mt-1.5 w-full border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[0.94rem] text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono-tech text-[0.62rem] font-medium tracking-[0.16em] text-[var(--fg-2)] uppercase">
                        Phone or Email
                      </span>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 98XXXXXXX0"
                        className="mt-1.5 w-full border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[0.94rem] text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="font-mono-tech text-[0.62rem] font-medium tracking-[0.16em] text-[var(--fg-2)] uppercase">
                      Site Location &amp; Approx Size
                    </span>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Andheri West · 14ft × 4ft facade"
                      className="mt-1.5 w-full border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[0.94rem] text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono-tech text-[0.62rem] font-medium tracking-[0.16em] text-[var(--fg-2)] uppercase">
                      Project Notes (Optional)
                    </span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share deadline, indoor/outdoor, lighting preference..."
                      className="mt-1.5 w-full resize-none border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[0.94rem] text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </label>

                  <div className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="submit"
                      className="font-mono-tech btn-chamfer inline-flex cursor-pointer items-center justify-center gap-2 bg-[var(--accent-solid)] px-4 py-3 text-[0.7rem] font-semibold tracking-[0.14em] text-white uppercase"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send via WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSendEmail}
                      className="font-mono-tech inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-transparent px-4 py-3 text-[0.7rem] font-semibold tracking-[0.14em] text-[var(--fg)] uppercase transition-colors hover:bg-[var(--fg)] hover:text-[var(--bg)]"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send via Email</span>
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="directory"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] sm:grid-cols-[7.2rem_minmax(0,1fr)]">
                    <b className="font-mono-tech border-r border-[var(--line-strong)] p-4 text-[0.64rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                      Studio
                    </b>
                    <div className="flex items-center justify-between gap-4 p-4">
                      <span className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] leading-none font-black uppercase">
                        <span className="text-[var(--accent)]">JMD</span> Décor
                      </span>
                      <JmdLogo className="h-7 w-auto" decorative />
                    </div>
                  </div>

                  <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--line-strong)] sm:grid-cols-[7.2rem_minmax(0,1fr)]">
                    <b className="font-mono-tech border-r border-[var(--line-strong)] p-4 text-[0.64rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                      Address
                    </b>
                    <div className="p-4">
                      <address className="text-[0.94rem] leading-relaxed not-italic">
                        {SITE.addressLines.map((line, i) => (
                          <span key={line}>
                            {line}
                            {i < SITE.addressLines.length - 1 && <br />}
                          </span>
                        ))}
                      </address>
                      <a
                        href={SITE.mapsQuery}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-tech mt-2.5 inline-flex items-center gap-1.5 text-[0.66rem] font-medium tracking-[0.14em] text-[var(--accent)] uppercase hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Open in Google Maps
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--line-strong)] sm:grid-cols-[7.2rem_minmax(0,1fr)]">
                    <b className="font-mono-tech border-r border-[var(--line-strong)] p-4 text-[0.64rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                      Phone
                    </b>
                    <div className="flex flex-col gap-2.5 p-4">
                      {SITE.contacts.map((person) => (
                        <div key={person.phone} className="flex flex-wrap items-center justify-between gap-2">
                          <a
                            href={`tel:${person.tel}`}
                            className="font-mono-tech text-[0.94rem] font-medium transition-colors hover:text-[var(--accent)]"
                          >
                            {person.name} — {person.phone}
                          </a>
                          <CopyButton value={person.phone} onCopy={onCopy} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--line-strong)] sm:grid-cols-[7.2rem_minmax(0,1fr)]">
                    <b className="font-mono-tech border-r border-[var(--line-strong)] p-4 text-[0.64rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                      Email
                    </b>
                    <div className="flex flex-col gap-2.5 p-4">
                      {SITE.emails.map((email) => (
                        <div key={email} className="flex flex-wrap items-center justify-between gap-2">
                          <a
                            href={`mailto:${email}`}
                            className="font-mono-tech inline-flex items-center gap-1.5 text-[0.86rem] font-medium break-all transition-colors hover:text-[var(--accent)]"
                          >
                            <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                            {email}
                          </a>
                          <CopyButton value={email} onCopy={onCopy} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--line-strong)] sm:grid-cols-[7.2rem_minmax(0,1fr)]">
                    <b className="font-mono-tech border-r border-[var(--line-strong)] p-4 text-[0.64rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                      Social
                    </b>
                    <div className="flex items-center gap-3 p-4">
                      {SITE.social.youtube ? (
                        <a
                          href={SITE.social.youtube}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="YouTube"
                          className="grid h-9 w-9 place-items-center rounded-full border border-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                        >
                          <Youtube className="h-4 w-4" />
                        </a>
                      ) : (
                        <span
                          aria-label="YouTube (coming soon)"
                          className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-3)]"
                        >
                          <Youtube className="h-4 w-4" />
                        </span>
                      )}
                      {SITE.social.instagram ? (
                        <a
                          href={SITE.social.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Instagram"
                          className="grid h-9 w-9 place-items-center rounded-full border border-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                        >
                          <Instagram className="h-4 w-4" />
                        </a>
                      ) : (
                        <span
                          aria-label="Instagram (coming soon)"
                          className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-3)]"
                        >
                          <Instagram className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Bottom 3-column Studio Promise Strip */}
        <div className="mt-12 grid grid-cols-1 border border-[var(--line-strong)] bg-[var(--surface)] md:grid-cols-3">
          {[
            {
              icon: Clock,
              title: 'Same-Day Response',
              desc: 'Send your brief on WhatsApp or email and receive scope feedback the same business day.',
            },
            {
              icon: Wrench,
              title: 'Direct Workshop Pricing',
              desc: 'Fabricated in-house at Ashirwad Industrial Estate, Goregaon (W) — zero agency markups.',
            },
            {
              icon: ShieldCheck,
              title: 'Pan-India Execution',
              desc: 'On-site survey, fabrication, crated delivery, rigging & after-sales care across India.',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-start gap-4 p-6 ${
                  idx > 0 ? 'border-t border-[var(--line-strong)] md:border-t-0 md:border-l' : ''
                }`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center border border-[var(--line)] bg-[var(--bg-2)] text-[var(--accent)]">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-xl leading-none font-extrabold uppercase">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[0.88rem] leading-relaxed text-[var(--fg-2)]">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
