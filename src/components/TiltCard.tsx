import { useRef } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  style?: React.CSSProperties;
}

/**
 * Hardware-accelerated 3D perspective tilt card with dynamic specular glare
 * tracking the pointer at 60fps via direct CSS transform updates (zero React re-renders).
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 6.5,
  glare = true,
  style,
}: TiltCardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef(0);
  const ptRef = useRef<{ x: number; y: number } | null>(null);

  const handleEnter = () => {
    if (outerRef.current) rectRef.current = outerRef.current.getBoundingClientRect();
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !outerRef.current || !innerRef.current) return;
    ptRef.current = { x: e.clientX, y: e.clientY };
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const outer = outerRef.current;
      const inner = innerRef.current;
      const pt = ptRef.current;
      if (!outer || !inner || !pt) return;
      const rect = rectRef.current ?? outer.getBoundingClientRect();
      rectRef.current = rect;
      const px = (pt.x - rect.left) / Math.max(1, rect.width);
      const py = (pt.y - rect.top) / Math.max(1, rect.height);
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;

      inner.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)';
      inner.style.transform = `perspective(1050px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;

      if (glare && glareRef.current) {
        glareRef.current.style.opacity = '1';
        glareRef.current.style.background = `radial-gradient(280px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.16), transparent 68%)`;
      }
    });
  };

  const handleLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    rectRef.current = null;
    if (innerRef.current) {
      innerRef.current.style.transition = 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)';
      innerRef.current.style.transform = 'perspective(1050px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
    if (glare && glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={outerRef}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative ${className}`}
      style={style}
    >
      <div ref={innerRef} className="relative h-full w-full will-change-transform">
        {children}
        {glare && (
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
          />
        )}
      </div>
    </div>
  );
}
