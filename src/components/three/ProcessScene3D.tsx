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

const MAX_CNC_SPARKS = 120;
const DUST_COUNT = 160;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Full-bleed continuous 8-stage 3D WebGL Cinema Experience driven by scroll progress (0..1).
 * Uses CatmullRomCurve3 camera & look-at splines plus distinct physical 3D props for every stage
 * so scrolling feels like one unbroken keynote film from brief → fabrication → installation → support.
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
    renderer.setClearColor(0x0c090a, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c090a, 0.028);

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 120);

    // Smooth cinematic camera spline across 8 distinct storytelling angles
    const camPosCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.8, 6.2, 7.6),   // 01 Order: High overhead drafting table look
        new THREE.Vector3(3.6, 0.9, 9.2),    // 02 Survey: Eye-level architectural laser scan sweep
        new THREE.Vector3(-5.8, 3.6, 8.2),   // 03 Spec: Dramatic isometric exploded cutaway
        new THREE.Vector3(2.4, 2.8, 6.4),    // 04 Build: Tight CNC gantry workshop close-up
        new THREE.Vector3(0.0, 0.1, 8.2),    // 05 QA: Dead-center darkroom luminance check
        new THREE.Vector3(-5.4, 2.4, 10.6),  // 06 Deliver: Pulled-back highway shipping crate
        new THREE.Vector3(3.2, -0.4, 12.6),  // 07 Install: Low-angle storefront hoist hero reveal
        new THREE.Vector3(-2.6, 1.8, 12.2),  // 08 Support: Wide majestic telemetry showcase orbit
      ],
      false,
      'catmullrom',
      0.45,
    );

    const camLookCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, -0.2, 0),
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, 0.2),
        new THREE.Vector3(0.2, 0.1, 0.3),
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0.5, -0.8),
        new THREE.Vector3(0, 0.1, -0.4),
      ],
      false,
      'catmullrom',
      0.45,
    );

    // Lighting rig
    const hemi = new THREE.HemisphereLight(0xf5eeee, 0x160f11, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff3a45, 1.8);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    const signGlow = new THREE.PointLight(0xff2835, 3.2, 18, 1.5);
    signGlow.position.set(0, 0.2, 2.4);
    scene.add(signGlow);

    const storefrontWash = new THREE.PointLight(0xffc99e, 0, 20, 1.6);
    storefrontWash.position.set(0, -2.1, 1.8);
    scene.add(storefrontWash);

    // Architectural drafting floor grid
    const gridTex = createBlueprintGridTexture(true);
    gridTex.repeat.set(10, 10);
    const floorGeo = new THREE.PlaneGeometry(46, 46);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshBasicMaterial({
      map: gridTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -2.85;
    scene.add(floor);

    // Ambient floating dust motes for real atmospheric cinema depth
    const dustPos = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 24;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffc6c9,
      size: 0.055,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // User drag-orbit offset group
    const worldPivot = new THREE.Group();
    scene.add(worldPivot);

    // Core 3D Sign Assembly (exact extruded JMD mark + 4 layers)
    const sign = createJmdSignAssembly(true);
    worldPivot.add(sign.root);

    // Extra deep exploded separation overrides so Stage 03 looks dramatic!
    const applyDeepExplode = (amount: number) => {
      const a = Math.max(0, Math.min(1, amount));
      sign.backplateGroup.position.z = -a * 2.1;
      sign.subframeGroup.position.z = -a * 0.85;
      sign.haloGroup.position.z = a * 0.35;
      sign.ledGroup.position.z = a * 0.85;
      sign.standoffsGroup.position.z = a * 1.15;
      sign.lettersGroup.position.z = a * 2.35;
      sign.wireframeGroup.position.z = a * 2.35;
    };

    // --- STAGE 01: Drafting Blueprint Table & Approval Stamp ---
    const bpGroup = new THREE.Group();
    const bpSheetGeo = new THREE.PlaneGeometry(8.2, 5.4);
    bpSheetGeo.rotateX(-Math.PI / 2);
    const bpSheetMat = new THREE.MeshBasicMaterial({
      color: 0x1a1416,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const bpSheet = new THREE.Mesh(bpSheetGeo, bpSheetMat);
    bpSheet.position.y = -2.25;
    bpGroup.add(bpSheet);

    const bpFrameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(8.2, 0.06, 5.4));
    const bpFrameMat = new THREE.LineBasicMaterial({ color: 0xff3a45, transparent: true, opacity: 0 });
    const bpFrame = new THREE.LineSegments(bpFrameGeo, bpFrameMat);
    bpFrame.position.y = -2.22;
    bpGroup.add(bpFrame);

    const stampRingGeo = new THREE.RingGeometry(1.1, 1.24, 48);
    stampRingGeo.rotateX(-Math.PI / 2);
    const stampRingMat = new THREE.MeshBasicMaterial({
      color: 0xff3a45,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const stampRing = new THREE.Mesh(stampRingGeo, stampRingMat);
    stampRing.position.set(2.8, -2.18, 1.65);
    bpGroup.add(stampRing);
    worldPivot.add(bpGroup);

    // --- STAGE 02: Sweeping Volumetric Laser Elevation Curtain + Survey Beacons ---
    const scanGroup = new THREE.Group();
    const scanBeamGeo = new THREE.PlaneGeometry(0.08, 5.6);
    const scanBeamMat = new THREE.MeshBasicMaterial({
      color: 0xff3a45,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanBeam = new THREE.Mesh(scanBeamGeo, scanBeamMat);
    scanBeam.rotation.y = Math.PI / 2;
    scanBeam.position.z = 0.2;
    scanGroup.add(scanBeam);

    const scanCurtainGeo = new THREE.PlaneGeometry(2.8, 5.6);
    const scanCurtainMat = new THREE.MeshBasicMaterial({
      map: createGlowTexture('rgba(255,58,69,0.72)', 'rgba(255,20,34,0.18)'),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanCurtain = new THREE.Mesh(scanCurtainGeo, scanCurtainMat);
    scanCurtain.position.z = 0.9;
    scanBeam.add(scanCurtain);

    const beaconGeo = new THREE.OctahedronGeometry(0.14, 0);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff6b72, transparent: true, opacity: 0 });
    const beacons: THREE.Mesh[] = [];
    const beaconCoords: [number, number][] = [
      [-2.85, 1.95], [2.85, 1.95], [-2.85, -1.95], [2.85, -1.95], [0, 1.95], [0, -1.95],
    ];
    beaconCoords.forEach(([bx, by]) => {
      const bm = new THREE.Mesh(beaconGeo, beaconMat.clone());
      bm.position.set(bx, by, 0.4);
      scanGroup.add(bm);
      beacons.push(bm);
    });
    worldPivot.add(scanGroup);

    // --- STAGE 03: Extended Exploded Projection Guide Lines ---
    const extGuideGeo = new THREE.BufferGeometry();
    const extGuidePts: number[] = [];
    const gx = sign.plateWidth / 2 - 0.35;
    const gy = sign.plateHeight / 2 - 0.35;
    for (const [cx, cy] of [[-gx, gy], [gx, gy], [-gx, -gy], [gx, -gy]]) {
      extGuidePts.push(cx, cy, -2.15, cx, cy, 2.45);
    }
    extGuideGeo.setAttribute('position', new THREE.Float32BufferAttribute(extGuidePts, 3));
    const extGuideMat = new THREE.LineDashedMaterial({
      color: 0xff4a55,
      dashSize: 0.16,
      gapSize: 0.12,
      transparent: true,
      opacity: 0,
    });
    const extGuides = new THREE.LineSegments(extGuideGeo, extGuideMat);
    extGuides.computeLineDistances();
    worldPivot.add(extGuides);

    // --- STAGE 04: Real Articulated Overhead CNC Gantry Bridge + Router Spindle + Sparks ---
    const gantryGroup = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x3b3335,
      metalness: 0.88,
      roughness: 0.28,
      transparent: true,
      opacity: 0,
    });
    const accentRailMat = new THREE.MeshStandardMaterial({
      color: 0xff3a45,
      emissive: 0xd9141e,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0,
    });

    const sideRailGeo = new THREE.BoxGeometry(0.18, 5.2, 0.28);
    const leftRail = new THREE.Mesh(sideRailGeo, steelMat);
    leftRail.position.set(-3.35, 0, 0.85);
    const rightRail = new THREE.Mesh(sideRailGeo, steelMat);
    rightRail.position.set(3.35, 0, 0.85);
    gantryGroup.add(leftRail, rightRail);

    const bridgeGeo = new THREE.BoxGeometry(7.0, 0.28, 0.34);
    const bridgeBar = new THREE.Mesh(bridgeGeo, steelMat);
    bridgeBar.position.set(0, 0, 1.02);
    const bridgeStripe = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.06, 0.36), accentRailMat);
    bridgeBar.add(bridgeStripe);
    gantryGroup.add(bridgeBar);

    const carriageGroup = new THREE.Group();
    const spindleHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.85, 20).rotateX(Math.PI / 2),
      steelMat,
    );
    spindleHousing.position.z = 0.55;
    const spindleBit = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.45, 16).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffc07a }),
    );
    spindleBit.position.z = 0.05;
    const sparkCore = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,255,255,1)', 'rgba(255,105,50,0.85)'),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sparkCore.scale.set(1.2, 1.2, 1);
    sparkCore.position.z = -0.14;
    carriageGroup.add(spindleHousing, spindleBit, sparkCore);
    bridgeBar.add(carriageGroup);
    worldPivot.add(gantryGroup);

    // CNC cutting perimeter + spark shower
    const cncPath = sampleChamferedPerimeter(sign.plateWidth + 0.06, sign.plateHeight + 0.06, 0.28, 220);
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
      color: 0xffb36b,
      size: 0.11,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spPts = new THREE.Points(spGeo, spMat);
    worldPivot.add(spPts);
    let spCursor = 0;

    // --- STAGE 05: Triple Photometric QA Diagnostic Rings ---
    const qaGroup = new THREE.Group();
    const qaRings: THREE.Mesh[] = [];
    const qaGeos: THREE.BufferGeometry[] = [];
    const qaMats: THREE.MeshBasicMaterial[] = [];
    for (let r = 0; r < 3; r++) {
      const rg = new THREE.TorusGeometry(2.9 + r * 0.72, 0.025, 12, 96);
      const rm = new THREE.MeshBasicMaterial({
        color: r === 1 ? 0xffffff : 0xff3a45,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(rg, rm);
      mesh.position.z = 0.18;
      qaGroup.add(mesh);
      qaRings.push(mesh);
      qaGeos.push(rg);
      qaMats.push(rm);
    }
    worldPivot.add(qaGroup);

    // --- STAGE 06: Slatted Industrial Shipping Crate + Highway Speed Rails ---
    const crateGroup = new THREE.Group();
    const crateMat = new THREE.MeshStandardMaterial({
      color: 0x8f6f4c,
      roughness: 0.85,
      metalness: 0.1,
      transparent: true,
      opacity: 0,
    });
    const strapMat = new THREE.MeshStandardMaterial({
      color: 0xff2835,
      emissive: 0xd9141e,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0,
    });
    const crateGeos: THREE.BufferGeometry[] = [];

    // Protective slat beams top/bottom/front/back
    const slatHGeo = new THREE.BoxGeometry(6.45, 0.24, 1.48);
    const slatVGeo = new THREE.BoxGeometry(0.24, 4.7, 1.48);
    crateGeos.push(slatHGeo, slatVGeo);
    for (const sy of [-2.22, 0, 2.22]) {
      const m = new THREE.Mesh(slatHGeo, crateMat);
      m.position.y = sy;
      crateGroup.add(m);
    }
    for (const sx of [-3.12, 3.12]) {
      const m = new THREE.Mesh(slatVGeo, crateMat);
      m.position.x = sx;
      crateGroup.add(m);
    }
    const strapGeo = new THREE.BoxGeometry(0.22, 4.82, 1.56);
    crateGeos.push(strapGeo);
    for (const sx of [-1.65, 1.65]) {
      const s = new THREE.Mesh(strapGeo, strapMat);
      s.position.x = sx;
      crateGroup.add(s);
    }
    worldPivot.add(crateGroup);

    // Highway luminous motion lanes underneath crate
    const laneGeo = new THREE.PlaneGeometry(0.12, 1.6);
    laneGeo.rotateX(-Math.PI / 2);
    const laneMat = new THREE.MeshBasicMaterial({
      color: 0xff4c57,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const lanes: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const ln = new THREE.Mesh(laneGeo, laneMat);
      ln.position.set(i % 2 === 0 ? -2.4 : 2.4, -2.78, -14 + Math.floor(i / 2) * 3.8);
      worldPivot.add(ln);
      lanes.push(ln);
    }

    // --- STAGE 07: Architectural Storefront Building Facade + Canopy + Crane Hoist Cables ---
    const storefrontGroup = new THREE.Group();
    const facadeMat = new THREE.MeshStandardMaterial({
      color: 0x1e181a,
      roughness: 0.62,
      metalness: 0.35,
      transparent: true,
      opacity: 0,
    });
    const facadeWall = new THREE.Mesh(new THREE.BoxGeometry(14.6, 8.8, 1.2), facadeMat);
    facadeWall.position.set(0, 0.9, -1.6);
    storefrontGroup.add(facadeWall);

    // Storefront awning ledge
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x2a2325,
      metalness: 0.72,
      roughness: 0.35,
      transparent: true,
      opacity: 0,
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.38, 2.2), canopyMat);
    canopy.position.set(0, -1.8, -0.45);
    storefrontGroup.add(canopy);

    // Warm lit showroom glass panels underneath the canopy
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0xffdfc2,
      transparent: true,
      opacity: 0,
    });
    for (const gxPos of [-4.2, -1.4, 1.4, 4.2]) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.2), glassMat);
      pane.position.set(gxPos, -3.15, -0.96);
      storefrontGroup.add(pane);
    }

    // Twin steel crane hoist cables lowering sign
    const cableMat = new THREE.LineBasicMaterial({ color: 0xe5dfdf, transparent: true, opacity: 0 });
    const cableGeos: THREE.BufferGeometry[] = [];
    const cables: THREE.Line[] = [];
    for (const cx of [-2.15, 2.15]) {
      const cg = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(cx, 1.9, 0),
        new THREE.Vector3(cx, 9.5, 0),
      ]);
      cableGeos.push(cg);
      const ln = new THREE.Line(cg, cableMat);
      storefrontGroup.add(ln);
      cables.push(ln);
    }
    worldPivot.add(storefrontGroup);

    // --- STAGE 08: 3 Counter-Rotating Orbital Telemetry Rings & Service Beacons ---
    const supportGroup = new THREE.Group();
    const supMat1 = new THREE.MeshBasicMaterial({ color: 0xff3a45, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const supMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const supRingA = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.024, 12, 110), supMat1);
    const supRingB = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.016, 12, 110), supMat2);
    const supRingC = new THREE.Mesh(new THREE.TorusGeometry(5.85, 0.018, 12, 110), supMat1);
    supRingA.rotation.x = Math.PI * 0.38;
    supRingB.rotation.x = -Math.PI * 0.24;
    supRingB.rotation.y = Math.PI * 0.22;
    supRingC.rotation.x = Math.PI * 0.14;
    supRingC.rotation.y = -Math.PI * 0.36;
    const nodeGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const nodeA = new THREE.Mesh(nodeGeo, supMat1);
    nodeA.position.x = 4.35;
    supRingA.add(nodeA);
    const nodeB = new THREE.Mesh(nodeGeo, supMat2);
    nodeB.position.y = 5.15;
    supRingB.add(nodeB);
    supportGroup.add(supRingA, supRingB, supRingC);
    worldPivot.add(supportGroup);

    // Drag-to-orbit override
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
      dragY += (e.clientX - lx) * 0.0065;
      dragX += (e.clientY - ly) * 0.005;
      dragX = Math.max(-0.45, Math.min(0.45, dragX));
      dragY = Math.max(-1.1, Math.min(1.1, dragY));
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

    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    let smoothP = 0;
    let rafId = 0;
    let prev = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = now * 0.001;

      const targetP = Math.max(0, Math.min(1, progress.get()));
      smoothP += (targetP - smoothP) * Math.min(1, dt * 6.5);

      if (!dragging) {
        dragX *= Math.pow(0.94, dt * 60);
        dragY *= Math.pow(0.94, dt * 60);
      }

      // Drive continuous Catmull-Rom camera spline strictly from scroll progress
      camPosCurve.getPointAt(smoothP, tmpPos);
      camLookCurve.getPointAt(smoothP, tmpLook);
      camera.position.copy(tmpPos);
      camera.lookAt(tmpLook);

      // Gentle ambient drift + user drag orbit
      worldPivot.rotation.y = dragY + Math.sin(t * 0.35) * 0.04;
      worldPivot.rotation.x = dragX;

      // Subtle floating dust drift
      dust.rotation.y = t * 0.015;

      // Stage activation weights (smooth cross-blends along the unbroken scroll film)
      const wOrder = 1 - smoothstep(0.09, 0.145, smoothP);
      const wSurvey = smoothstep(0.095, 0.15, smoothP) * (1 - smoothstep(0.22, 0.275, smoothP));
      const wSpec = smoothstep(0.22, 0.285, smoothP) * (1 - smoothstep(0.355, 0.41, smoothP));
      const wCnc = smoothstep(0.35, 0.405, smoothP) * (1 - smoothstep(0.48, 0.535, smoothP));
      const wQa = smoothstep(0.475, 0.535, smoothP) * (1 - smoothstep(0.61, 0.665, smoothP));
      const wDeliver = smoothstep(0.6, 0.66, smoothP) * (1 - smoothstep(0.735, 0.79, smoothP));
      const wInstall = smoothstep(0.73, 0.79, smoothP) * (1 - smoothstep(0.865, 0.915, smoothP));
      const wSupport = smoothstep(0.855, 0.92, smoothP);

      // 01: Drafting blueprint table & sign extruding upward
      bpSheetMat.opacity = wOrder * 0.9;
      bpFrameMat.opacity = wOrder * 0.85;
      stampRingMat.opacity = wOrder * (0.55 + Math.sin(t * 3.5) * 0.25);
      stampRing.scale.setScalar(0.92 + Math.sin(t * 2.5) * 0.08);
      sign.wireframeGroup.visible = wOrder > 0.05 || wSurvey > 0.08;
      sign.materials.wireframe.opacity = Math.max(wOrder * 0.95, wSurvey * 0.5);
      sign.lettersGroup.scale.z = lerp(1, 0.22 + (1 - wOrder) * 0.78, wOrder);

      // 02: Laser elevation scan sweeps linearly with scroll + gentle breathe
      const surveyLocal = Math.max(0, Math.min(1, (smoothP - 0.125) / 0.125));
      const scanX = lerp(-3.1, 3.1, surveyLocal);
      scanBeam.position.x = scanX;
      scanBeamMat.opacity = wSurvey * 0.95;
      scanCurtainMat.opacity = wSurvey * 0.72;
      beacons.forEach((b, i) => {
        const bm = b.material as THREE.MeshBasicMaterial;
        const passed = scanX >= beaconCoords[i][0] - 0.1;
        bm.opacity = wSurvey * (passed ? 0.95 : 0.22);
        b.rotation.y = t * 2 + i;
      });

      // 03: Deep dramatic 4-layer Exploded Stack driven continuously by scroll
      applyDeepExplode(wSpec);
      extGuideMat.opacity = wSpec * 0.72;

      // 04: Real articulated CNC gantry cutting the perimeter with flying sparks
      const cncLocal = Math.max(0, Math.min(1, (smoothP - 0.375) / 0.125));
      steelMat.opacity = wCnc * 0.95;
      accentRailMat.opacity = wCnc * 0.95;
      gantryGroup.visible = wCnc > 0.04;
      if (gantryGroup.visible) {
        const pIdx = Math.floor(((cncLocal * 1.35 + t * 0.08) % 1) * cncPath.length);
        const pt = cncPath[Math.min(cncPath.length - 1, pIdx)];
        bridgeBar.position.y = pt.y;
        carriageGroup.position.x = pt.x;
        sparkCore.scale.setScalar(0.95 + Math.sin(t * 28) * 0.25);

        for (let k = 0; k < 2; k++) {
          const i = spCursor;
          spCursor = (spCursor + 1) % MAX_CNC_SPARKS;
          const i3 = i * 3;
          spPos[i3] = pt.x;
          spPos[i3 + 1] = pt.y;
          spPos[i3 + 2] = 0.25;
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.4 + Math.random() * 3.0;
          spVel[i3] = Math.cos(ang) * spd;
          spVel[i3 + 1] = Math.sin(ang) * spd + 1.2;
          spVel[i3 + 2] = 1.0 + Math.random() * 2.2;
          spLife[i] = 0;
          spMax[i] = 0.28 + Math.random() * 0.4;
        }
      }
      spMat.opacity = wCnc * 0.96;
      for (let i = 0; i < MAX_CNC_SPARKS; i++) {
        const i3 = i * 3;
        if (spLife[i] < spMax[i]) {
          spLife[i] += dt;
          spVel[i3 + 1] -= 8.4 * dt;
          spPos[i3] += spVel[i3] * dt;
          spPos[i3 + 1] += spVel[i3 + 1] * dt;
          spPos[i3 + 2] += spVel[i3 + 2] * dt;
        } else {
          spPos[i3 + 1] = -999;
        }
      }
      spGeo.attributes.position.needsUpdate = true;

      // 05: Darkroom QA light wave + triple expanding rings
      const litIntensity =
        0.18 + wSurvey * 0.28 + wSpec * 0.52 + wCnc * 0.35 + wQa * 1.45 + wInstall * 1.2 + wSupport * 1.15;
      sign.setLit(litIntensity);
      signGlow.intensity = 1.0 + litIntensity * 3.2;
      qaRings.forEach((ring, r) => {
        const phase = (t * 0.65 + r * 0.33) % 1;
        ring.scale.setScalar(0.85 + phase * 0.52);
        qaMats[r].opacity = wQa * (1 - phase) * 0.85;
      });

      // 06: Slatted shipping crate slides shut + highway speed lanes rush backward
      crateMat.opacity = wDeliver * 0.94;
      strapMat.opacity = wDeliver * 0.96;
      crateGroup.scale.setScalar(lerp(1.38, 1.0, wDeliver));
      laneMat.opacity = wDeliver * 0.68;
      lanes.forEach((ln) => {
        ln.position.z += dt * 16 * wDeliver;
        if (ln.position.z > 14) ln.position.z -= 30;
      });

      // 07: Storefront facade rises & crane cables smoothly lower sign down into position
      const installLocal = Math.max(0, Math.min(1, (smoothP - 0.75) / 0.125));
      facadeMat.opacity = Math.max(wInstall, wSupport) * 0.96;
      canopyMat.opacity = Math.max(wInstall, wSupport) * 0.96;
      glassMat.opacity = Math.max(wInstall * smoothstep(0.45, 0.95, installLocal), wSupport) * 0.52;
      storefrontWash.intensity = Math.max(wInstall * installLocal, wSupport) * 4.5;
      cableMat.opacity = wInstall * (1 - smoothstep(0.75, 0.98, installLocal)) * 0.85;

      const dropY = wInstall * (1 - smoothstep(0.05, 0.82, installLocal)) * 3.8;
      sign.root.position.y = dropY;
      cables.forEach((c) => {
        c.position.y = dropY;
      });

      // 08: Orbital telemetry rings
      supMat1.opacity = wSupport * 0.72;
      supMat2.opacity = wSupport * 0.45;
      supRingA.rotation.z = t * 0.42;
      supRingB.rotation.z = -t * 0.3;
      supRingC.rotation.z = t * 0.22;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      wrap.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      sign.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      gridTex.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      bpSheetGeo.dispose();
      bpSheetMat.dispose();
      bpFrameGeo.dispose();
      bpFrameMat.dispose();
      stampRingGeo.dispose();
      stampRingMat.dispose();
      scanBeamGeo.dispose();
      scanBeamMat.dispose();
      scanCurtainGeo.dispose();
      scanCurtainMat.map?.dispose();
      scanCurtainMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      beacons.forEach((b) => (b.material as THREE.Material).dispose());
      extGuideGeo.dispose();
      extGuideMat.dispose();
      sideRailGeo.dispose();
      bridgeGeo.dispose();
      steelMat.dispose();
      accentRailMat.dispose();
      (spindleBit.material as THREE.Material).dispose();
      sparkCore.material.map?.dispose();
      sparkCore.material.dispose();
      spGeo.dispose();
      spMat.dispose();
      qaGeos.forEach((g) => g.dispose());
      qaMats.forEach((m) => m.dispose());
      crateGeos.forEach((g) => g.dispose());
      crateMat.dispose();
      strapMat.dispose();
      laneGeo.dispose();
      laneMat.dispose();
      facadeMat.dispose();
      canopyMat.dispose();
      glassMat.dispose();
      cableGeos.forEach((g) => g.dispose());
      cableMat.dispose();
      supMat1.dispose();
      supMat2.dispose();
      nodeGeo.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
        }
      });
      renderer.dispose();
    };
  }, [progress]);

  if (fallback) {
    return (
      <div className="grid h-full w-full place-items-center bg-[#0c090a] p-8 text-center">
        <p className="font-mono-tech text-xs tracking-[0.16em] text-white/60 uppercase">
          Continuous 3D cinema mode disabled under reduced-motion preferences.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      data-cursor="DRAG 3D"
      className="h-full w-full cursor-grab select-none active:cursor-grabbing"
    >
      <div ref={hostRef} className="h-full w-full" />
    </div>
  );
}
