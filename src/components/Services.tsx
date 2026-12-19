import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Cog, PenTool, Truck, Wrench } from 'lucide-react';
import { SERVICES, WHY_US, type ServiceItem } from '../data/site';

const SERVICE_ICONS: Record<ServiceItem['icon'], React.ComponentType<{ className?: string }>> = {
  pen: PenTool,
  cog: Cog,
  truck: Truck,
  wrench: Wrench,
};

function ServiceRow({ item, idx }: { item: ServiceItem; idx: number }) {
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
      className="group relative grid grid-cols-[2.4rem_minmax(0,1fr)] gap-x-4 border-t border-[var(--plate-line)] py-7 sm:grid-cols-[3.2rem_minmax(0,1fr)] md:py-9"
    >
      {/* Scroll-driven neon top rule */}
      <motion.span
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="absolute top-[-1px] left-0 h-[2px] w-full origin-left bg-[var(--accent)]"
      />

      <span className="font-mono-tech pt-2.5 text-[0.76rem] font-medium tracking-[0.14em] text-[var(--accent)]">
        {item.num}
      </span>

      <div className="min-w-0">
        {/* Scroll-filled GPU clip-path heading with smooth hover full-fill */}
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
            className="pointer-events-none absolute top-0 left-0 whitespace-nowrap text-[var(--accent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          >
            {item.title}
          </span>
        </h3>

        <div className="mt-3.5 flex items-start gap-3.5">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center border border-[var(--plate-line)] bg-[var(--plate-2)] text-[var(--accent)]">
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

      {/* Subtle ambient index watermark */}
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

        <div className="grid grid-cols-1 items-start gap-[clamp(36px,5vw,76px)] lg:grid-cols-[minmax(0,1.48fr)_minmax(0,0.92fr)]">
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
                Scroll through our turnkey workflow — from structural drawings to multi-site rollout
                and ongoing upkeep.
              </p>
            </motion.div>

            <ol className="m-0 list-none p-0">
              {SERVICES.map((svc, idx) => (
                <ServiceRow key={svc.num} item={svc} idx={idx} />
              ))}
            </ol>
          </div>

          <aside aria-label="Why choose JMD Décor" className="lg:sticky lg:top-28">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="brk relative isolate overflow-visible bg-[var(--why)] p-7 text-white md:p-9"
              style={{ '--bl': '24px' } as React.CSSProperties}
            >
              <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-55 mix-blend-multiply"
                  style={{ backgroundImage: 'url(/img/welding.webp)' }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.16), transparent 45%, rgba(0,0,0,0.28) 100%)',
                  }}
                />
              </div>

              <p className="font-mono-tech text-[0.68rem] tracking-[0.2em] text-white/80 uppercase">
                Built for longevity
              </p>
              <h3 className="font-display mt-1.5 inline-block border-b-[3px] border-white pb-1 text-[clamp(2.4rem,4vw,3.4rem)] leading-none font-black uppercase">
                Why us?
              </h3>

              <ul className="mt-6 list-none p-0">
                {WHY_US.map((reason) => (
                  <li
                    key={reason}
                    className="flex items-start gap-3.5 border-t border-white/25 py-3.5 text-[1.02rem] leading-snug font-semibold"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-white"
                      style={{
                        boxShadow: '0 0 0 3px rgba(255,255,255,0.24), 0 0 12px rgba(255,255,255,0.9)',
                      }}
                    />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={onOpenQuote}
                className="font-mono-tech btn-chamfer mt-6 w-full cursor-pointer bg-white px-5 py-3.5 text-[0.74rem] font-semibold tracking-[0.16em] text-[#171213] uppercase shadow-lg"
              >
                Discuss your project
              </button>
            </motion.div>
          </aside>
        </div>
      </div>
    </section>
  );
}
