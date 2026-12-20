import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Cog, PenTool, Truck, Wrench } from 'lucide-react';
import { SERVICES, WHY_US, type ServiceItem } from '../data/site';
import { assetUrl } from '../utils/asset';

const SERVICE_ICONS: Record<ServiceItem['icon'], React.ComponentType<{ className?: string }>> = {
  pen: PenTool,
  cog: Cog,
  truck: Truck,
  wrench: Wrench,
};

const SERVICE_PREVIEWS: Record<
  ServiceItem['icon'],
  { img: string; caption: string; stat: string; statLabel: string }
> = {
  pen: {
    img: assetUrl('img/integrated.webp'),
    caption: 'Architectural elevation & illumination CAD planning',
    stat: '1:1',
    statLabel: 'Site survey precision',
  },
  cog: {
    img: assetUrl('img/welding.webp'),
    caption: 'In-house CNC routing, welding, acrylic & LED assembly',
    stat: '25+',
    statLabel: 'Years fabrication craft',
  },
  truck: {
    img: assetUrl('img/mrdiy.webp'),
    caption: 'Pan-India mall, retail & high-street facade rollouts',
    stat: '30+',
    statLabel: 'Featured brand sites',
  },
  wrench: {
    img: assetUrl('img/smartworks-rooftop.webp'),
    caption: 'Rapid electrical servicing, LED retrofits & upkeep',
    stat: '24/7',
    statLabel: 'Night-ready illumination',
  },
};

