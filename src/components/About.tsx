import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { ClipboardCheck, LayoutGrid, Store, Wrench } from 'lucide-react';
import { CAPABILITIES, SITE, type CapabilityItem } from '../data/site';
import { assetUrl } from '../utils/asset';
import { TiltCard } from './TiltCard';

const ICON_MAP: Record<CapabilityItem['icon'], React.ComponentType<{ className?: string }>> = {
  grid: LayoutGrid,
  store: Store,
  clipboard: ClipboardCheck,
  wrench: Wrench,
};

function AnimatedCounter({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [count, setCount] = useState(target);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!inView || startedRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCount(target);
      return;
    }
    startedRef.current = true;
    const start = performance.now();
    const duration = 1200;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setCount(Math.round(target * eased));
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
    </span>
  );
}

export function About() {
  const photoRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: photoRef,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section id="about" className="py-[clamp(76px,10vw,148px)]">
      <div className="wrap">
        <p className="font-mono-tech mb-7 flex items-center gap-3 text-[0.76rem] font-medium tracking-[0.2em] text-[var(--accent)] uppercase">
          <span>/ About us</span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </p>

        <div className="grid grid-cols-1 items-center gap-[clamp(32px,5vw,76px)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.92] font-extrabold uppercase text-balance">
              Making a piece of art, one sign at a time
            </h2>

            <p className="mt-6 max-w-[54ch] text-[clamp(1.02rem,1.35vw,1.15rem)] leading-relaxed text-[var(--fg-2)]">
              <strong className="font-semibold text-[var(--accent)]">JMD</strong>{' '}
              <strong className="font-semibold text-[var(--fg)]">Décor</strong> is an architectural
              signage company located in Goregaon, Mumbai. We have the tools and innovation to make
              custom signs that fit the needs of your company. No detail is too small when it comes
              to appropriate signage — we want every aspect of your business’ identification to be
              exact.
            </p>

            <div className="brk mt-8 inline-flex items-center gap-5 bg-[var(--slate)] px-6 py-4 text-white" style={{ '--bl': '16px' } as React.CSSProperties}>
              <span
                className="font-display min-w-[1.5ch] text-[clamp(3.6rem,6.6vw,5.4rem)] leading-[0.86] font-black"
                style={{ textShadow: '0 0 0.12em var(--accent), 0 0 0.42em var(--glow)' }}
              >
                <AnimatedCounter target={SITE.years} />
              </span>
              <div>
                <p className="font-mono-tech text-[0.74rem] leading-[1.45] font-medium tracking-[0.16em] uppercase">
                  Years of
                  <br />
                  building brands
                </p>
                <p className="font-mono-tech mt-1 text-[0.64rem] tracking-[0.14em] text-white/60 uppercase">
                  Est. Mumbai workshop
                </p>
              </div>
            </div>
          </motion.div>

          <motion.figure
            ref={photoRef}
            initial={{ opacity: 0, clipPath: 'inset(10% 0 0 0)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0% 0 0 0)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="brk m-0"
            style={{ '--bl': '24px' } as React.CSSProperties}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-2)]">
              <motion.img
                src={assetUrl('img/about.webp')}
                alt="Red-lit fabricated metal letters on the JMD Décor workshop bench"
                width={1400}
                height={1050}
                loading="lazy"
                decoding="async"
                style={{ y: imgY }}
                className="absolute top-[-7%] left-0 h-[114%] w-full object-cover will-change-transform"
              />
            </div>
            <figcaption className="font-mono-tech mt-3 flex items-center justify-between text-[0.68rem] tracking-[0.14em] text-[var(--fg-2)] uppercase">
              <span>Channel letter fabrication</span>
              <span>In-house workshop</span>
            </figcaption>
          </motion.figure>
        </div>

        {/* Capabilities grid */}
        <div className="mt-[clamp(48px,7vw,92px)] grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = ICON_MAP[cap.icon];
            return (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <TiltCard maxTilt={5} className="h-full">
                  <article
                    className="brk group flex h-full flex-col border border-[var(--line)] bg-[var(--surface)] p-6 transition-colors duration-300 hover:border-[var(--accent)]/60"
                    style={{ '--bl': '12px' } as React.CSSProperties}
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center bg-[var(--bg-2)] text-[var(--accent)] transition-colors duration-300 group-hover:bg-[var(--accent)] group-hover:text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono-tech text-[0.66rem] tracking-[0.16em] text-[var(--fg-3)]">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display mt-5 text-[1.75rem] leading-[1] font-extrabold tracking-[0.01em] uppercase">
                      {cap.title}
                    </h3>
                    <p className="mt-2.5 text-[0.94rem] leading-relaxed text-[var(--fg-2)]">
                      {cap.description}
                    </p>
                  </article>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
