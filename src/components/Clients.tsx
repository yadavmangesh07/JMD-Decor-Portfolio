import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SHOWCASE_ITEMS, type ShowcaseItem } from '../data/site';
import { BrandLogoMark } from './BrandMarks';

interface BrandEntry {
  name: string;
  sector: string;
  showcaseId?: string;
}

const BRANDS: BrandEntry[] = [
  { name: 'Nykaa Luxe', sector: 'Luxury Beauty', showcaseId: 'nykaa-luxe' },
  { name: 'Godrej Nature’s Basket', sector: 'Gourmet Retail', showcaseId: 'godrej' },
  { name: 'Mango', sector: 'Fashion Retail', showcaseId: 'mango' },
  { name: 'GAP', sector: 'Global Apparel', showcaseId: 'gap' },
  { name: 'NEXT', sector: 'Fashion Storefront', showcaseId: 'next-storefront' },
  { name: 'Nautica', sector: 'Lifestyle Apparel', showcaseId: 'nautica' },
  { name: 'MR. D.I.Y.', sector: 'Home & Hardware', showcaseId: 'mrdiy' },
  { name: 'LUSH', sector: 'Fresh Cosmetics', showcaseId: 'lush' },
  { name: 'Palmonas', sector: 'Demi-Fine Jewellery', showcaseId: 'palmonas-fascia' },
  { name: 'Smartworks', sector: 'Corporate Workspace', showcaseId: 'smartworks-rooftop' },
  { name: 'Wonderchef', sector: 'Kitchen Appliances', showcaseId: 'lightbox' },
  { name: 'Ballantine’s', sector: 'Spirits & Lounges', showcaseId: 'ballantines' },
  { name: 'Hypercity', sector: 'Hypermarket', showcaseId: 'hypercity' },
  { name: 'Big Bazaar', sector: 'Retail Chain', showcaseId: 'bigbazaar' },
  { name: 'Brand Factory', sector: 'Fashion Outlet', showcaseId: 'brandfactory' },
  { name: 'Only Vimal', sector: 'Heritage Menswear', showcaseId: 'vimal' },
];

interface ClientsProps {
  onSelectItem: (item: ShowcaseItem, visibleItems: ShowcaseItem[]) => void;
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
      className="border-y border-[var(--line)] bg-[var(--bg)] py-[clamp(68px,9vw,124px)]"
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
            venues across Mumbai &amp; India. Tap any brand to view its completed signage.
          </p>
        </div>

        {/* Architectural Framed Brand Plaque Grid with Logos + Clear Names */}
        <div className="mt-12 grid grid-cols-2 border-t border-l border-[var(--line-strong)] sm:grid-cols-3 lg:grid-cols-4">
          {BRANDS.map((brand, idx) => {
            const match = brand.showcaseId
              ? SHOWCASE_ITEMS.find((item) => item.id === brand.showcaseId)
              : undefined;

            return (
              <motion.button
                key={brand.name}
                type="button"
                onClick={() => handleBrandClick(brand)}
                disabled={!match}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, delay: (idx % 4) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                data-cursor={match ? 'VIEW' : undefined}
                className="group relative flex min-h-[160px] cursor-pointer flex-col justify-between border-r border-b border-[var(--line-strong)] bg-[var(--surface)] p-5 text-left transition-colors duration-250 hover:bg-[var(--plate)] hover:text-[#f5eeee] disabled:cursor-default sm:min-h-[178px] sm:p-6"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono-tech text-[0.58rem] tracking-[0.14em] text-[var(--fg-3)] uppercase transition-colors group-hover:text-white/55">
                    {String(idx + 1).padStart(2, '0')} · {brand.sector}
                  </span>
                  {match && (
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--accent)] opacity-55 transition-all duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Crisp Brand Logo Mark */}
                <div className="my-3 flex min-h-[44px] items-center justify-center rounded-sm bg-[var(--bg-2)]/65 px-3 py-2 transition-colors group-hover:bg-white/10">
                  <BrandLogoMark name={brand.name} />
                </div>

                {/* Always-visible Brand Name */}
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-[1.22rem] leading-none font-bold tracking-[0.02em] uppercase">
                    {brand.name}
                  </p>
                  <span className="h-[2px] w-4 shrink-0 bg-[var(--accent)] transition-all duration-300 group-hover:w-8" />
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[0.66rem] tracking-[0.16em] text-[var(--fg-2)] uppercase">
          <span>{BRANDS.length}+ Featured Brand Partnerships</span>
          <span className="text-[var(--accent)]">Retail · Luxury · Corporate · Hospitality</span>
        </div>
      </div>
    </section>
  );
}
