import { useEffect, useState } from 'react';

const OBSERVED_IDS = ['top', 'about', 'clients', 'services', 'process', 'showcase', 'contact'];

export function useActiveSection() {
  const [active, setActive] = useState<string>('top');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const ratios = new Map<string, number>();
    const observed = new Set<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = 'top';
        let bestScore = -1;
        for (const id of OBSERVED_IDS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const r = ratios.get(id) ?? 0;
          if (r > bestScore && r > 0) {
            bestScore = r;
            bestId = id;
          }
        }
        if (bestScore > 0) {
          setActive(bestId);
        }
      },
      {
        rootMargin: '-28% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.9],
      },
    );

    const scan = () => {
      for (const id of OBSERVED_IDS) {
        const el = document.getElementById(id);
        if (el && !observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      }
    };

    scan();
    const main = document.querySelector('main');
    const mo = main && 'MutationObserver' in window ? new MutationObserver(scan) : null;
    if (mo && main) {
      mo.observe(main, { childList: true, subtree: true });
    }

    return () => {
      mo?.disconnect();
      observer.disconnect();
    };
  }, []);

  return active;
}
