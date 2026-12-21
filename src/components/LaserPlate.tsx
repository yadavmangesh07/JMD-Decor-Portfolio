import { useEffect, useId, useRef, useState } from 'react';
import { Layers, RotateCcw } from 'lucide-react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const CUT_PATH = 'M44 20H476L500 44V356L476 380H44L20 356V44Z';

/**
 * Original JMD Décor ACP laser-cut hero plate enhanced with true hardware-accelerated
 * 3D perspective depth: live pointer tilt, drag-to-orbit, dynamic specular sheen, and
 * 4 physically separated translateZ layers (ACP slab, frame & studs, laser & sparks,
 * and floating official JMD logo face). Zero WebGL overhead — instant paint & 60–120fps.
 */
export function LaserPlate() {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const plateRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const restartRef = useRef<(() => void) | null>(null);
  const explodedRef = useRef(false);
  const [exploded, setExploded] = useState(false);

  const maskId = `plate-d-mask-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  // Smooth 3D pointer tilt + drag-to-orbit controller (zero React re-renders)
  useEffect(() => {
    const outer = outerRef.current;
    const rig = rigRef.current;
    const glare = glareRef.current;
    if (!outer || !rig) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rx = 0;
    let ry = 0;
    let trx = 0;
    let try_ = 0;
    let dragging = false;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let baseRx = 0;
    let baseRy = 0;
    let movedDist = 0;
    let rafId = 0;
    let animating = false;
    let gx = 50;
    let gy = 50;
    let gOp = 0;

    const applyTransform = () => {
      rig.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (glare) {
        glare.style.opacity = gOp.toFixed(3);
        glare.style.background = `radial-gradient(320px circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(255,255,255,0.18), transparent 64%)`;
      }
    };

    const tick = () => {
      const restRx = explodedRef.current ? 18 : 0;
      const restRy = explodedRef.current ? -20 : 0;

      const targetX = dragging ? trx : trx || restRx;
      const targetY = dragging ? try_ : try_ || restRy;

      const ease = dragging ? 0.24 : 0.11;
      rx += (targetX - rx) * ease;
      ry += (targetY - ry) * ease;
      applyTransform();

      if (
        dragging ||
        Math.abs(targetX - rx) > 0.04 ||
        Math.abs(targetY - ry) > 0.04
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rx = targetX;
        ry = targetY;
        applyTransform();
        animating = false;
      }
    };

    const wake = () => {
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    // Wake whenever explode mode toggles so it smoothly settles into isometric showcase angle
    const onExplodeWake = () => {
      trx = 0;
      try_ = 0;
      wake();
    };
    outer.addEventListener('jmd-explode-toggle', onExplodeWake);

    const onPointerDown = (e: PointerEvent) => {
      // Ignore clicks coming from the tiny utility buttons beneath
      if ((e.target as HTMLElement | null)?.closest('button')) return;
      dragging = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      baseRx = rx;
      baseRy = ry;
      movedDist = 0;
      outer.setPointerCapture?.(e.pointerId);
      wake();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = outer.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      gx = px * 100;
      gy = py * 100;
      gOp = 1;

      if (dragging && e.pointerId === pointerId) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        movedDist = Math.hypot(dx, dy);
        try_ = Math.max(-34, Math.min(34, baseRy + dx * 0.22));
        trx = Math.max(-24, Math.min(26, baseRx - dy * 0.18));
        wake();
        return;
      }

      if (e.pointerType === 'mouse') {
        const restRx = explodedRef.current ? 18 : 0;
        const restRy = explodedRef.current ? -20 : 0;
        const maxTilt = explodedRef.current ? 10 : 12;
        try_ = restRy + (px - 0.5) * maxTilt * 2;
        trx = restRx + (0.5 - py) * maxTilt * 2;
        wake();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      outer.releasePointerCapture?.(e.pointerId);
      // Quick tap / click replays laser cut instead of treating as an orbit drag
      if (movedDist < 6) {
        restartRef.current?.();
      }
      trx = 0;
      try_ = 0;
      wake();
    };

    const onPointerLeave = () => {
      if (dragging) return;
      gOp = 0;
      trx = 0;
      try_ = 0;
      wake();
    };

    outer.addEventListener('pointerdown', onPointerDown);
    outer.addEventListener('pointermove', onPointerMove);
    outer.addEventListener('pointerup', onPointerUp);
    outer.addEventListener('pointercancel', onPointerUp);
    outer.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      outer.removeEventListener('jmd-explode-toggle', onExplodeWake);
      outer.removeEventListener('pointerdown', onPointerDown);
      outer.removeEventListener('pointermove', onPointerMove);
      outer.removeEventListener('pointerup', onPointerUp);
      outer.removeEventListener('pointercancel', onPointerUp);
      outer.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Re-trigger smooth isometric swing when exploded changes
  useEffect(() => {
    outerRef.current?.dispatchEvent(new Event('jmd-explode-toggle'));
  }, [exploded]);

  // Original live SVG laser trace + GPU sparks canvas
  useEffect(() => {
    const wrap = plateRef.current;
    const cut = pathRef.current;
    const cv = canvasRef.current;
    if (!wrap || !cut || !cv) return;

    const totalLen = cut.getTotalLength();
    cut.style.strokeDasharray = `${totalLen} ${totalLen}`;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = cv.getContext('2d');
    if (reduced || !ctx) {
      cut.style.strokeDashoffset = '0';
      return;
    }

    cut.style.strokeDashoffset = String(totalLen);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let width = 1;
    let height = 1;
    let t0 = 0;
    let prev = 0;
    let visible = true;
    let rafId = 0;
    let running = false;
    const sparks: Spark[] = [];

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      width = Math.max(1, r.width);
      height = Math.max(1, r.height);
      cv.width = Math.round(width * dpr);
      cv.height = Math.round(height * dpr);
    };
    resize();

    const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);

    const step = (now: number) => {
      if (!visible) {
        running = false;
        return;
      }
      if (!t0) {
        t0 = now;
        prev = now;
      }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const elapsed = (now - t0) / 1000 - 0.55;
      const intro = Math.min(1, Math.max(0, elapsed / 2.4));
      const eased = 1 - Math.pow(1 - intro, 3);
      cut.style.strokeDashoffset = String(totalLen * (1 - eased));

      const frac = intro < 1 ? eased : ((elapsed - 2.4) / 7.5) % 1;
      const pt = cut.getPointAtLength(frac * totalLen);
      const scale = width / 520;
      const x = pt.x * scale * dpr;
      const y = pt.y * scale * dpr;

      ctx.clearRect(0, 0, cv.width, cv.height);

      if (elapsed > 0) {
        for (let i = 0; i < 3; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
          const speed = (55 + Math.random() * 145) * dpr;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 0.32 + Math.random() * 0.5,
          });
        }
      }

      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life > s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const px = s.x;
        const py = s.y;
        s.vy += 450 * dpr * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const alpha = 1 - s.life / s.maxLife;
        ctx.strokeStyle = `rgba(255,${128 + Math.floor(96 * alpha)},${56 + Math.floor(72 * alpha)},${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.4 * dpr;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }

      if (elapsed > 0) {
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 26 * dpr);
        glow.addColorStop(0, 'rgba(255,255,255,0.96)');
        glow.addColorStop(0.24, 'rgba(255,118,86,0.72)');
        glow.addColorStop(1, 'rgba(255,36,48,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 26 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(step);
    };

    const start = () => {
      if (!running) {
        running = true;
        prev = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    restartRef.current = () => {
      t0 = performance.now();
      prev = t0;
      sparks.length = 0;
      cut.style.strokeDashoffset = String(totalLen);
      start();
    };

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
            if (visible) start();
          })
        : null;
    io?.observe(wrap);

    const startTimer = window.setTimeout(start, 350);

    return () => {
      window.clearTimeout(startTimer);
      visible = false;
      cancelAnimationFrame(rafId);
      io?.disconnect();
      ro?.disconnect();
      restartRef.current = null;
    };
  }, []);

  const layerEase = 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, box-shadow 500ms ease';

  return (
    <div className="w-full select-none">
      {/* 3D Perspective Stage */}
      <div
        ref={outerRef}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            restartRef.current?.();
          }
        }}
        title="Move to tilt · Drag to orbit · Click to replay laser cut"
        aria-label="Interactive 3D ACP sign plate being laser cut around the JMD logo. Drag to rotate in 3D or press Enter to replay cut animation."
        data-cursor="3D"
        className="relative aspect-[520/400] w-full cursor-grab touch-pan-y overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:cursor-grabbing"
        style={{ perspective: '1150px' }}
      >
        <div
          ref={rigRef}
          className="relative h-full w-full will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Extruded physical ACP slab thickness planes (gives real 3D edge when tilted/orbited) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#0d0a0b] shadow-[0_38px_90px_-30px_rgba(0,0,0,0.68)]"
            style={{
              transform: `translateZ(${exploded ? -62 : -10}px)`,
              transition: layerEase,
              border: '1px solid rgba(245,238,238,0.08)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#140f11]"
            style={{
              transform: `translateZ(${exploded ? -55 : -5}px)`,
              transition: layerEase,
              border: '1px solid rgba(245,238,238,0.06)',
            }}
          />

          {/* LAYER 1: Base ACP Grid Plate */}
          <div
            ref={plateRef}
            className="brk relative h-full w-full overflow-visible bg-[var(--plate)] text-[var(--plate-fg)]"
            style={
              {
                '--bl': '22px',
                transform: `translateZ(${exploded ? -48 : 0}px)`,
                transition: layerEase,
                boxShadow: exploded
                  ? '0 26px 60px -24px rgba(0,0,0,0.75), inset 0 0 0 1px rgba(245,238,238,0.12)'
                  : '0 28px 80px -34px rgba(0,0,0,0.58), inset 0 0 0 1px rgba(245,238,238,0.09)',
              } as React.CSSProperties
            }
          >
            <svg viewBox="0 0 520 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <pattern id="plate-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" fill="none" stroke="rgba(245,238,238,0.075)" />
                </pattern>
              </defs>
              <rect width="520" height="400" fill="url(#plate-grid)" />
            </svg>

            {/* Layer label revealed when exploded */}
            <span
              className="font-mono-tech pointer-events-none absolute bottom-2.5 left-4 text-[0.52rem] tracking-[0.16em] whitespace-nowrap text-white/65 uppercase"
              style={{ opacity: exploded ? 1 : 0, transition: 'opacity 320ms ease' }}
            >
              01 · ACP Base Plate
            </span>

            {/* Corner drafting labels on plate surface */}
            <span className="font-mono-tech pointer-events-none absolute top-[11.5%] left-[12%] text-[0.6rem] tracking-[0.16em] text-[rgba(245,238,238,0.72)] uppercase sm:text-[0.64rem]">
              Sample plate · ACP
            </span>
            <span className="font-mono-tech pointer-events-none absolute top-[11.5%] right-[12%] flex items-center gap-1.5 text-[0.6rem] tracking-[0.16em] text-[rgba(245,238,238,0.72)] uppercase sm:text-[0.64rem]">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
              Laser cut · Replay
            </span>
          </div>

          {/* LAYER 2: Structural Dashed Cut Frame, Mounting Studs & 1200 MM Caliper */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              transform: `translateZ(${exploded ? -8 : 8}px)`,
              transition: layerEase,
            }}
          >
            <svg viewBox="0 0 520 400" className="h-full w-full">
              <path
                d={CUT_PATH}
                fill="none"
                stroke={exploded ? 'rgba(245,238,238,0.38)' : 'rgba(245,238,238,0.2)'}
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              {/* 4 raised mounting studs */}
              {[
                [48, 48],
                [472, 48],
                [48, 352],
                [472, 352],
              ].map(([cx, cy]) => (
                <g key={`${cx}-${cy}`}>
                  <circle cx={cx} cy={cy} r="5" fill="rgba(245,238,238,0.08)" />
                  <circle cx={cx} cy={cy} r="3" fill="rgba(245,238,238,0.42)" />
                </g>
              ))}
              <path d="M40 370V362M480 370V362M40 366H480" stroke="rgba(245,238,238,0.44)" strokeWidth="1" />
              <text
                x="260"
                y="360"
                textAnchor="middle"
                fill="rgba(245,238,238,0.74)"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="9"
                letterSpacing="0.16em"
              >
                1200 MM
              </text>
            </svg>
            <span
              className="font-mono-tech absolute right-4 bottom-2.5 text-[0.52rem] tracking-[0.16em] whitespace-nowrap text-white/70 uppercase"
              style={{ opacity: exploded ? 1 : 0, transition: 'opacity 320ms ease' }}
            >
              02 · Frame &amp; Studs
            </span>
          </div>

          {/* LAYER 3: Glowing SVG Laser Cut Trace + Live Sparks Canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              transform: `translateZ(${exploded ? 32 : 16}px)`,
              transition: layerEase,
            }}
          >
            <svg viewBox="0 0 520 400" className="absolute inset-0 h-full w-full">
              <path
                ref={pathRef}
                d={CUT_PATH}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.8"
                strokeLinejoin="round"
                style={{ filter: 'drop-shadow(0 0 8px var(--glow))' }}
              />
            </svg>
            <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
            <span
              className="font-mono-tech absolute top-[1.2%] left-1/2 -translate-x-1/2 text-[0.52rem] tracking-[0.16em] whitespace-nowrap text-[#ff8d94] uppercase"
              style={{ opacity: exploded ? 1 : 0, transition: 'opacity 320ms ease' }}
            >
              03 · Laser Path
            </span>
          </div>

          {/* LAYER 4: Raised Official JMD Vector Logo Acrylic Face (casts real depth shadow) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              transform: `translateZ(${exploded ? 76 : 26}px)`,
              transition: layerEase,
            }}
          >
            <svg
              viewBox="0 0 520 400"
              className="h-full w-full"
              style={{
                filter: exploded
                  ? 'drop-shadow(0 28px 24px rgba(0,0,0,0.72)) drop-shadow(0 0 18px rgba(255,48,60,0.44))'
                  : 'drop-shadow(0 14px 16px rgba(0,0,0,0.52)) drop-shadow(0 0 12px rgba(255,48,60,0.22))',
                transition: 'filter 500ms ease',
              }}
            >
              <g transform="translate(130 149) scale(0.69705)">
                <defs>
                  <mask id={maskId}>
                    <rect x="238.3" y="0" width="90.7" height="143" fill="#fff" />
                    <rect x="329" y="96" width="44" height="47" fill="#fff" />
                    <ellipse cx="305.5" cy="81.2" rx="68.5" ry="63.4" fill="#000" />
                    <rect x="320.5" y="0" width="8.5" height="82" fill="#fff" />
                    <ellipse cx="304.6" cy="81.2" rx="24.4" ry="22.5" fill="#fff" />
                  </mask>
                </defs>
                <path
                  fill="#ff313c"
                  d="M16.7 0H50.4V94.5C50.4 123.5 36.2 143 13 143C8.1 143 3.7 142.3 0 140.9V108.5C2.1 109.2 4.1 109.6 6.2 109.6C12.7 109.6 16.7 103.8 16.7 95V0Z"
                />
                <path
                  fill="#ff313c"
                  d="M68.4 143V53C68.4 22.4 89.2 0 116.5 0C127.8 0 137.4 3.4 144 9.4C150.6 3.4 160.2 0 171.5 0C198.8 0 219.6 22.4 219.6 53V143H186.5V50.6A13 13 0 0 0 160.6 50.6V143H127.5V50.6A13 13 0 0 0 101.6 50.6V143H68.4Z"
                />
                <rect x="238.3" y="0" width="134.7" height="143" fill="#c93c43" mask={`url(#${maskId})`} />
              </g>
            </svg>
            <span
              className="font-mono-tech absolute top-[68%] left-1/2 -translate-x-1/2 text-[0.52rem] tracking-[0.16em] whitespace-nowrap text-white/85 uppercase"
              style={{ opacity: exploded ? 1 : 0, transition: 'opacity 320ms ease' }}
            >
              04 · JMD Acrylic Face
            </span>
          </div>

          {/* Dynamic specular glass sheen tracking cursor */}
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
            style={{ transform: 'translateZ(2px)' }}
          />
        </div>
      </div>

      {/* Minimal utility strip beneath the plate (never clutters the artwork) */}
      <div className="font-mono-tech mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 border-b pb-0.5 text-[0.62rem] font-medium tracking-[0.14em] uppercase transition-colors ${
              exploded
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--line-strong)] text-[var(--fg-2)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
            }`}
          >
            <Layers className="h-3 w-3" aria-hidden="true" />
            <span>{exploded ? 'Stack 3D layers' : 'Explode 3D layers'}</span>
          </button>

          <button
            type="button"
            onClick={() => restartRef.current?.()}
            className="inline-flex cursor-pointer items-center gap-1.5 border-b border-[var(--line-strong)] pb-0.5 text-[0.62rem] font-medium tracking-[0.14em] text-[var(--fg-2)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Replay laser</span>
          </button>
        </div>

        <span className="text-[0.58rem] tracking-[0.14em] text-[var(--fg-3)] uppercase">
          Tilt · Drag 3D
        </span>
      </div>
    </div>
  );
}
