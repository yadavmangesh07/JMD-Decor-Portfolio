import { useEffect, useRef, useState } from 'react';
import type { MotionValue } from 'framer-motion';
import * as THREE from 'three';
import {
  createBlueprintGridTexture,
  createGlowTexture,
  createJmdSignAssembly,
  sampleChamferedPerimeter,
} from './jmdGeometry';

interface ProcessScene3DProps {
  progress: MotionValue<number>;
}

const MAX_CNC_SPARKS = 80;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Unbroken, scroll-choreographed 8-stage 3D WebGL Fabrication Rig.
 * Reads `progress.get()` directly inside requestAnimationFrame for 60fps
 * silky cinema transitions with zero React re-renders per scroll frame.
 *
 * Stages:
 * 01 (0.00 - 0.125): Order & Brief — Blueprint wireframe sign materializes
 * 02 (0.125 - 0.25): Site Survey & CAD — Laser elevation scan plane sweeps across
 * 03 (0.25 - 0.375): Material & LED Spec — 4-layer exploded isometric stack
 * 04 (0.375 - 0.50): CNC & Fabrication — Close-up router spindle + sparks
 * 05 (0.50 - 0.625): Bench QA & Light Test — Layers clamp & LEDs ignite to 100%
 * 06 (0.625 - 0.75): Packing & Delivery — Protective transit crate cage closes around
 * 07 (0.75 - 0.875): Site Installation — Storefront facade + rigging hoist lowering
 * 08 (0.875 - 1.00): After-Sales Support — 360° telemetry orbit with diagnostic rings
 */
