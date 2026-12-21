import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { CLIENT_BRANDS } from '../data/site';

const ROW_ONE = ['ACP', 'Signage', 'Fabrication', 'Printing'];
const ROW_TWO = ['Design', 'Manufacturing', 'Installation', 'Maintenance'];

export function Marquee() {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 48,
    stiffness: 380,
  });
  const skewX = useTransform(smoothVelocity, [-1800, 1800], [-6, 6]);
  const skewXRev = useTransform(smoothVelocity, [-1800, 1800], [4.5, -4.5]);

  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { rootMargin: '120px 0px' },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      aria-label="Capabilities and brands"
      className={`mq-group overflow-hidden border-y border-[var(--line)] bg-[var(--bg-2)] py-5 md:py-7 ${
        inView ? '' : 'mq-paused'
      }`}
    >
      {/* Row 1 with scroll-velocity kinetic skew */}
      <motion.div style={{ skewX }} className="will-change-transform">
        <div className="flex w-max mq-track-left will-change-transform" style={{ '--mq-dur': '26s' } as React.CSSProperties}>
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 items-center">
              {[...ROW_ONE, ...ROW_ONE].map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center">
                  <span
                    className={`font-display px-5 text-[clamp(2.8rem,7.2vw,6.2rem)] leading-none font-black uppercase whitespace-nowrap md:px-9 ${
                      idx % 2 === 1 ? 'text-stroke-fg' : 'text-[var(--fg)]'
                    }`}
                  >
                    {item}
                  </span>
                  <span
                    className="h-3 w-3 shrink-0 rotate-45 bg-[var(--accent)]"
                    style={{ boxShadow: '0 0 12px var(--glow)' }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Row 2 with opposing kinetic skew */}
      <motion.div style={{ skewX: skewXRev }} className="will-change-transform">
        <div
          aria-hidden="true"
          className="mt-2 flex w-max mq-track-right will-change-transform"
          style={{ '--mq-dur': '34s' } as React.CSSProperties}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {[...ROW_TWO, ...ROW_TWO].map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center">
                  <span className="font-display px-5 text-[clamp(1.5rem,3vw,2.6rem)] leading-none font-extrabold tracking-wide text-[var(--fg-2)] uppercase whitespace-nowrap md:px-8">
                    {item}
                  </span>
                  <span className="h-2 w-2 shrink-0 rotate-45 bg-[var(--accent)]/80" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Real brands featured in showcase */}
      <div className="mt-5 border-t border-[var(--line)] pt-4">
        <div
          className="flex w-max mq-track-left will-change-transform"
          style={{ '--mq-dur': '48s' } as React.CSSProperties}
        >
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 items-center">
              {CLIENT_BRANDS.map((brand) => (
                <span
                  key={`${dup}-${brand}`}
                  className="font-mono-tech flex items-center gap-6 pr-6 text-[0.7rem] font-medium tracking-[0.18em] text-[var(--fg-2)] uppercase whitespace-nowrap"
                >
                  <span>{brand}</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--accent)]/70" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
