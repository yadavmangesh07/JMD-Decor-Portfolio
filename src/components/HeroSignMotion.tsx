import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

type SculptureMode = 'contour' | 'louvers' | 'matrix';

const MODES: { id: SculptureMode; index: string; label: string }[] = [
  { id: 'contour', index: '01', label: 'Contour' },
  { id: 'louvers', index: '02', label: 'Louvers' },
  { id: 'matrix', index: '03', label: 'Matrix' },
];

// Exact official JmdLogo geometry (viewBox 0 0 373 144)
const LOGO_W = 373;
const LOGO_H = 144;
const J_PATH =
  'M16.7 0H50.4V94.5C50.4 123.5 36.2 143 13 143C8.1 143 3.7 142.3 0 140.9V108.5C2.1 109.2 4.1 109.6 6.2 109.6C12.7 109.6 16.7 103.8 16.7 95V0Z';
const M_PATH =
  'M68.4 143V53C68.4 22.4 89.2 0 116.5 0C127.8 0 137.4 3.4 144 9.4C150.6 3.4 160.2 0 171.5 0C198.8 0 219.6 22.4 219.6 53V143H186.5V50.6A13 13 0 0 0 160.6 50.6V143H127.5V50.6A13 13 0 0 0 101.6 50.6V143H68.4Z';

interface FieldData {
  w: number;
  h: number;
  /** Soft beveled heightfield (0..1) combining J, m, d for CNC contour relief */
  height: Float32Array;
  /** Sharp J+m mask (0..1) */
  jm: Float32Array;
  /** Sharp d mask (0..1) */
  d: Float32Array;
  /** Soft J+m mask (0..1) for smooth color blending */
  jmSoft: Float32Array;
  /** Soft d mask (0..1) for smooth color blending */
  dSoft: Float32Array;
}

function boxBlur2D(src: Float32Array, w: number, h: number, radius: number, passes = 2): Float32Array {
  let cur = new Float32Array(src);
  let tmp = new Float32Array(w * h);

  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let sum = 0;
      const denom = radius * 2 + 1;
      for (let k = -radius; k <= radius; k++) {
        sum += cur[row + Math.min(w - 1, Math.max(0, k))];
      }
      for (let x = 0; x < w; x++) {
        tmp[row + x] = sum / denom;
        sum += cur[row + Math.min(w - 1, x + radius + 1)] - cur[row + Math.max(0, x - radius)];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0;
      const denom = radius * 2 + 1;
      for (let k = -radius; k <= radius; k++) {
        sum += tmp[Math.min(h - 1, Math.max(0, k)) * w + x];
      }
      for (let y = 0; y < h; y++) {
        cur[y * w + x] = sum / denom;
        sum += tmp[Math.min(h - 1, y + radius + 1) * w + x] - tmp[Math.max(0, y - radius) * w + x];
      }
    }
  }
  return cur;
}

