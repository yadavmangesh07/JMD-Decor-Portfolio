import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Layers, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { LaserPlate } from '../LaserPlate';
import {
  createBlueprintGridTexture,
  createGlowTexture,
  createJmdSignAssembly,
  sampleChamferedPerimeter,
} from './jmdGeometry';

interface HeroSignageStageProps {
  theme: 'light' | 'dark';
  scrollProgress?: () => number;
}

const MAX_SPARKS = 44;

export function HeroSignageStage({ theme, scrollProgress }: HeroSignageStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [nightMode, setNightMode] = useState(() => theme === 'dark');

  const explodedRef = useRef(exploded);
  const nightRef = useRef(nightMode);
  const themeRef = useRef(theme);
  const replayLaserRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    nightRef.current = nightMode;
  }, [nightMode]);

  useEffect(() => {
    themeRef.current = theme;
    setNightMode(theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const container = containerRef.current;
    if (!host || !container) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setWebglOk(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        stencil: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglOk(false);
      return;
    }

    const dpr = Math.min(1.35, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, 1.3, 0.1, 60);
    camera.position.set(0.25, 0.18, 9.2);

    // Lighting rig (zero shadow map overhead)
    const hemi = new THREE.HemisphereLight(0xf6f0f0, 0x261d1f, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(5, 6.5, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff4a55, 1.6);
    rimLight.position.set(-6, 2, -4);
    scene.add(rimLight);

    const neonPoint = new THREE.PointLight(0xff2835, 3.2, 11, 1.8);
    neonPoint.position.set(0, 0, 2.2);
    scene.add(neonPoint);

    // Main stage pivot (for drag/parallax rotation)
    const stagePivot = new THREE.Group();
    scene.add(stagePivot);

    // Build exact extruded 3D JMD Sign Assembly
    const sign = createJmdSignAssembly(themeRef.current === 'dark');
    stagePivot.add(sign.root);

    // Architectural drafting grid backdrop slightly behind the sign
    const gridTex = createBlueprintGridTexture(true);
    const backdropGeo = new THREE.PlaneGeometry(11.2, 8.2);
    const backdropMat = new THREE.MeshBasicMaterial({
      map: gridTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
    backdrop.position.set(0, 0, -1.6);
    stagePivot.add(backdrop);

    // Ambient volumetric crimson aura behind plate
    const auraTex = createGlowTexture('rgba(255,44,56,0.52)', 'rgba(217,20,30,0.16)');
    const auraGeo = new THREE.PlaneGeometry(10.5, 8.5);
    const auraMat = new THREE.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.position.set(0, 0, -1.35);
    stagePivot.add(aura);

    // 3D Live Laser Cut Perimeter Trace
    const perimeterPts = sampleChamferedPerimeter(
      sign.plateWidth + 0.08,
      sign.plateHeight + 0.08,
      0.29,
      180,
    ).map((p) => new THREE.Vector3(p.x, p.y, 0.135));

    const traceGeo = new THREE.BufferGeometry().setFromPoints(perimeterPts);
    traceGeo.setDrawRange(0, 0);
    const traceMat = new THREE.LineBasicMaterial({
      color: 0xff3a45,
      transparent: true,
      opacity: 0.95,
    });
    const traceLine = new THREE.Line(traceGeo, traceMat);
    sign.backplateGroup.add(traceLine);

    // Faint dashed uncut path guide
    const guideGeo = new THREE.BufferGeometry().setFromPoints(perimeterPts);
    const guideMat = new THREE.LineDashedMaterial({
      color: 0xf5eeee,
      dashSize: 0.14,
      gapSize: 0.16,
      transparent: true,
      opacity: 0.22,
    });
    const guideLoop = new THREE.Line(guideGeo, guideMat);
    guideLoop.computeLineDistances();
    sign.backplateGroup.add(guideLoop);

    // Molten Laser Tip Emitter
    const tipGeo = new THREE.SphereGeometry(0.075, 12, 12);
    const tipMat = new THREE.MeshBasicMaterial({ color: 0xfff3e0 });
    const laserTip = new THREE.Mesh(tipGeo, tipMat);
    sign.backplateGroup.add(laserTip);

    const tipGlowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,255,255,1)', 'rgba(255,88,60,0.85)'),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    tipGlowSprite.scale.set(1.15, 1.15, 1);
    laserTip.add(tipGlowSprite);

    // GPU-friendly 3D Spark Particles
    const sparkPos = new Float32Array(MAX_SPARKS * 3);
    const sparkVel = new Float32Array(MAX_SPARKS * 3);
    const sparkLife = new Float32Array(MAX_SPARKS);
    const sparkMax = new Float32Array(MAX_SPARKS);
    for (let i = 0; i < MAX_SPARKS; i++) {
      sparkPos[i * 3 + 1] = -999;
      sparkLife[i] = 1;
      sparkMax[i] = 0.5;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0xffa86a,
      size: 0.085,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sign.backplateGroup.add(sparkPoints);

    let sparkCursor = 0;
    const spawnSpark = (origin: THREE.Vector3) => {
      const i = sparkCursor;
      sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
      const i3 = i * 3;
      sparkPos[i3] = origin.x;
      sparkPos[i3 + 1] = origin.y;
      sparkPos[i3 + 2] = origin.z + 0.02;
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 2.4;
      sparkVel[i3] = Math.cos(angle) * speed;
      sparkVel[i3 + 1] = Math.sin(angle) * speed + 1.1;
      sparkVel[i3 + 2] = 0.8 + Math.random() * 2.2;
      sparkLife[i] = 0;
      sparkMax[i] = 0.25 + Math.random() * 0.42;
    };

    // Subtle floating dimension calipers framing the 3D sign
    const dimMat = new THREE.LineBasicMaterial({ color: 0xf5eeee, transparent: true, opacity: 0.34 });
    const dimY = -sign.plateHeight / 2 - 0.34;
    const halfW = sign.plateWidth / 2;
    const dimGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-halfW, dimY - 0.1, 0),
      new THREE.Vector3(-halfW, dimY + 0.1, 0),
      new THREE.Vector3(-halfW, dimY, 0),
      new THREE.Vector3(halfW, dimY, 0),
      new THREE.Vector3(halfW, dimY - 0.1, 0),
      new THREE.Vector3(halfW, dimY + 0.1, 0),
    ]);
    const dimLine = new THREE.LineSegments(dimGeo, dimMat);
    stagePivot.add(dimLine);

    // State & smooth springs
    let targetRotX = -0.14;
    let targetRotY = -0.24;
    let dragRotX = 0;
    let dragRotY = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let explodeCur = 0;
    let lastExplode = -1;
    let nightCur = nightRef.current ? 1 : 0;
    let lastThemeDark = nightCur > 0.5;
    let lastLit = -1;
    let laserT = 0;
    let inView = true;
    let pageVisible = !document.hidden;
    let rafId = 0;
    let running = false;
    let prevTime = performance.now();
    let cachedRect = container.getBoundingClientRect();

    const updateRect = () => {
      cachedRect = container.getBoundingClientRect();
    };

    replayLaserRef.current = () => {
      laserT = 0;
    };

    const resize = () => {
      const r = host.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      updateRect();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      updateRect();
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!inView && !isDragging) return;
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        dragRotY += dx * 0.0085;
        dragRotX += dy * 0.006;
        dragRotX = Math.max(-0.62, Math.min(0.62, dragRotX));
        dragRotY = Math.max(-1.05, Math.min(1.05, dragRotY));
      } else if (e.pointerType === 'mouse') {
        const nx = (e.clientX - cachedRect.left) / Math.max(1, cachedRect.width) - 0.5;
        const ny = (e.clientY - cachedRect.top) / Math.max(1, cachedRect.height) - 0.5;
        targetRotY = -0.18 + Math.max(-0.6, Math.min(0.6, nx)) * 0.48;
        targetRotX = -0.1 + Math.max(-0.6, Math.min(0.6, ny)) * 0.34;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointerenter', updateRect, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    const animate = (now: number) => {
      if (!inView || !pageVisible) {
        running = false;
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      const t = now * 0.001;
      const scrollP = scrollProgress ? scrollProgress() : 0;

      // Smoothly return drag offset slightly when released
      if (!isDragging) {
        dragRotX *= Math.pow(0.92, dt * 60);
        dragRotY *= Math.pow(0.92, dt * 60);
      }

      const idleX = Math.sin(t * 0.65) * 0.045;
      const idleY = Math.cos(t * 0.48) * 0.07;

      const desiredX = targetRotX + dragRotX + idleX + scrollP * 0.38;
      const desiredY = targetRotY + dragRotY + idleY - scrollP * 0.25;

      stagePivot.rotation.x += (desiredX - stagePivot.rotation.x) * Math.min(1, dt * 5.2);
      stagePivot.rotation.y += (desiredY - stagePivot.rotation.y) * Math.min(1, dt * 5.2);
      stagePivot.position.y = Math.sin(t * 1.1) * 0.08 - scrollP * 0.3;

      // Smoothly animate Exploded CAD layers only when changing
      const explodeTarget = explodedRef.current ? 1 : Math.min(0.55, scrollP * 0.65);
      explodeCur += (explodeTarget - explodeCur) * Math.min(1, dt * 4.5);
      if (Math.abs(explodeCur - lastExplode) > 0.001) {
        lastExplode = explodeCur;
        sign.setExplode(explodeCur);
      }

      // Camera breathes slightly and pulls back during Exploded view
      const targetZ = 9.0 + explodeCur * 1.35 + scrollP * 0.85;
      camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 4.0);

      // Smooth Day Studio vs After-Dark Neon mood (dirty-checked to avoid uniform churn)
      const nightTarget = nightRef.current ? 1 : 0;
      nightCur += (nightTarget - nightCur) * Math.min(1, dt * 4.2);

      const wantDark = nightCur > 0.5;
      if (wantDark !== lastThemeDark) {
        lastThemeDark = wantDark;
        sign.setTheme(wantDark);
      }

      const litVal = 0.65 + nightCur * 0.95 + Math.sin(t * 2.2) * 0.08;
      if (Math.abs(litVal - lastLit) > 0.01) {
        lastLit = litVal;
        sign.setLit(litVal);
      }

      hemi.intensity = 1.25 - nightCur * 0.72;
      keyLight.intensity = 2.6 - nightCur * 1.15;
      rimLight.intensity = 1.2 + nightCur * 1.35;
      neonPoint.intensity = 1.6 + nightCur * 3.8 + Math.sin(t * 2.8) * 0.25;
      auraMat.opacity = 0.24 + nightCur * 0.54;
      backdropMat.opacity = 0.26 + nightCur * 0.24;

      // Laser cut perimeter progression
      laserT += dt;
      const introDur = 2.4;
      const loopDur = 7.2;
      const count = perimeterPts.length;
      if (laserT < introDur) {
        const p = 1 - Math.pow(1 - laserT / introDur, 3);
        const drawN = Math.max(2, Math.floor(p * count));
        traceGeo.setDrawRange(0, drawN);
        const tipPt = perimeterPts[Math.min(count - 1, drawN - 1)];
        laserTip.position.copy(tipPt);
      } else {
        traceGeo.setDrawRange(0, count);
        const frac = ((laserT - introDur) / loopDur) % 1;
        const idx = Math.min(count - 1, Math.floor(frac * count));
        laserTip.position.copy(perimeterPts[idx]);
      }

      // Emit molten 3D spark (1/frame for silky low GPU cost)
      spawnSpark(laserTip.position);

      // Update sparks with gravity
      for (let i = 0; i < MAX_SPARKS; i++) {
        const i3 = i * 3;
        if (sparkLife[i] < sparkMax[i]) {
          sparkLife[i] += dt;
          sparkVel[i3 + 1] -= 7.8 * dt;
          sparkPos[i3] += sparkVel[i3] * dt;
          sparkPos[i3 + 1] += sparkVel[i3 + 1] * dt;
          sparkPos[i3 + 2] += sparkVel[i3 + 2] * dt;
        } else {
          sparkPos[i3 + 1] = -999;
        }
      }
      sparkGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!running && inView && pageVisible) {
        running = true;
        prevTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible) {
        startLoop();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        running = false;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) {
          updateRect();
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          running = false;
        }
      },
      { threshold: 0.02 },
    );
    io.observe(container);

    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      running = false;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerenter', updateRect);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      sign.dispose();
      backdropGeo.dispose();
      backdropMat.dispose();
      gridTex.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      auraTex.dispose();
      traceGeo.dispose();
      traceMat.dispose();
      guideGeo.dispose();
      guideMat.dispose();
      tipGeo.dispose();
      tipMat.dispose();
      tipGlowSprite.material.map?.dispose();
      tipGlowSprite.material.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      dimGeo.dispose();
      dimMat.dispose();
      renderer.dispose();
    };
  }, [scrollProgress]);

  if (!webglOk) {
    return <LaserPlate />;
  }

  return (
    <div
      ref={containerRef}
      data-cursor="DRAG 3D"
      className="brk relative aspect-[520/415] w-full cursor-grab overflow-visible border border-[var(--plate-line)] bg-[var(--plate)] shadow-[0_38px_110px_-38px_rgba(0,0,0,0.68)] select-none active:cursor-grabbing"
      style={{ '--bl': '26px', contain: 'layout style' } as React.CSSProperties}
    >
      {/* Subtle studio vignette inside the frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          background: nightMode
            ? 'radial-gradient(65% 60% at 50% 48%, rgba(217,20,30,0.18), rgba(12,9,10,0.92) 82%)'
            : 'radial-gradient(65% 60% at 50% 48%, rgba(255,255,255,0.08), rgba(18,14,15,0.92) 84%)',
        }}
      />

      {/* WebGL Canvas Host (isolated compositor layer for silky scrolling) */}
      <div
        ref={canvasHostRef}
        className="absolute inset-0 overflow-hidden will-change-transform"
        style={{ contain: 'strict' }}
      />

      {/* Top architectural console status bar */}
      <div className="pointer-events-none absolute top-3.5 right-4 left-4 flex items-center justify-between gap-2 font-mono-tech text-[0.58rem] tracking-[0.16em] text-white/65 uppercase sm:text-[0.62rem]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]"
            style={{ boxShadow: '0 0 8px var(--glow)' }}
          />
          3D ACP Sign · Interactive
        </span>
        <span className="hidden text-white/55 sm:inline">Drag to inspect 360°</span>
      </div>

      {/* Bottom Interactive Micro-HUD Controls (no backdrop-blur over live WebGL = zero GPU readback stall) */}
      <div className="absolute right-3 bottom-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExploded((v) => !v);
            }}
            data-cursor={exploded ? 'ASSEMBLE' : 'EXPLODE'}
            className={`font-mono-tech inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-[0.58rem] font-medium tracking-[0.14em] uppercase transition-colors sm:text-[0.62rem] ${
              exploded
                ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-white shadow-[0_0_14px_var(--glow)]'
                : 'border-white/18 bg-[#120e0f]/88 text-white/90 hover:border-[var(--accent)] hover:text-white'
            }`}
          >
            <Layers className="h-3 w-3" aria-hidden="true" />
            <span>{exploded ? 'Assemble' : 'Explode CAD'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              replayLaserRef.current?.();
            }}
            data-cursor="LASER"
            className="font-mono-tech inline-flex cursor-pointer items-center gap-1.5 border border-white/18 bg-[#120e0f]/88 px-2.5 py-1.5 text-[0.58rem] font-medium tracking-[0.14em] text-white/90 uppercase transition-colors hover:border-[var(--accent)] hover:text-white sm:text-[0.62rem]"
          >
            <RotateCcw className="h-3 w-3 text-[#ff5a62]" aria-hidden="true" />
            <span>Laser</span>
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setNightMode((v) => !v);
          }}
          aria-label={nightMode ? 'Switch 3D sign to studio lighting' : 'Switch 3D sign to after-dark neon lighting'}
          data-cursor={nightMode ? 'STUDIO' : 'NIGHT'}
          className="font-mono-tech inline-flex cursor-pointer items-center gap-1.5 border border-white/18 bg-[#120e0f]/88 px-2.5 py-1.5 text-[0.58rem] font-medium tracking-[0.14em] text-white/90 uppercase transition-colors hover:border-[var(--accent)] hover:text-white sm:text-[0.62rem]"
        >
          {nightMode ? (
            <>
              <Sparkles className="h-3 w-3 text-[#ff5a62]" aria-hidden="true" />
              <span>After Dark</span>
            </>
          ) : (
            <>
              <Sun className="h-3 w-3 text-amber-300" aria-hidden="true" />
              <span>Studio</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