export function ProcessScene3D({ progress }: ProcessScene3DProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const host = hostRef.current;
    if (!wrap || !host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x120e0f, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x120e0f, 0.042);

    const camera = new THREE.PerspectiveCamera(35, 600 / 390, 0.1, 80);
    camera.position.set(0, 0.6, 9.6);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xf5eeee, 0x1a1214, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 8, 7);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xff3a45, 1.5);
    rim.position.set(-6, 3, -5);
    scene.add(rim);

    const glowPt = new THREE.PointLight(0xff2a38, 3.0, 14, 1.6);
    glowPt.position.set(0, 0.2, 2.4);
    scene.add(glowPt);

    // Architectural drafting floor
    const gridTex = createBlueprintGridTexture(true);
    gridTex.repeat.set(6, 6);
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshBasicMaterial({
      map: gridTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -2.45;
    scene.add(floor);

    // Root pivot for user drag override
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    // Core 3D Sign Assembly
    const sign = createJmdSignAssembly(true);
    orbitGroup.add(sign.root);

    // Stage 02: Sweeping Laser Elevation Scanner Plane
    const scanGeo = new THREE.PlaneGeometry(0.06, 4.7);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0xff3a45,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanBar = new THREE.Mesh(scanGeo, scanMat);
    scanBar.position.set(0, 0, 0.85);
    orbitGroup.add(scanBar);

    const scanHaloGeo = new THREE.PlaneGeometry(0.95, 4.8);
    const scanHaloMat = new THREE.MeshBasicMaterial({
      map: createGlowTexture('rgba(255,58,69,0.55)', 'rgba(255,30,45,0.12)'),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanHalo = new THREE.Mesh(scanHaloGeo, scanHaloMat);
    scanBar.add(scanHalo);

    // Stage 04: Articulated CNC Router Spindle Head + Sparks
    const cncGroup = new THREE.Group();
    const cncBodyGeo = new THREE.CylinderGeometry(0.18, 0.14, 0.65, 20);
    cncBodyGeo.rotateX(Math.PI / 2);
    const cncMat = new THREE.MeshStandardMaterial({ color: 0xded8d9, metalness: 0.92, roughness: 0.22 });
    const cncBody = new THREE.Mesh(cncBodyGeo, cncMat);
    cncBody.position.z = 0.65;
    const cncBitGeo = new THREE.ConeGeometry(0.075, 0.4, 16);
    cncBitGeo.rotateX(-Math.PI / 2);
    const cncBit = new THREE.Mesh(cncBitGeo, new THREE.MeshBasicMaterial({ color: 0xffb36b }));
    cncBit.position.z = 0.2;
    cncGroup.add(cncBody, cncBit);
    cncGroup.visible = false;
    sign.root.add(cncGroup);

    const cncPerimeter = sampleChamferedPerimeter(sign.plateWidth + 0.04, sign.plateHeight + 0.04, 0.28, 220);
    const spPos = new Float32Array(MAX_CNC_SPARKS * 3);
    const spVel = new Float32Array(MAX_CNC_SPARKS * 3);
    const spLife = new Float32Array(MAX_CNC_SPARKS);
    const spMax = new Float32Array(MAX_CNC_SPARKS);
    for (let i = 0; i < MAX_CNC_SPARKS; i++) {
      spPos[i * 3 + 1] = -999;
      spLife[i] = 1;
      spMax[i] = 0.5;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      color: 0xffa660,
      size: 0.095,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spPts = new THREE.Points(spGeo, spMat);
    sign.root.add(spPts);
    let spIdx = 0;

    // Stage 05: QA Photometric Diagnostic Ring
    const qaRingGeo = new THREE.TorusGeometry(3.45, 0.025, 12, 80);
    const qaRingMat = new THREE.MeshBasicMaterial({
      color: 0xff4c57,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const qaRing = new THREE.Mesh(qaRingGeo, qaRingMat);
    qaRing.position.z = 0.15;
    orbitGroup.add(qaRing);

    // Stage 06: Protective Transit Crate Cage + Crimson Strapping
    const crateGroup = new THREE.Group();
    const crateBoxGeo = new THREE.BoxGeometry(6.35, 4.55, 1.35);
    const crateEdgeGeo = new THREE.EdgesGeometry(crateBoxGeo);
    const crateEdgeMat = new THREE.LineBasicMaterial({
      color: 0xf5d4a8,
      transparent: true,
      opacity: 0,
    });
    const crateEdges = new THREE.LineSegments(crateEdgeGeo, crateEdgeMat);
    crateGroup.add(crateEdges);

    const strapGeo = new THREE.BoxGeometry(0.18, 4.62, 1.42);
    const strapMat = new THREE.MeshStandardMaterial({
      color: 0xff313c,
      emissive: 0xd9141e,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0,
    });
    for (const sx of [-1.75, 1.75]) {
      const strap = new THREE.Mesh(strapGeo, strapMat);
      strap.position.x = sx;
      crateGroup.add(strap);
    }
    orbitGroup.add(crateGroup);

    // Stage 07: Architectural Storefront Facade Wall & Rigging Cables
    const facadeGroup = new THREE.Group();
    const wallGeo = new THREE.BoxGeometry(10.8, 6.2, 0.55);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x221b1c,
      roughness: 0.65,
      metalness: 0.25,
      transparent: true,
      opacity: 0,
    });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(0, 0.2, -0.85);
    facadeGroup.add(wall);

    const cableMat = new THREE.LineBasicMaterial({ color: 0xdcd6d6, transparent: true, opacity: 0 });
    const cableGeos: THREE.BufferGeometry[] = [];
    for (const cx of [-2.05, 2.05]) {
      const cg = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(cx, 1.9, 0.05),
        new THREE.Vector3(cx, 6.2, 0.05),
      ]);
      cableGeos.push(cg);
      const cable = new THREE.Line(cg, cableMat);
      facadeGroup.add(cable);
    }
    orbitGroup.add(facadeGroup);

    // Stage 08: Dual Orbital After-Sales Support Telemetry Rings
    const supRing1Geo = new THREE.TorusGeometry(3.85, 0.022, 12, 96);
    const supRing2Geo = new THREE.TorusGeometry(4.28, 0.016, 12, 96);
    const supRingMat = new THREE.MeshBasicMaterial({
      color: 0xff5a62,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const supRing1 = new THREE.Mesh(supRing1Geo, supRingMat);
    const supRing2 = new THREE.Mesh(supRing2Geo, supRingMat);
    supRing1.rotation.x = Math.PI * 0.36;
    supRing2.rotation.x = -Math.PI * 0.28;
    supRing2.rotation.y = Math.PI * 0.16;
    orbitGroup.add(supRing1, supRing2);

    // Interactive drag override
    let dragX = 0;
    let dragY = 0;
    let dragging = false;
    let lx = 0;
    let ly = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      wrap.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      dragY += (e.clientX - lx) * 0.008;
      dragX += (e.clientY - ly) * 0.006;
      dragX = Math.max(-0.55, Math.min(0.55, dragX));
      dragY = Math.max(-1.2, Math.min(1.2, dragY));
      lx = e.clientX;
      ly = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      wrap.releasePointerCapture?.(e.pointerId);
    };

    wrap.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    const resize = () => {
      const r = host.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let inView = true;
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
      const t = now * 0.001;
      const p = Math.max(0, Math.min(1, progress.get()));

      if (!dragging) {
        dragX *= Math.pow(0.94, dt * 60);
        dragY *= Math.pow(0.94, dt * 60);
      }

      // Compute smooth stage weights
      const wOrder = 1 - smoothstep(0.09, 0.16, p);
      const wSurvey = smoothstep(0.1, 0.16, p) * (1 - smoothstep(0.22, 0.28, p));
      const wExplode = smoothstep(0.22, 0.3, p) * (1 - smoothstep(0.36, 0.43, p));
      const wCnc = smoothstep(0.35, 0.41, p) * (1 - smoothstep(0.49, 0.55, p));
      const wQa = smoothstep(0.48, 0.55, p) * (1 - smoothstep(0.62, 0.68, p));
      const wCrate = smoothstep(0.61, 0.67, p) * (1 - smoothstep(0.74, 0.8, p));
      const wInstall = smoothstep(0.73, 0.79, p) * (1 - smoothstep(0.87, 0.93, p));
      const wSupport = smoothstep(0.86, 0.93, p);

      // Camera choreography across the 8 stations
      const targetRotY =
        -0.36 * wOrder +
        0.18 * wSurvey +
        -0.68 * wExplode +
        0.42 * wCnc +
        0.0 * wQa +
        -0.52 * wCrate +
        0.22 * wInstall +
        Math.sin(t * 0.5) * 0.42 * wSupport +
        dragY;

      const targetRotX =
        0.24 * wOrder +
        0.06 * wSurvey +
        0.34 * wExplode +
        0.16 * wCnc +
        0.04 * wQa +
        0.28 * wCrate +
        -0.06 * wInstall +
        0.14 * wSupport +
        dragX;

      orbitGroup.rotation.y += (targetRotY - orbitGroup.rotation.y) * Math.min(1, dt * 4.5);
      orbitGroup.rotation.x += (targetRotX - orbitGroup.rotation.x) * Math.min(1, dt * 4.5);

      const camZ = 9.8 + wExplode * 1.4 - wCnc * 1.35 + wInstall * 1.15 + wSupport * 0.75;
      camera.position.z += (camZ - camera.position.z) * Math.min(1, dt * 4.0);

      // Stage 01: CAD Wireframe blend
      sign.wireframeGroup.visible = wOrder > 0.05 || wSurvey > 0.1;
      sign.materials.wireframe.opacity = Math.max(wOrder * 0.95, wSurvey * 0.55);

      // Stage 02: Laser elevation scanner sweep
      scanMat.opacity = wSurvey * 0.85;
      scanHaloMat.opacity = wSurvey * 0.7;
      scanBar.position.x = Math.sin(t * 1.9) * 2.85;

      // Stage 03: True 3D exploded 4-layer stack
      sign.setExplode(wExplode * 1.0);

      // Stage 04: CNC Spindle + Sparks
      cncGroup.visible = wCnc > 0.08;
      if (cncGroup.visible) {
        const ptIdx = Math.floor(((t * 0.28) % 1) * cncPerimeter.length);
        const pt = cncPerimeter[Math.min(cncPerimeter.length - 1, ptIdx)];
        cncGroup.position.set(pt.x, pt.y, 0.08);
        const i = spIdx;
        spIdx = (spIdx + 1) % MAX_CNC_SPARKS;
        const i3 = i * 3;
        spPos[i3] = pt.x;
        spPos[i3 + 1] = pt.y;
        spPos[i3 + 2] = 0.24;
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.1 + Math.random() * 2.4;
        spVel[i3] = Math.cos(ang) * spd;
        spVel[i3 + 1] = Math.sin(ang) * spd + 1.0;
        spVel[i3 + 2] = 0.9 + Math.random() * 1.8;
        spLife[i] = 0;
        spMax[i] = 0.26 + Math.random() * 0.36;
      }
      spMat.opacity = wCnc * 0.92;
      for (let i = 0; i < MAX_CNC_SPARKS; i++) {
        const i3 = i * 3;
        if (spLife[i] < spMax[i]) {
          spLife[i] += dt;
          spVel[i3 + 1] -= 7.2 * dt;
          spPos[i3] += spVel[i3] * dt;
          spPos[i3 + 1] += spVel[i3 + 1] * dt;
          spPos[i3 + 2] += spVel[i3 + 2] * dt;
        } else {
          spPos[i3 + 1] = -999;
        }
      }
      spGeo.attributes.position.needsUpdate = true;

      // Stage 05: Bench QA 100% illumination pulse
      const litVal = 0.28 + wExplode * 0.4 + wCnc * 0.25 + wQa * 1.35 + wInstall * 1.15 + wSupport * 0.95;
      sign.setLit(litVal);
      glowPt.intensity = 1.2 + litVal * 2.8;
      qaRingMat.opacity = wQa * (0.55 + Math.sin(t * 4) * 0.2);
      qaRing.scale.setScalar(0.95 + wQa * (0.08 + Math.sin(t * 3.2) * 0.04));

      // Stage 06: Transit Crate cage + Crimson straps
      crateEdgeMat.opacity = wCrate * 0.85;
      strapMat.opacity = wCrate * 0.92;
      crateGroup.scale.setScalar(1.22 - wCrate * 0.22);

      // Stage 07: Facade installation + lowering hoist
      wallMat.opacity = wInstall * 0.94;
      cableMat.opacity = wInstall * 0.72;
      const hoistLift = wInstall * Math.max(0, Math.sin(t * 1.15) * 0.45 + 0.25) * 0.55;
      sign.root.position.y = hoistLift;

      // Stage 08: After-sales support orbiting telemetry rings
      supRingMat.opacity = wSupport * 0.72;
      supRing1.rotation.z = t * 0.55;
      supRing2.rotation.z = -t * 0.38;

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
      sign.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      gridTex.dispose();
      scanGeo.dispose();
      scanMat.dispose();
      scanHaloGeo.dispose();
      scanHaloMat.map?.dispose();
      scanHaloMat.dispose();
      cncBodyGeo.dispose();
      cncBitGeo.dispose();
      cncMat.dispose();
      spGeo.dispose();
      spMat.dispose();
      qaRingGeo.dispose();
      qaRingMat.dispose();
      crateBoxGeo.dispose();
      crateEdgeGeo.dispose();
      crateEdgeMat.dispose();
      strapGeo.dispose();
      strapMat.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      cableGeos.forEach((g) => g.dispose());
      cableMat.dispose();
      (cncBit.material as THREE.Material).dispose();
      supRing1Geo.dispose();
      supRing2Geo.dispose();
      supRingMat.dispose();
      renderer.dispose();
    };
  }, [progress]);

  if (fallback) {
    return (
      <div className="grid aspect-[600/390] w-full place-items-center bg-[var(--plate)] p-8 text-center">
        <p className="font-mono-tech text-xs tracking-[0.16em] text-[var(--plate-muted)] uppercase">
          Interactive 3D blueprint preview unavailable in reduced-motion mode.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      data-cursor="DRAG 3D"
      className="relative aspect-[600/390] w-full cursor-grab overflow-hidden bg-[#120e0f] select-none active:cursor-grabbing"
    >
      <div ref={hostRef} className="h-full w-full" />
      <span className="font-mono-tech pointer-events-none absolute right-3 bottom-3 bg-black/45 px-2 py-1 text-[0.55rem] tracking-[0.16em] text-white/50 uppercase backdrop-blur-sm">
        Scroll synced · Drag to orbit
      </span>
    </div>
  );
}