function buildLogoField(): FieldData {
  // High-res sampling grid so the negative-space 'd' corners & stem stay razor-sharp
  const w = 360;
  const h = 216;
  const padX = 24;
  const padY = 30;
  const scale = Math.min((w - padX * 2) / LOGO_W, (h - padY * 2) / LOGO_H);
  const ox = (w - LOGO_W * scale) * 0.5;
  const oy = (h - LOGO_H * scale) * 0.5;

  const makeCanvas = () => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };

  // J + m exact vector mask
  const jmCanvas = makeCanvas();
  const jmCtx = jmCanvas.getContext('2d')!;
  jmCtx.save();
  jmCtx.translate(ox, oy);
  jmCtx.scale(scale, scale);
  jmCtx.fillStyle = '#fff';
  jmCtx.fill(new Path2D(J_PATH));
  jmCtx.fill(new Path2D(M_PATH));
  jmCtx.restore();

  // d exact SVG mask reproduction (matches JmdLogo.tsx pixel-for-pixel)
  const dCanvas = makeCanvas();
  const dCtx = dCanvas.getContext('2d')!;
  dCtx.save();
  dCtx.translate(ox, oy);
  dCtx.scale(scale, scale);
  dCtx.fillStyle = '#fff';
  dCtx.fillRect(238.3, 0, 90.7, 143);
  dCtx.fillRect(329, 96, 44, 47);
  dCtx.globalCompositeOperation = 'destination-out';
  dCtx.beginPath();
  dCtx.ellipse(305.5, 81.2, 68.5, 63.4, 0, 0, Math.PI * 2);
  dCtx.fill();
  dCtx.globalCompositeOperation = 'source-over';
  dCtx.fillRect(320.5, 0, 8.5, 82);
  dCtx.beginPath();
  dCtx.ellipse(304.6, 81.2, 24.4, 22.5, 0, 0, Math.PI * 2);
  dCtx.fill();
  dCtx.globalCompositeOperation = 'source-in';
  dCtx.fillRect(238.3, 0, 134.7, 143);
  dCtx.restore();

  const jmImg = jmCtx.getImageData(0, 0, w, h).data;
  const dImg = dCtx.getImageData(0, 0, w, h).data;
  const jm = new Float32Array(w * h);
  const d = new Float32Array(w * h);
  const rawUnion = new Float32Array(w * h);

  for (let i = 0; i < w * h; i++) {
    const a = jmImg[i * 4 + 3] / 255;
    const b = dImg[i * 4 + 3] / 255;
    jm[i] = a;
    d[i] = b;
    rawUnion[i] = Math.min(1, a + b);
  }

  // Crisp bevel shoulders for topographic CNC relief while preserving negative-space 'd' bowl
  const jmSoft = boxBlur2D(jm, w, h, 2, 1);
  const dSoft = boxBlur2D(d, w, h, 2, 1);
  const blurred = boxBlur2D(rawUnion, w, h, 3, 2);
  const height = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    height[i] = Math.min(1, rawUnion[i] * 0.68 + blurred[i] * 0.42);
  }

  return { w, h, height, jm, d, jmSoft, dSoft };
}

function sample(arr: Float32Array, w: number, h: number, u: number, v: number): number {
  const x = Math.min(w - 1.001, Math.max(0, u * (w - 1)));
  const y = Math.min(h - 1.001, Math.max(0, v * (h - 1)));
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const i00 = y0 * w + x0;
  const v0 = arr[i00] * (1 - fx) + arr[i00 + 1] * fx;
  const v1 = arr[i00 + w] * (1 - fx) + arr[i00 + w + 1] * fx;
  return v0 * (1 - fy) + v1 * fy;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
  alpha = 1,
): string {
  const k = Math.min(1, Math.max(0, t));
  const r = Math.round(lerp(a[0], b[0], k));
  const g = Math.round(lerp(a[1], b[1], k));
  const bl = Math.round(lerp(a[2], b[2], k));
  return alpha >= 0.999 ? `rgb(${r},${g},${bl})` : `rgba(${r},${g},${bl},${alpha.toFixed(3)})`;
}

/**
 * Frameless 2026 editorial kinetic signage sculpture.
 * Renders the exact official JMD Décor vector mark in real time using pure high-DPI Canvas 2D:
 *   01 Contour — parametric CNC-milled topographic relief ribbons
 *   02 Louvers — kinetic vertical architectural facade fins
 *   03 Matrix  — precision optical LED halftone louver grid
 * Zero boxes, zero dashed circles, zero WebGL overhead, sleeps automatically off-screen.
 */
