import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import type { ShowcaseItem } from '../../data/site';

interface ShowcaseRing3DProps {
  items: ShowcaseItem[];
  onSelectItem: (item: ShowcaseItem) => void;
}

/**
 * Interactive 3D Cylindrical Lightbox Exhibition Ring displaying featured JMD Décor
 * installations as glowing framed aluminum lightbox panels in WebGL space.
 * Supports drag inertia spinning, arrow navigation, auto-drift, and click-to-zoom.
 */
export function ShowcaseRing3D({ items, onSelectItem }: ShowcaseRing3DProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [webglOk, setWebglOk] = useState(true);

  const angleRef = useRef(0);
  const targetAngleRef = useRef(0);
  const velRef = useRef(0);
  const onSelectRef = useRef(onSelectItem);
  useEffect(() => {
    onSelectRef.current = onSelectItem;
  }, [onSelectItem]);
  const count = items.length;
  const stepAngle = (Math.PI * 2) / Math.max(1, count);

  const rotateBy = (dir: number) => {
    targetAngleRef.current += dir * stepAngle;
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const host = hostRef.current;
    if (!wrap || !host || count === 0) return;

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
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglOk(false);
      return;
    }

    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c090a, 0.058);

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 60);
    camera.position.set(0, 0.45, 10.6);
    camera.lookAt(0, 0, 0);

    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    // Subtle reflective crimson floor halo ring
    const floorRingGeo = new THREE.RingGeometry(4.65, 5.15, 72);
    floorRingGeo.rotateX(-Math.PI / 2);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0xff3a45,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.position.y = -2.05;
    scene.add(floorRing);

    const loader = new THREE.TextureLoader();
    const radius = 5.35;
    const panelMeshes: THREE.Mesh[] = [];
    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const disposableTex: THREE.Texture[] = [];

    items.forEach((item, idx) => {
      const theta = idx * stepAngle;
      const ratio = Math.min(1.55, Math.max(0.75, item.width / item.height));
      const h = 2.45;
      const w = h * ratio;

      const group = new THREE.Group();
      group.position.set(Math.sin(theta) * radius, 0, Math.cos(theta) * radius);
      group.rotation.y = theta;

      // Dark anodized lightbox housing behind photo
      const frameGeo = new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.18);
      disposableGeos.push(frameGeo);
      const frameMat = new THREE.MeshBasicMaterial({ color: 0x1a1416 });
      disposableMats.push(frameMat);
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      frameMesh.position.z = -0.1;
      group.add(frameMesh);

      // Crimson LED edge trim outline
      const edgeGeo = new THREE.EdgesGeometry(frameGeo);
      disposableGeos.push(edgeGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xff3a45,
        transparent: true,
        opacity: 0.45,
      });
      disposableMats.push(edgeMat);
      const edgeLine = new THREE.LineSegments(edgeGeo, edgeMat);
      edgeLine.position.z = -0.095;
      group.add(edgeLine);

      // Photo plane (uses public asset path)
      const imgGeo = new THREE.PlaneGeometry(w, h);
      disposableGeos.push(imgGeo);
      const imgMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1,
      });
      disposableMats.push(imgMat);

      const tex = loader.load(
        item.src,
        (loaded) => {
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.anisotropy = 4;
          imgMat.map = loaded;
          imgMat.needsUpdate = true;
        },
        undefined,
        () => {
          imgMat.color.setHex(0x2a2224);
          imgMat.needsUpdate = true;
        },
      );
      tex.colorSpace = THREE.SRGBColorSpace;
      imgMat.map = tex;
      disposableTex.push(tex);

      const imgMesh = new THREE.Mesh(imgGeo, imgMat);
      imgMesh.userData = { index: idx, edgeMat, imgMat };
      group.add(imgMesh);
      panelMeshes.push(imgMesh);

      ringGroup.add(group);
    });

    // Interaction: Drag inertia & raycast click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let draggedDist = 0;
    let lastX = 0;
    let hoveredIdx = -1;
    let autoSpin = true;
    let inView = true;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      autoSpin = false;
      draggedDist = 0;
      lastX = e.clientX;
      velRef.current = 0;
      wrap.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!inView && !isDragging) return;
      const rect = wrap.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        draggedDist += Math.abs(dx);
        const delta = dx * 0.0052;
        targetAngleRef.current += delta;
        velRef.current = delta;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(panelMeshes, false);
        hoveredIdx = hits.length > 0 ? (hits[0].object.userData.index as number) : -1;
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      wrap.releasePointerCapture?.(e.pointerId);

      // Click (barely dragged) -> open lightbox or rotate to front!
      if (draggedDist < 8) {
        const rect = wrap.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(panelMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.index as number;
          const item = items[idx];
          if (idx === activeIdxRef.current) {
            onSelectRef.current(item);
          } else {
            // Smoothly snap clicked panel to the front
            const target = -idx * stepAngle;
            const current = targetAngleRef.current;
            const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
            targetAngleRef.current = current + diff;
          }
        }
      } else {
        // Momentum glide
        targetAngleRef.current += velRef.current * 8;
      }
    };

    wrap.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    const activeIdxRef = { current: 0 };

    const resize = () => {
      const r = host.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 12.2 : 10.6;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
    });
    io.observe(wrap);

    let rafId = 0;
    let prev = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!inView) return;

      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (autoSpin && hoveredIdx === -1) {
        targetAngleRef.current -= dt * 0.14;
      }

      angleRef.current += (targetAngleRef.current - angleRef.current) * Math.min(1, dt * 6.5);
      ringGroup.rotation.y = angleRef.current;

      // Subtle floating wave & highlight front-facing panel
      const norm = ((-angleRef.current % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const nearest = Math.round(norm / stepAngle) % count;
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIndex(nearest);
      }

      panelMeshes.forEach((mesh, i) => {
        const edgeMat = mesh.userData.edgeMat as THREE.LineBasicMaterial;
        const imgMat = mesh.userData.imgMat as THREE.MeshBasicMaterial;
        const isFront = i === nearest;
        const isHov = i === hoveredIdx;
        const targetOpacity = isFront || isHov ? 1.0 : 0.34;
        edgeMat.opacity += (targetOpacity - edgeMat.opacity) * Math.min(1, dt * 7);
        const shade = isFront || isHov ? 1.0 : 0.62;
        imgMat.color.lerp(new THREE.Color(shade, shade, shade), Math.min(1, dt * 6));
        const grp = mesh.parent;
        if (grp) {
          const targetY = Math.sin(now * 0.001 + i * 0.9) * 0.1 + (isHov ? 0.14 : 0);
          grp.position.y += (targetY - grp.position.y) * Math.min(1, dt * 6);
        }
      });

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      floorRingGeo.dispose();
      floorRingMat.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTex.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [items, count, stepAngle]);

  if (!webglOk || count === 0) return null;

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div className="brk relative mt-10 overflow-hidden border border-[var(--plate-line)] bg-[#0c090a] text-[#f5eeee] shadow-[0_38px_100px_-40px_rgba(0,0,0,0.72)]" style={{ '--bl': '24px' } as React.CSSProperties}>
      {/* Ambient header inside 3D gallery stage */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3 font-mono-tech text-[0.64rem] tracking-[0.18em] text-white/65 uppercase">
        <span className="inline-flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]"
            style={{ boxShadow: '0 0 8px var(--glow)' }}
          />
          Featured 3D Exhibition Ring
        </span>
        <span className="tabular-nums text-white/50">
          {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} · Drag or click
        </span>
      </div>

      {/* 3D WebGL Gallery Stage */}
      <div
        ref={wrapRef}
        data-cursor="DRAG / ZOOM"
        className="relative h-[340px] w-full cursor-grab select-none active:cursor-grabbing sm:h-[410px] lg:h-[460px]"
        style={{
          background: 'radial-gradient(60% 70% at 50% 52%, rgba(217,20,30,0.16), #0c090a 78%)',
        }}
      >
        <div ref={hostRef} className="h-full w-full" />

        {/* Left/Right navigation buttons */}
        <button
          type="button"
          onClick={() => rotateBy(1)}
          aria-label="Previous featured installation"
          className="absolute top-1/2 left-3 z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] sm:left-5 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => rotateBy(-1)}
          aria-label="Next featured installation"
          className="absolute top-1/2 right-3 z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] sm:right-5 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Active installation footer bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-black/45 px-5 py-3.5">
        <div className="min-w-0">
          <p className="font-display text-2xl leading-none font-extrabold tracking-wide uppercase">
            {activeItem.name}
          </p>
          <p className="font-mono-tech mt-1 text-[0.65rem] tracking-[0.14em] text-[#ff5a62] uppercase">
            {activeItem.tag}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectItem(activeItem)}
          data-cursor="ZOOM"
          className="font-mono-tech btn-chamfer inline-flex cursor-pointer items-center gap-2 bg-[var(--accent)] px-4 py-2.5 text-[0.66rem] font-medium tracking-[0.14em] text-white uppercase"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspect full size</span>
        </button>
      </div>
    </div>
  );
}
