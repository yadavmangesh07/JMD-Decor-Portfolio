import { ArrowUp } from 'lucide-react';
import { SITE } from '../data/site';
import { JmdLogo } from './JmdLogo';

interface FooterProps {
  onNavigateTop: () => void;
}

export function Footer({ onNavigateTop }: FooterProps) {
  return (
    <footer className="bg-[var(--plate)] py-10 pb-14 text-[var(--plate-fg)] md:py-14 md:pb-16">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <div className="flex items-center gap-4">
          <JmdLogo className="h-10 w-auto md:h-11" onDark />
          <p className="font-mono-tech hidden items-center gap-2.5 text-[0.72rem] font-semibold tracking-[0.16em] text-[#ff5a62] uppercase sm:flex">
            {SITE.categories.map((cat, idx) => (
              <span key={cat} className="flex items-center gap-2.5">
                {idx > 0 && <span className="h-3 w-px bg-[#ff5a62]/70" aria-hidden="true" />}
                {cat}
              </span>
            ))}
          </p>
        </div>

        <small className="font-mono-tech text-[0.7rem] tracking-[0.12em] text-[var(--plate-muted)] uppercase">
          © {new Date().getFullYear()} {SITE.brand} · Goregaon, Mumbai
        </small>

        <button
          type="button"
          onClick={onNavigateTop}
          className="font-mono-tech inline-flex cursor-pointer items-center gap-2 border border-[var(--plate-line)] px-4 py-2.5 text-[0.7rem] font-medium tracking-[0.16em] text-[var(--plate-fg)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[#ff5a62]"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
