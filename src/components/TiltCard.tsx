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

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !outerRef.current || !innerRef.current) return;
    const rect = outerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;

    innerRef.current.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)';
    innerRef.current.style.transform = `perspective(1050px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;

    if (glare && glareRef.current) {
      glareRef.current.style.opacity = '1';
      glareRef.current.style.background = `radial-gradient(280px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.16), transparent 68%)`;
    }
  };

  const handleLeave = () => {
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
