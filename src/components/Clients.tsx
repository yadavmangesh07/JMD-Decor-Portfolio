import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SHOWCASE_ITEMS, type ShowcaseItem } from '../data/site';
import { BrandLogoMark } from './BrandMarks';

interface BrandEntry {
  name: string;
  sector: string;
  logoUrl?: string;
  /** True for dark monochrome SVGs that should invert cleanly in dark mode */
  mono?: boolean;
  showcaseId?: string;
}

const BRANDS: BrandEntry[] = [
  {
    name: 'Nykaa Luxe',
    sector: 'Luxury Beauty',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Nykaa_New_Logo.svg',
    showcaseId: 'nykaa-luxe',
  },
  {
    name: 'Godrej Nature’s Basket',
    sector: 'Gourmet Retail',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/97/Godrej_Logo.svg',
    showcaseId: 'godrej',
  },
  {
    name: 'Mango',
    sector: 'Fashion Retail',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1c/Logo_of_Mango_(new).svg',
    mono: true,
    showcaseId: 'mango',
  },
  {
    name: 'GAP',
    sector: 'Global Apparel',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Gap_logo.svg',
    showcaseId: 'gap',
  },
  {
    name: 'NEXT',
    sector: 'Fashion Storefront',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/81/Next_logo.svg',
    mono: true,
    showcaseId: 'next-storefront',
  },
  {
    name: 'Nautica',
    sector: 'Lifestyle Apparel',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c0/Nautica-logo.svg',
    mono: true,
    showcaseId: 'nautica',
  },
  {
    name: 'MR. D.I.Y.',
    sector: 'Home & Hardware',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/MR.DIY_logo.png',
    showcaseId: 'mrdiy',
  },
  {
    name: 'LUSH',
    sector: 'Fresh Cosmetics',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Lush_logo.svg',
    mono: true,
    showcaseId: 'lush',
  },
  {
    name: 'Palmonas',
    sector: 'Demi-Fine Jewellery',
    showcaseId: 'palmonas-fascia',
  },
  {
    name: 'Smartworks',
    sector: 'Corporate Workspace',
    showcaseId: 'smartworks-rooftop',
  },
  {
    name: 'Wonderchef',
    sector: 'Kitchen Appliances',
    showcaseId: 'lightbox',
  },
  {
    name: 'Ballantine’s',
    sector: 'Spirits & Lounges',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Ballantine%27s_logo.svg',
    mono: true,
    showcaseId: 'ballantines',
  },
  {
    name: 'Hypercity',
    sector: 'Hypermarket',
    showcaseId: 'hypercity',
  },
  {
    name: 'Big Bazaar',
    sector: 'Retail Chain',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Big_Bazaar_Logo.svg',
    showcaseId: 'bigbazaar',
  },
  {
    name: 'Brand Factory',
    sector: 'Fashion Outlet',
    showcaseId: 'brandfactory',
  },
  {
    name: 'Only Vimal',
    sector: 'Heritage Menswear',
    showcaseId: 'vimal',
  },
];

interface ClientsProps {
  onSelectItem: (item: ShowcaseItem, visibleItems: ShowcaseItem[]) => void;
}

function BrandItem({
  brand,
  idx,
  onSelect,
}: {
  brand: BrandEntry;
  idx: number;
  onSelect: (entry: BrandEntry) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const showOfficialImg = Boolean(brand.logoUrl) && !imgFailed;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(brand)}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.4, delay: (idx % 4) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      data-cursor="VIEW"
      className="group relative flex cursor-pointer flex-col items-center justify-center px-4 py-8 text-center transition-colors sm:py-10"
    >
      {/* Floating official SVG logo directly on open canvas (NO boxes!) */}
      <div className="flex h-12 w-full max-w-[164px] items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-[1.06]">
        {showOfficialImg ? (
          <img
            src={brand.logoUrl}
            alt={`${brand.name} logo`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`max-h-10 w-auto max-w-full object-contain ${
              brand.mono ? 'brand-logo-mono' : 'brand-logo-color'
            }`}
          />
        ) : (
          <div className="opacity-85 transition-opacity group-hover:opacity-100">
            <BrandLogoMark name={brand.name} />
          </div>
        )}
      </div>

      {/* Crisp minimal name + sector underneath */}
      <span className="mt-4 inline-flex items-center gap-1.5 font-mono-tech text-[0.68rem] font-medium tracking-[0.14em] text-[var(--fg)] uppercase transition-colors group-hover:text-[var(--accent)]">
        {brand.name}
        <ArrowUpRight
          className="h-3 w-3 opacity-0 transition-all duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
          aria-hidden="true"
        />
      </span>
      <span className="mt-1 font-mono-tech text-[0.58rem] tracking-[0.14em] text-[var(--fg-3)] uppercase">
        {brand.sector}
      </span>

      {/* Razor-thin bottom hairline that illuminates crimson on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-6 bottom-0 left-6 h-px bg-[var(--line)] transition-colors duration-300 group-hover:bg-[var(--accent)]"
      />
    </motion.button>
  );
}

export function Clients({ onSelectItem }: ClientsProps) {
  const handleBrandClick = (entry: BrandEntry) => {
    if (!entry.showcaseId) return;
    const match = SHOWCASE_ITEMS.find((item) => item.id === entry.showcaseId);
    if (match) onSelectItem(match, SHOWCASE_ITEMS);
  };

  return (
    <section
      id="clients"
      aria-label="Brands we have worked for"
      className="bg-[var(--bg)] py-[clamp(76px,10vw,136px)]"
    >
      <div className="wrap">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ Clients</span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </p>

        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-display text-[clamp(2.5rem,5.8vw,5rem)] leading-[0.92] font-extrabold uppercase text-balance">
              Brands we’ve built for
            </h2>
          </motion.div>
          <p className="max-w-[46ch] text-[0.98rem] text-[var(--fg-2)] lg:justify-self-end lg:text-right">
            Trusted by leading retail chains, luxury houses, corporate workspaces, and hospitality
            venues across Mumbai &amp; India. Tap any brand to inspect its completed signage.
          </p>
        </div>

        {/* Clean Open-Canvas Editorial Logo Showcase (zero boxed grid look!) */}
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
          {BRANDS.map((brand, idx) => (
            <BrandItem
              key={brand.name}
              brand={brand}
              idx={idx}
              onSelect={handleBrandClick}
            />
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[0.66rem] tracking-[0.16em] text-[var(--fg-2)] uppercase">
          <span>{BRANDS.length}+ Featured Brand Partnerships</span>
          <span className="text-[var(--accent)]">Retail · Luxury · Corporate · Hospitality</span>
        </div>
      </div>
    </section>
  );
}
