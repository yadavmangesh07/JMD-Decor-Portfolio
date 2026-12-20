import { useEffect, useState } from 'react';

const OBSERVED_IDS = ['top', 'about', 'clients', 'services', 'process', 'showcase', 'contact'];

export function useActiveSection() {
  const [active, setActive] = useState<string>('top');

  useEffect(() => {
    const elements = OBSERVED_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (!elements.length || !('IntersectionObserver' in window)) return;

    const ratios = new Map<string, number>();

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

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return active;
}