export function HeroSignMotion() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<SculptureMode>('contour');
  const [mode, setMode] = useState<SculptureMode>('contour');

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const field = buildLogoField();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const themeObs = new MutationObserver(() => {
      isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (reduceMotion) renderFrame(0);
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Pointer physics state (zero React re-renders)
    const ptr = {
      tx: 0.5,
      ty: 0.5,
      x: 0.5,
      y: 0.5,
      active: 0,
      targetActive: 0,
    };

    // Click shockwave pulse ring
    let pulse = { x: 0.5, y: 0.5, age: 99 };

    let cw = 640;
    let ch = 384;
    let dpr = 1;
    let inView = true;
    let rafId = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      cw = Math.max(280, Math.round(rect.width));
      ch = Math.max(200, Math.round(rect.width * 0.6));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) renderFrame(0);
    };

    const drawContour = (t: number) => {
      const rows = Math.max(36, Math.min(50, Math.round(ch / 7.2)));
      const cols = 128;
      const topPad = ch * 0.13;
      const botPad = ch * 0.11;
      const spanY = ch - topPad - botPad;
      const leftPad = cw * 0.01;
      const rightPad = cw * 0.01;
      const spanX = cw - leftPad - rightPad;
      const maxLift = ch * 0.102;

      const baseLineRgb: readonly [number, number, number] = isDark ? [128, 118, 122] : [132, 122, 125];
      const jmLitRgb: readonly [number, number, number] = isDark ? [255, 62, 74] : [198, 16, 25];
      const dLitRgb: readonly [number, number, number] = isDark ? [232, 214, 216] : [44, 28, 31];
      const scanPos = ((t * 0.16) % 1.6) - 0.3;

      for (let r = 0; r < rows; r++) {
        const v = r / (rows - 1);
        const baseY = topPad + v * spanY;
        const edgeFadeY = Math.sin(Math.min(1, Math.max(0, v)) * Math.PI);

        const ptsX: number[] = new Array(cols);
        const ptsY: number[] = new Array(cols);
        const ptsH: number[] = new Array(cols);
        const ptsJm: number[] = new Array(cols);
        const ptsD: number[] = new Array(cols);
        const ptsGlow: number[] = new Array(cols);

        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1);
          const x = leftPad + u * spanX;

          const hVal = sample(field.height, field.w, field.h, u, v);
          const jmVal = sample(field.jmSoft, field.w, field.h, u, v);
          const dVal = sample(field.dSoft, field.w, field.h, u, v);

          const wave =
            Math.sin(u * 5.4 - t * 1.15 + v * 2.0) * 0.5 +
            Math.sin(u * 9.8 + t * 0.7 - v * 3.1) * 0.5;

          const diag = u * 0.78 + v * 0.22;
          const glint = Math.exp(-Math.pow((diag - scanPos) / 0.12, 2));

          const du = u - ptr.x;
          const dv = (v - ptr.y) * (ch / cw);
          const dist2 = du * du + dv * dv;
          const cursorLift = ptr.active * Math.exp(-dist2 / 0.02);

          const pdu = u - pulse.x;
          const pdv = (v - pulse.y) * (ch / cw);
          const pDist = Math.sqrt(pdu * pdu + pdv * pdv);
          const pRadius = pulse.age * 0.62;
          const ring =
            pulse.age < 1.9
              ? Math.exp(-Math.pow((pDist - pRadius) / 0.05, 2)) * (1 - pulse.age / 1.9)
              : 0;

          const tiltShift = (ptr.x - 0.5) * (v - 0.5) * 12 * ptr.active;
          const edgeMask = Math.pow(Math.sin(u * Math.PI), 0.3);

          const ambientWave = wave * (1.8 + hVal * 3.8);
          const lift =
            hVal * maxLift * (0.92 + wave * 0.07 + glint * 0.14) +
            cursorLift * (12 + hVal * 15) +
            ring * (16 + hVal * 9) +
            ambientWave;

          ptsX[c] = x + tiltShift * hVal * 0.38;
          ptsY[c] = baseY - lift * edgeMask;
          ptsH[c] = hVal;
          ptsJm[c] = jmVal;
          ptsD[c] = dVal;
          ptsGlow[c] = Math.min(1, glint * 0.9 + cursorLift * 0.85 + ring * 1.1);
        }

        // Transparent occlusion curtain: cleanly tucks rear contour ridges behind elevated crests
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.moveTo(ptsX[0], ptsY[0]);
        for (let c = 1; c < cols; c++) {
          ctx.lineTo(ptsX[c], ptsY[c]);
        }
        ctx.lineTo(ptsX[cols - 1], baseY + spanY / rows + 8);
        ctx.lineTo(ptsX[0], baseY + spanY / rows + 8);
        ctx.closePath();
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.restore();

        for (let c = 0; c < cols - 1; c++) {
          const hMid = (ptsH[c] + ptsH[c + 1]) * 0.5;
          const jmMid = (ptsJm[c] + ptsJm[c + 1]) * 0.5;
          const dMid = (ptsD[c] + ptsD[c + 1]) * 0.5;
          const gMid = (ptsGlow[c] + ptsGlow[c + 1]) * 0.5;
          const uMid = (c + 0.5) / (cols - 1);
          const xFade = Math.min(1, Math.sin(uMid * Math.PI) * 3.2);

          const slope = Math.abs(ptsY[c + 1] - ptsY[c]) / (spanX / cols);
          const baseAlpha = (0.18 + hMid * 0.4 + slope * 0.14) * xFade * (0.48 + 0.52 * edgeFadeY);

          let strokeColor: string;
          let lineW = 0.9;

          if (jmMid > 0.12) {
            const flash = gMid * 0.25;
            const col: readonly [number, number, number] = isDark
              ? [255, Math.round(62 + flash * 180), Math.round(74 + flash * 165)]
              : [Math.round(198 + flash * 35), Math.round(16 + flash * 28), Math.round(25 + flash * 28)];
            strokeColor = mixRgb(
              baseLineRgb,
              col,
              Math.min(1, jmMid * 1.3),
              Math.min(1, baseAlpha + jmMid * 0.62 + gMid * 0.22),
            );
            lineW = 1.0 + jmMid * 1.1 + gMid * 0.35;
          } else if (dMid > 0.12) {
            const litD: readonly [number, number, number] = isDark
              ? [
                  Math.min(255, Math.round(dLitRgb[0] + gMid * 22)),
                  Math.min(255, Math.round(dLitRgb[1] + gMid * 28)),
                  Math.min(255, Math.round(dLitRgb[2] + gMid * 28)),
                ]
              : dLitRgb;
            strokeColor = mixRgb(
              baseLineRgb,
              litD,
              Math.min(1, dMid * 1.3),
              Math.min(1, baseAlpha + dMid * 0.58 + gMid * 0.2),
            );
            lineW = 1.0 + dMid * 1.1 + gMid * 0.32;
          } else {
            const subtleAlpha = (isDark ? 0.25 : 0.28) * xFade * (0.38 + 0.62 * edgeFadeY) + gMid * 0.16;
            strokeColor = mixRgb(baseLineRgb, jmLitRgb, gMid * 0.2, Math.min(0.62, subtleAlpha));
            lineW = 0.8 + gMid * 0.25;
          }

          ctx.beginPath();
          ctx.moveTo(ptsX[c], ptsY[c]);
          ctx.lineTo(ptsX[c + 1], ptsY[c + 1]);
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = lineW;
          ctx.stroke();
        }
      }
    };

    const drawLouvers = (t: number) => {
      const cols = Math.max(46, Math.min(62, Math.round(cw / 9.2)));
      const rows = Math.max(18, Math.min(24, Math.round(ch / 14.5)));
      const padX = cw * 0.02;
      const padY = ch * 0.09;
      const cellW = (cw - padX * 2) / cols;
      const cellH = (ch - padY * 2) / rows;
      const scanPos = ((t * 0.2) % 1.55) - 0.27;

      const idleRgb: readonly [number, number, number] = isDark ? [126, 116, 120] : [142, 132, 136];
      const jmRgb: readonly [number, number, number] = isDark ? [255, 58, 70] : [198, 16, 25];
      const dRgb: readonly [number, number, number] = isDark ? [226, 206, 208] : [44, 28, 31];

      for (let r = 0; r < rows; r++) {
        const v = (r + 0.5) / rows;
        const cy = padY + (r + 0.5) * cellH;
        for (let c = 0; c < cols; c++) {
          const u = (c + 0.5) / cols;
          const cx = padX + (c + 0.5) * cellW;

          const jmVal = sample(field.jm, field.w, field.h, u, v);
          const dVal = sample(field.d, field.w, field.h, u, v);
          const logoVal = Math.min(1, jmVal + dVal);

          const wave = Math.sin(u * 4.8 - t * 1.35 + v * 2.1);
          const glint = Math.exp(-Math.pow((u * 0.8 + v * 0.2 - scanPos) / 0.13, 2));

          const du = u - ptr.x;
          const dv = (v - ptr.y) * (ch / cw);
          const dist = Math.sqrt(du * du + dv * dv);
          const mag = ptr.active * Math.exp(-(dist * dist) / 0.024);

          const pdu = u - pulse.x;
          const pdv = (v - pulse.y) * (ch / cw);
          const pDist = Math.sqrt(pdu * pdu + pdv * pdv);
          const ring =
            pulse.age < 1.8
              ? Math.exp(-Math.pow((pDist - pulse.age * 0.65) / 0.055, 2)) * (1 - pulse.age / 1.8)
              : 0;

          const baseAngle = wave * 0.16 + (logoVal > 0.1 ? (u - 0.5) * 0.18 : 0);
          const cursorAngle = mag * Math.atan2(dv, du) * 0.4;
          const angle = baseAngle + cursorAngle + ring * 0.95;

          const finW = Math.max(1.5, (1.8 + logoVal * 3.1 + mag * 1.8 + ring * 2.0) * (cw / 580));
          const finH = cellH * (0.3 + logoVal * 0.72 + mag * 0.25 + ring * 0.28 + wave * 0.04 * logoVal);

          const pushX = du * -mag * 9;
          const pushY = dv * -mag * 9;

          ctx.save();
          ctx.translate(cx + pushX, cy + pushY);
          ctx.rotate(angle);

          const edgeFade = Math.min(1, Math.sin(u * Math.PI) * 3.0);
          if (jmVal > 0.12) {
            const flash = Math.min(1, glint * 0.45 + ring * 0.65);
            const col: readonly [number, number, number] = isDark
              ? [255, Math.round(58 + flash * 125), Math.round(70 + flash * 120)]
              : [Math.round(198 + flash * 38), Math.round(16 + flash * 35), Math.round(25 + flash * 35)];
            ctx.fillStyle = mixRgb(idleRgb, col, Math.min(1, jmVal * 1.25), Math.min(1, 0.3 + jmVal * 0.7));
          } else if (dVal > 0.12) {
            const flash = Math.min(1, glint * 0.35 + ring * 0.55);
            const col: readonly [number, number, number] = isDark
              ? [
                  Math.min(255, Math.round(226 + flash * 28)),
                  Math.min(255, Math.round(206 + flash * 42)),
                  Math.min(255, Math.round(208 + flash * 42)),
                ]
              : dRgb;
            ctx.fillStyle = mixRgb(idleRgb, col, Math.min(1, dVal * 1.25), Math.min(1, 0.28 + dVal * 0.72));
          } else {
            ctx.fillStyle = mixRgb(
              idleRgb,
              jmRgb,
              mag * 0.28 + ring * 0.45,
              (isDark ? 0.28 : 0.32) * edgeFade + mag * 0.22,
            );
          }

          const rx = Math.min(finW * 0.5, finH * 0.5);
          ctx.beginPath();
          ctx.roundRect(-finW * 0.5, -finH * 0.5, finW, finH, rx);
          ctx.fill();

          if (logoVal > 0.55) {
            ctx.fillStyle = isDark ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.3)';
            ctx.fillRect(-finW * 0.3, -finH * 0.46, finW * 0.6, Math.max(1.0, finH * 0.13));
          }

          ctx.restore();
        }
      }
    };

    const drawMatrix = (t: number) => {
      const cols = Math.max(52, Math.min(72, Math.round(cw / 8.0)));
      const rows = Math.max(24, Math.min(34, Math.round(ch / 10.6)));
      const padX = cw * 0.02;
      const padY = ch * 0.09;
      const cellW = (cw - padX * 2) / cols;
      const cellH = (ch - padY * 2) / rows;
      const maxR = Math.min(cellW, cellH) * 0.43;
      const scanPos = ((t * 0.22) % 1.6) - 0.3;

      const idleRgb: readonly [number, number, number] = isDark ? [120, 110, 114] : [142, 132, 136];
      const jmRgb: readonly [number, number, number] = isDark ? [255, 56, 68] : [198, 16, 25];
      const dRgb: readonly [number, number, number] = isDark ? [232, 212, 214] : [44, 28, 31];

      for (let r = 0; r < rows; r++) {
        const v = (r + 0.5) / rows;
        const cy = padY + (r + 0.5) * cellH;
        for (let c = 0; c < cols; c++) {
          const u = (c + 0.5) / cols;
          const cx = padX + (c + 0.5) * cellW;

          const jmVal = sample(field.jm, field.w, field.h, u, v);
          const dVal = sample(field.d, field.w, field.h, u, v);
          const logoVal = Math.min(1, jmVal + dVal);

          const shimmer = 0.5 + 0.5 * Math.sin(u * 6.5 - t * 1.9 + v * 3.8);
          const glint = Math.exp(-Math.pow((u * 0.72 + v * 0.28 - scanPos) / 0.12, 2));

          const du = u - ptr.x;
          const dv = (v - ptr.y) * (ch / cw);
          const dist = Math.sqrt(du * du + dv * dv);
          const mag = ptr.active * Math.exp(-(dist * dist) / 0.02);

          const pdu = u - pulse.x;
          const pdv = (v - pulse.y) * (ch / cw);
          const pDist = Math.sqrt(pdu * pdu + pdv * pdv);
          const ring =
            pulse.age < 1.8
              ? Math.exp(-Math.pow((pDist - pulse.age * 0.65) / 0.055, 2)) * (1 - pulse.age / 1.8)
              : 0;

          const rad =
            logoVal > 0.12
              ? maxR * (0.48 + logoVal * 0.44 + shimmer * 0.06 + mag * 0.16 + ring * 0.2)
              : maxR * (0.2 + mag * 0.2 + ring * 0.22);

          const edgeFade = Math.min(1, Math.sin(u * Math.PI) * 3.0);

          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(0.75, rad), 0, Math.PI * 2);

          if (jmVal > 0.14) {
            const k = Math.min(1, glint * 0.42 + ring * 0.65);
            const lit: readonly [number, number, number] = isDark
              ? [255, Math.round(56 + k * 145), Math.round(68 + k * 135)]
              : jmRgb;
            ctx.fillStyle = mixRgb(idleRgb, lit, Math.min(1, jmVal * 1.25), Math.min(1, 0.36 + jmVal * 0.64));
          } else if (dVal > 0.14) {
            ctx.fillStyle = mixRgb(idleRgb, dRgb, Math.min(1, dVal * 1.25), Math.min(1, 0.34 + dVal * 0.66));
          } else {
            ctx.fillStyle = mixRgb(
              idleRgb,
              jmRgb,
              mag * 0.32 + ring * 0.5,
              (isDark ? 0.26 : 0.28) * edgeFade + mag * 0.26 + ring * 0.2,
            );
          }
          ctx.fill();
        }
      }
    };

    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, cw, ch);
      const current = modeRef.current;
      if (current === 'contour') {
        drawContour(timeSec);
      } else if (current === 'louvers') {
        drawLouvers(timeSec);
      } else {
        drawMatrix(timeSec);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      ptr.tx = Math.min(1, Math.max(0, nx));
      ptr.ty = Math.min(1, Math.max(0, ny));
      ptr.targetActive = 1;
      if (reduceMotion) {
        ptr.x = ptr.tx;
        ptr.y = ptr.ty;
        ptr.active = 1;
        renderFrame(0);
      }
    };

    const onPointerLeave = () => {
      ptr.targetActive = 0;
      if (reduceMotion) {
        ptr.active = 0;
        renderFrame(0);
      }
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pulse = {
        x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
        y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
        age: 0,
      };
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('click', onClick);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    io.observe(wrap);

    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (inView) {
        elapsed += dt;
        const stiffness = 12;
        ptr.x += (ptr.tx - ptr.x) * Math.min(1, stiffness * dt);
        ptr.y += (ptr.ty - ptr.y) * Math.min(1, stiffness * dt);
        ptr.active += (ptr.targetActive - ptr.active) * Math.min(1, 6.5 * dt);
        pulse.age += dt;
        renderFrame(elapsed);
      }
      rafId = requestAnimationFrame(tick);
    };

    if (reduceMotion) {
      renderFrame(0);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative w-full select-none">
      {/* Completely frameless open-canvas real-time sculpture */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive kinetic architectural sculpture of the JMD Décor logo. Move pointer to sculpt and click to send a pulse wave."
        className="block w-full cursor-crosshair touch-pan-y"
      />

      {/* Minimal Swiss typographic mode rail — zero cards, zero glass pills */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
        <div
          role="tablist"
          aria-label="Sculpture rendering mode"
          className="font-mono-tech flex items-center gap-5"
        >
          {MODES.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.id)}
                className={`relative cursor-pointer pb-1 text-[0.64rem] font-medium tracking-[0.16em] uppercase transition-colors ${
                  active ? 'text-[var(--fg)]' : 'text-[var(--fg-3)] hover:text-[var(--fg)]'
                }`}
              >
                <span className={active ? 'text-[var(--accent)]' : 'opacity-65'}>{m.index}</span>{' '}
                <span>{m.label}</span>
                {active && (
                  <motion.span
                    layoutId="hero-sculpture-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute right-0 -bottom-[13px] left-0 h-[1.5px] bg-[var(--accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <span className="font-mono-tech text-[0.6rem] tracking-[0.16em] text-[var(--fg-3)] uppercase">
          Move · Click pulse
        </span>
      </div>
    </div>
  );
}
