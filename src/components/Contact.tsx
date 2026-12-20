import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Youtube,
} from 'lucide-react';
import { useState } from 'react';
import { SITE } from '../data/site';
import { JmdLogo } from './JmdLogo';

interface ContactProps {
  onCopy: (text: string) => void;
  onOpenQuote: () => void;
}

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
      className="font-mono-tech inline-flex cursor-pointer items-center gap-1 border border-[var(--line)] px-2.5 py-1 text-[0.64rem] tracking-[0.14em] text-[var(--fg-2)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

export function Contact({ onCopy, onOpenQuote }: ContactProps) {
  return (
    <section id="contact" className="bg-[var(--bg-2)] pb-[clamp(76px,10vw,148px)]">
      {/* Bold black-framed industrial stencil closing banner */}
      <div className="border-y-[4px] border-[#110d0e] bg-[#110d0e] py-[5px]">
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
          className="mq-group cursor-pointer overflow-hidden border-y-2 border-[#110d0e] bg-[#c81822] py-5 text-white transition-colors hover:bg-[#b5141e] md:py-7"
        >
          <div className="flex w-max mq-track-left will-change-transform" style={{ '--mq-dur': '26s' } as React.CSSProperties}>
            {[0, 1].map((dup) => (
              <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 items-center">
                {[0, 1, 2, 3].map((k) => (
                  <div key={`${dup}-${k}`} className="flex items-center">
                    <span className="font-display banner-stencil-text px-6 text-[clamp(2.4rem,5.8vw,5rem)] leading-none font-black uppercase whitespace-nowrap md:px-10">
                      Ready to light up your brand?
                    </span>
                    <span className="h-3.5 w-3.5 shrink-0 rotate-45 border-2 border-[#110d0e] bg-white" />
                    <span className="font-mono-tech mx-6 border-2 border-[#110d0e] bg-[#110d0e] px-3.5 py-1.5 text-[0.72rem] font-semibold tracking-[0.2em] text-white uppercase whitespace-nowrap">
                      Get a quote
                    </span>
                    <span className="h-3.5 w-3.5 shrink-0 rotate-45 border-2 border-[#110d0e] bg-white" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap pt-[clamp(64px,8vw,116px)]">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ Contact us</span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </p>

        <div className="grid grid-cols-1 items-center gap-[clamp(32px,5vw,76px)] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.92] font-extrabold uppercase text-balance">
              We want your feedback!
            </h2>
            <p className="mt-5 max-w-[46ch] text-[clamp(1.02rem,1.35vw,1.15rem)] leading-relaxed text-[var(--fg-2)]">
              Contact us if you have questions or comments regarding your custom signs. Reach our
              studio directly by phone, WhatsApp, email, or a quick project brief.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenQuote}
                className="font-mono-tech btn-chamfer group inline-flex cursor-pointer items-center gap-2 bg-[var(--accent)] px-6 py-3.5 text-[0.74rem] font-medium tracking-[0.14em] text-white uppercase shadow-[0_14px_34px_-12px_var(--glow)]"
              >
                <span>Build a quote</span>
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

              <a
                href={`tel:${SITE.contacts[0].tel}`}
                className="font-mono-tech inline-flex items-center gap-2 border border-[var(--line-strong)] bg-[var(--surface)] px-5 py-3 text-[0.74rem] font-medium tracking-[0.14em] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Phone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                Call {SITE.contacts[0].phone}
              </a>
            </div>
          </motion.div>

          {/* Architectural title-block table */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="brk min-w-0 border-2 border-[var(--fg)] bg-[var(--surface)]"
            style={{ '--bl': '22px' } as React.CSSProperties}
          >
            <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] sm:grid-cols-[7.5rem_minmax(0,1fr)]">
              <b className="font-mono-tech border-r border-[var(--fg)] p-4 text-[0.65rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                Studio
              </b>
              <div className="flex items-center justify-between gap-4 p-4">
                <span className="font-display text-[clamp(2rem,3.8vw,2.8rem)] leading-none font-black uppercase">
                  <span className="text-[var(--accent)]">JMD</span> Décor
                </span>
                <JmdLogo className="h-8 w-auto" decorative />
              </div>
            </div>

            <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--fg)] sm:grid-cols-[7.5rem_minmax(0,1fr)]">
              <b className="font-mono-tech border-r border-[var(--fg)] p-4 text-[0.65rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                Address
              </b>
              <div className="p-4">
                <address className="leading-relaxed not-italic">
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
                  className="font-mono-tech mt-2.5 inline-flex items-center gap-1.5 text-[0.68rem] font-medium tracking-[0.14em] text-[var(--accent)] uppercase hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--fg)] sm:grid-cols-[7.5rem_minmax(0,1fr)]">
              <b className="font-mono-tech border-r border-[var(--fg)] p-4 text-[0.65rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                Phone
              </b>
              <div className="flex flex-col gap-2.5 p-4">
                {SITE.contacts.map((person) => (
                  <div
                    key={person.phone}
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <a
                      href={`tel:${person.tel}`}
                      className="font-mono-tech text-[clamp(0.95rem,1.45vw,1.1rem)] font-medium transition-colors hover:text-[var(--accent)]"
                    >
                      {person.name} — {person.phone}
                    </a>
                    <CopyButton value={person.phone} onCopy={onCopy} />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--fg)] sm:grid-cols-[7.5rem_minmax(0,1fr)]">
              <b className="font-mono-tech border-r border-[var(--fg)] p-4 text-[0.65rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                Email
              </b>
              <div className="flex flex-col gap-2.5 p-4">
                {SITE.emails.map((email) => (
                  <div key={email} className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={`mailto:${email}`}
                      className="font-mono-tech inline-flex items-center gap-1.5 text-[clamp(0.88rem,1.35vw,1.02rem)] font-medium break-all transition-colors hover:text-[var(--accent)]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      {email}
                    </a>
                    <CopyButton value={email} onCopy={onCopy} />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-[5.6rem_minmax(0,1fr)] border-t border-[var(--fg)] sm:grid-cols-[7.5rem_minmax(0,1fr)]">
              <b className="font-mono-tech border-r border-[var(--fg)] p-4 text-[0.65rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase">
                Social
              </b>
              <div className="flex items-center gap-3 p-4">
                {SITE.social.youtube ? (
                  <a
                    href={SITE.social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="grid h-10 w-10 place-items-center rounded-full border border-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                  >
                    <Youtube className="h-4.5 w-4.5" />
                  </a>
                ) : (
                  <span
                    aria-label="YouTube (coming soon)"
                    title="Add YouTube URL in src/data/site.ts"
                    className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-3)]"
                  >
                    <Youtube className="h-4.5 w-4.5" />
                  </span>
                )}

                {SITE.social.instagram ? (
                  <a
                    href={SITE.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="grid h-10 w-10 place-items-center rounded-full border border-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                  >
                    <Instagram className="h-4.5 w-4.5" />
                  </a>
                ) : (
                  <span
                    aria-label="Instagram (coming soon)"
                    title="Add Instagram URL in src/data/site.ts"
                    className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] text-[var(--fg-3)]"
                  >
                    <Instagram className="h-4.5 w-4.5" />
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