function ServiceRow({
  item,
  idx,
  isActive,
  onActivate,
}: {
  item: ServiceItem;
  idx: number;
  isActive: boolean;
  onActivate: () => void;
}) {
  const rowRef = useRef<HTMLLIElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start 88%', 'center 52%'],
  });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'],
  );
  const Icon = SERVICE_ICONS[item.icon];

  return (
    <li
      ref={rowRef}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={onActivate}
      className="group relative grid cursor-pointer grid-cols-[2.4rem_minmax(0,1fr)] gap-x-4 border-t border-[var(--plate-line)] py-7 sm:grid-cols-[3.2rem_minmax(0,1fr)] md:py-9"
    >
      {/* Scroll-driven neon top rule */}
      <motion.span
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="absolute top-[-1px] left-0 h-[2px] w-full origin-left bg-[var(--accent)]"
      />

      <span
        className={`font-mono-tech pt-2.5 text-[0.76rem] font-medium tracking-[0.14em] transition-colors ${
          isActive ? 'text-[#ff5a62]' : 'text-[var(--accent)]/60'
        }`}
      >
        {item.num}
      </span>

      <div className="min-w-0">
        <h3 className="font-display relative w-fit max-w-full pr-1 text-[clamp(2.6rem,5.8vw,5.4rem)] leading-[0.9] font-black uppercase transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2">
          <span className="text-stroke-plate block">{item.title}</span>
          <motion.span
            aria-hidden="true"
            style={{ clipPath }}
            className="pointer-events-none absolute top-0 left-0 whitespace-nowrap text-[var(--accent)] will-change-[clip-path]"
          >
            {item.title}
          </motion.span>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-0 whitespace-nowrap text-[var(--accent)] transition-opacity duration-300 ${
              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            {item.title}
          </span>
        </h3>

        <div className="mt-3.5 flex items-start gap-3.5">
          <span
            className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center border transition-colors ${
              isActive
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--plate-line)] bg-[var(--plate-2)] text-[var(--accent)]'
            }`}
          >
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="max-w-[50ch] text-[0.98rem] leading-relaxed text-[var(--plate-muted)]">
              {item.description}
            </p>
            <ul className="mt-3.5 flex flex-wrap gap-2">
              {item.highlights.map((chip) => (
                <li
                  key={chip}
                  className="font-mono-tech border border-[var(--plate-line)] bg-white/[0.03] px-2.5 py-1 text-[0.65rem] tracking-[0.12em] text-[var(--plate-fg)]/80 uppercase"
                >
                  {chip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="font-display pointer-events-none absolute right-0 bottom-2 hidden text-7xl font-black text-white/[0.03] select-none sm:block"
      >
        0{idx + 1}
      </span>
    </li>
  );
}

export function Services({ onOpenQuote }: { onOpenQuote: () => void }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeSvc = SERVICES[activeIdx] ?? SERVICES[0];
  const preview = SERVICE_PREVIEWS[activeSvc.icon];

  return (
    <section
      id="services"
      className="bg-[var(--plate)] py-[clamp(76px,10vw,148px)] text-[var(--plate-fg)]"
    >
      <div className="wrap">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ Services</span>
          <span className="h-px flex-1 bg-[var(--plate-line)]" />
        </p>

        <div className="grid grid-cols-1 items-start gap-[clamp(36px,5vw,76px)] lg:grid-cols-[minmax(0,1.42fr)_minmax(0,0.98fr)]">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mb-8 md:mb-10"
            >
              <h2 className="font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.92] font-extrabold uppercase text-balance">
                Concept to construction
              </h2>
              <p className="mt-3 max-w-[52ch] text-[0.98rem] text-[var(--plate-muted)]">
                Hover or tap any discipline to preview live field photography — turnkey execution
                under one roof.
              </p>
            </motion.div>

            <ol className="m-0 list-none p-0">
              {SERVICES.map((svc, idx) => (
                <ServiceRow
                  key={svc.num}
                  item={svc}
                  idx={idx}
                  isActive={idx === activeIdx}
                  onActivate={() => setActiveIdx(idx)}
                />
              ))}
            </ol>
          </div>

          {/* Sticky Interactive Visual Deck + Why Us Proof Card */}
          <aside aria-label="Service visual preview and capabilities" className="flex flex-col gap-6 lg:sticky lg:top-28">
            <div
              className="brk relative overflow-hidden border border-[var(--plate-line)] bg-[#0c090a] shadow-[0_32px_90px_-34px_rgba(0,0,0,0.72)]"
              style={{ '--bl': '20px' } as React.CSSProperties}
            >
              <div className="relative aspect-[16/11] w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeSvc.num}
                    src={preview.img}
                    alt={`${activeSvc.title} — ${preview.caption}`}
                    width={960}
                    height={660}
                    loading="lazy"
                    decoding="async"
                    initial={{ opacity: 0, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c090a]/92 via-[#0c090a]/20 to-transparent"
                />
                <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono-tech text-[0.6rem] tracking-[0.18em] text-[#ff5a62] uppercase">
                      {activeSvc.num} · {activeSvc.title}
                    </p>
                    <p className="mt-1 text-[0.86rem] leading-snug text-white/90">
                      {preview.caption}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-3xl leading-none font-black text-white">
                      {preview.stat}
                    </p>
                    <p className="font-mono-tech mt-0.5 text-[0.55rem] tracking-[0.12em] text-white/60 uppercase">
                      {preview.statLabel}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-[var(--plate-line)] bg-[var(--why)] p-6 text-white md:p-7">
              <div className="flex items-center justify-between border-b border-white/25 pb-3">
                <h3 className="font-display text-3xl leading-none font-black uppercase">
                  Why JMD?
                </h3>
                <span className="font-mono-tech text-[0.6rem] tracking-[0.18em] text-white/80 uppercase">
                  Built for longevity
                </span>
              </div>

              <ul className="mt-4 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-2">
                {WHY_US.map((reason) => (
                  <li
                    key={reason}
                    className="flex items-start gap-2.5 text-[0.88rem] leading-snug font-semibold"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-white"
                      style={{ boxShadow: '0 0 10px rgba(255,255,255,0.85)' }}
                    />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={onOpenQuote}
                data-cursor="QUOTE"
                className="font-mono-tech btn-chamfer mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-white px-5 py-3.5 text-[0.72rem] font-semibold tracking-[0.16em] text-[#171213] uppercase shadow-lg"
              >
                <span>Discuss your project</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
