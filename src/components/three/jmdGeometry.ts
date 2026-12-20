import * as THREE from 'three';

/**
 * Generates a subtle brushed anodized aluminum / ACP canvas texture
 * for realistic architectural metal reflections and roughness variation.
 */
export function createBrushedMetalTexture(baseHex = '#1d1819', streakAlpha = 0.08): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // Fine horizontal brushed grain streaks
    for (let i = 0; i < 1800; i++) {
      const y = Math.random() * size;
      const x = Math.random() * size;
      const len = 60 + Math.random() * 240;
      const light = Math.random() > 0.45;
      ctx.strokeStyle = light
        ? `rgba(255,255,255,${(Math.random() * streakAlpha).toFixed(3)})`
        : `rgba(0,0,0,${(Math.random() * streakAlpha * 1.4).toFixed(3)})`;
      ctx.lineWidth = Math.random() > 0.85 ? 1.5 : 0.7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }

    // Subtle micro-panel technical etching lines
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let i = step; i < size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft radial glow texture used for LED halos and volumetric light washes */
export function createGlowTexture(inner = 'rgba(255,58,69,0.9)', mid = 'rgba(217,20,30,0.34)'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.32, mid);
    g.addColorStop(0.68, 'rgba(217,20,30,0.07)');
    g.addColorStop(1, 'rgba(217,20,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Generates a crisp technical drafting blueprint grid texture */
export function createBlueprintGridTexture(isDark = true): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const minor = isDark ? 'rgba(245,238,238,0.055)' : 'rgba(29,24,25,0.065)';
    const major = isDark ? 'rgba(245,238,238,0.13)' : 'rgba(29,24,25,0.15)';
    const cross = isDark ? 'rgba(255,58,69,0.36)' : 'rgba(217,20,30,0.38)';

    ctx.strokeStyle = minor;
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    ctx.strokeStyle = major;
    ctx.lineWidth = 1.25;
    for (let i = 0; i <= size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    // Precision crosshair ticks at major intersections
    ctx.strokeStyle = cross;
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= size; x += 128) {
      for (let y = 0; y <= size; y += 128) {
        ctx.beginPath();
        ctx.moveTo(x - 6, y);
        ctx.lineTo(x + 6, y);
        ctx.moveTo(x, y - 6);
        ctx.lineTo(x, y + 6);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Helper to flip SVG Y coordinates (top-down 0..144) into centered 3D space.
 * The logo spans X: 0..373, Y: 0..143.
 */
const SVG_W = 373;
const SVG_H = 143;
const LOGO_SCALE = 0.0112; // ~4.18 world units wide

function toWorldX(x: number): number {
  return (x - SVG_W / 2) * LOGO_SCALE;
}
function toWorldY(y: number): number {
  return (SVG_H / 2 - y) * LOGO_SCALE;
}

/** Exact vector shapes matching src/components/JmdLogo.tsx */
function buildJmdShapes(): { j: THREE.Shape; m: THREE.Shape; dPieces: THREE.Shape[] } {
  // J
  const j = new THREE.Shape();
  j.moveTo(toWorldX(16.7), toWorldY(0));
  j.lineTo(toWorldX(50.4), toWorldY(0));
  j.lineTo(toWorldX(50.4), toWorldY(94.5));
  j.bezierCurveTo(
    toWorldX(50.4),
    toWorldY(123.5),
    toWorldX(36.2),
    toWorldY(143),
    toWorldX(13),
    toWorldY(143),
  );
  j.bezierCurveTo(
    toWorldX(8.1),
    toWorldY(143),
    toWorldX(3.7),
    toWorldY(142.3),
    toWorldX(0),
    toWorldY(140.9),
  );
  j.lineTo(toWorldX(0), toWorldY(108.5));
  j.bezierCurveTo(
    toWorldX(2.1),
    toWorldY(109.2),
    toWorldX(4.1),
    toWorldY(109.6),
    toWorldX(6.2),
    toWorldY(109.6),
  );
  j.bezierCurveTo(
    toWorldX(12.7),
    toWorldY(109.6),
    toWorldX(16.7),
    toWorldY(103.8),
    toWorldX(16.7),
    toWorldY(95),
  );
  j.closePath();

  // m
  const m = new THREE.Shape();
  m.moveTo(toWorldX(68.4), toWorldY(143));
  m.lineTo(toWorldX(68.4), toWorldY(53));
  m.bezierCurveTo(
    toWorldX(68.4),
    toWorldY(22.4),
    toWorldX(89.2),
    toWorldY(0),
    toWorldX(116.5),
    toWorldY(0),
  );
  m.bezierCurveTo(
    toWorldX(127.8),
    toWorldY(0),
    toWorldX(137.4),
    toWorldY(3.4),
    toWorldX(144),
    toWorldY(9.4),
  );
  m.bezierCurveTo(
    toWorldX(150.6),
    toWorldY(3.4),
    toWorldX(160.2),
    toWorldY(0),
    toWorldX(171.5),
    toWorldY(0),
  );
  m.bezierCurveTo(
    toWorldX(198.8),
    toWorldY(0),
    toWorldX(219.6),
    toWorldY(22.4),
    toWorldX(219.6),
    toWorldY(53),
  );
  m.lineTo(toWorldX(219.6), toWorldY(143));
  m.lineTo(toWorldX(186.5), toWorldY(143));
  m.lineTo(toWorldX(186.5), toWorldY(50.6));
  // Inner arch right: 186.5 -> 160.6 (radius 12.95)
  m.absarc(toWorldX(173.55), toWorldY(50.6), 12.95 * LOGO_SCALE, 0, Math.PI, false);
  m.lineTo(toWorldX(160.6), toWorldY(143));
  m.lineTo(toWorldX(127.5), toWorldY(143));
  m.lineTo(toWorldX(127.5), toWorldY(50.6));
  // Inner arch left: 127.5 -> 101.6 (radius 12.95)
  m.absarc(toWorldX(114.55), toWorldY(50.6), 12.95 * LOGO_SCALE, 0, Math.PI, false);
  m.lineTo(toWorldX(101.6), toWorldY(143));
  m.closePath();

  // d — built cleanly matching the SVG mask geometry:
  // Outer ellipse: cx=305.5, cy=81.2, rx=68.5, ry=63.4
  // Inner solid oval: cx=304.6, cy=81.2, rx=24.4, ry=22.5
  const cx = 305.5;
  const cy = 81.2;
  const rx = 68.5;
  const ry = 63.4;

  // 1) Top piece (left block x:238.3..329, y:0..arc + stem accent x:320.5..329 down to y:82)
  const dTop = new THREE.Shape();
  dTop.moveTo(toWorldX(238.3), toWorldY(0));
  dTop.lineTo(toWorldX(329), toWorldY(0));
  dTop.lineTo(toWorldX(329), toWorldY(82));
  dTop.lineTo(toWorldX(320.5), toWorldY(82));
  dTop.lineTo(toWorldX(320.5), toWorldY(19.4));
  // Sweep along upper arc of ellipse from x=320.5 to x=238.3
  const topSteps = 28;
  for (let i = 0; i <= topSteps; i++) {
    const t = i / topSteps;
    const x = 320.5 + (238.3 - 320.5) * t;
    const dx = Math.min(0.999, Math.max(-0.999, (x - cx) / rx));
    const y = cy - ry * Math.sqrt(1 - dx * dx);
    dTop.lineTo(toWorldX(x), toWorldY(Math.max(0, y)));
  }
  dTop.closePath();

  // 2) Inner floating solid oval counter
  const dOval = new THREE.Shape();
  const ovalSteps = 40;
  for (let i = 0; i <= ovalSteps; i++) {
    const a = (i / ovalSteps) * Math.PI * 2;
    const x = 304.6 + Math.cos(a) * 24.4;
    const y = 81.2 + Math.sin(a) * 22.5;
    if (i === 0) dOval.moveTo(toWorldX(x), toWorldY(y));
    else dOval.lineTo(toWorldX(x), toWorldY(y));
  }
  dOval.closePath();

  // 3) Bottom-left corner wedge under ellipse
  const dBL = new THREE.Shape();
  dBL.moveTo(toWorldX(238.3), toWorldY(143));
  dBL.lineTo(toWorldX(238.3), toWorldY(93.5));
  const blSteps = 20;
  for (let i = 0; i <= blSteps; i++) {
    const t = i / blSteps;
    const x = 238.3 + (292 - 238.3) * t;
    const dx = Math.min(0.999, Math.max(-0.999, (x - cx) / rx));
    const y = Math.min(143, cy + ry * Math.sqrt(1 - dx * dx));
    dBL.lineTo(toWorldX(x), toWorldY(y));
  }
  dBL.closePath();

  // 4) Bottom-right architectural foot under ellipse
  const dBR = new THREE.Shape();
  dBR.moveTo(toWorldX(373), toWorldY(143));
  dBR.lineTo(toWorldX(319), toWorldY(143));
  const brSteps = 20;
  for (let i = 0; i <= brSteps; i++) {
    const t = i / brSteps;
    const x = 319 + (373 - 319) * t;
    const dx = Math.min(0.999, Math.max(-0.999, (x - cx) / rx));
    const y = Math.min(143, Math.max(96, cy + ry * Math.sqrt(1 - dx * dx)));
    dBR.lineTo(toWorldX(x), toWorldY(y));
  }
  dBR.lineTo(toWorldX(373), toWorldY(96));
  dBR.closePath();

  return { j, m, dPieces: [dTop, dOval, dBL, dBR] };
}

/** Creates a chamfered architectural plate shape (matches LaserPlate chamfered corners) */
export function createChamferedPlateShape(w: number, h: number, chamfer = 0.28): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + chamfer, hh);
  s.lineTo(hw - chamfer, hh);
  s.lineTo(hw, hh - chamfer);
  s.lineTo(hw, -hh + chamfer);
  s.lineTo(hw - chamfer, -hh);
  s.lineTo(-hw + chamfer, -hh);
  s.lineTo(-hw, -hh + chamfer);
  s.lineTo(-hw, hh - chamfer);
  s.closePath();
  return s;
}

/** Returns perimeter points around the chamfered plate for laser gantry / CNC animations */
export function sampleChamferedPerimeter(w: number, h: number, chamfer = 0.28, segments = 240): THREE.Vector3[] {
  const shape = createChamferedPlateShape(w, h, chamfer);
  const pts2d = shape.getSpacedPoints(segments);
  return pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
}

export interface JmdSignAssembly {
  root: THREE.Group;
  backplateGroup: THREE.Group;
  subframeGroup: THREE.Group;
  ledGroup: THREE.Group;
  haloGroup: THREE.Group;
  lettersGroup: THREE.Group;
  wireframeGroup: THREE.Group;
  standoffsGroup: THREE.Group;
  guideLinesGroup: THREE.Group;
  materials: {
    plate: THREE.MeshStandardMaterial;
    trim: THREE.MeshStandardMaterial;
    subframe: THREE.MeshStandardMaterial;
    faceRed: THREE.MeshPhysicalMaterial;
    faceDarkRed: THREE.MeshPhysicalMaterial;
    sideReturn: THREE.MeshStandardMaterial;
    ledDot: THREE.MeshBasicMaterial;
    halo: THREE.MeshBasicMaterial;
    wireframe: THREE.LineBasicMaterial;
    standoff: THREE.MeshStandardMaterial;
  };
  plateWidth: number;
  plateHeight: number;
  setExplode: (amount: number) => void;
  setLit: (intensity: number) => void;
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

/**
 * Builds the complete 4-layer architectural signage assembly of the exact JMD Décor logo:
 * - Layer 0: Machined brushed ACP backing plate + stainless standoffs
 * - Layer 1: Structural MS steel subframe truss ribs
 * - Layer 2: Internal LED pixel diode array + rear halo light wash planes
 * - Layer 3: Extruded beveled 3D acrylic-front / brushed-return channel letters
 * - Wireframe overlay for CAD blueprint stage
 */
export function createJmdSignAssembly(isDark = true): JmdSignAssembly {
  const root = new THREE.Group();
  const plateWidth = 5.65;
  const plateHeight = 3.85;
  const chamfer = 0.28;

  const metalTex = createBrushedMetalTexture(isDark ? '#181314' : '#262021', 0.09);
  const bumpTex = createBrushedMetalTexture('#808080', 0.24);
  const glowTex = createGlowTexture();

  const materials = {
    plate: new THREE.MeshStandardMaterial({
      color: isDark ? 0x20191b : 0x2e2728,
      map: metalTex,
      bumpMap: bumpTex,
      bumpScale: 0.015,
      metalness: 0.72,
      roughness: 0.34,
    }),
    trim: new THREE.MeshStandardMaterial({
      color: 0xd9d2d3,
      metalness: 0.92,
      roughness: 0.22,
    }),
    subframe: new THREE.MeshStandardMaterial({
      color: 0x5c5355,
      metalness: 0.85,
      roughness: 0.38,
    }),
    faceRed: new THREE.MeshPhysicalMaterial({
      color: 0xec1c24,
      emissive: 0xff2230,
      emissiveIntensity: 0.85,
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
    faceDarkRed: new THREE.MeshPhysicalMaterial({
      color: 0xb01e25,
      emissive: 0xd91c28,
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
    sideReturn: new THREE.MeshStandardMaterial({
      color: 0x2b2425,
      metalness: 0.9,
      roughness: 0.26,
    }),
    ledDot: new THREE.MeshBasicMaterial({
      color: 0xff7077,
    }),
    halo: new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    wireframe: new THREE.LineBasicMaterial({
      color: 0xff3a45,
      transparent: true,
      opacity: 0.9,
    }),
    standoff: new THREE.MeshStandardMaterial({
      color: 0xe6e1e2,
      metalness: 0.96,
      roughness: 0.14,
    }),
  };

  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // --- Layer 0: Chamfered ACP Backing Plate ---
  const backplateGroup = new THREE.Group();
  const plateShape = createChamferedPlateShape(plateWidth, plateHeight, chamfer);
  const plateGeo = track(
    new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 8,
    }),
  );
  plateGeo.translate(0, 0, -0.07);
  const plateMesh = new THREE.Mesh(plateGeo, materials.plate);
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  backplateGroup.add(plateMesh);

  // Subtle recessed metallic perimeter bezel line
  const innerRimPts = createChamferedPlateShape(plateWidth - 0.18, plateHeight - 0.18, chamfer * 0.85)
    .getSpacedPoints(120)
    .map((p) => new THREE.Vector3(p.x, p.y, 0.105));
  const innerRimGeo = track(new THREE.BufferGeometry().setFromPoints(innerRimPts));
  const innerRimMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.14,
  });
  const innerRimLine = new THREE.LineLoop(innerRimGeo, innerRimMat);
  backplateGroup.add(innerRimLine);
  root.add(backplateGroup);

  // Corner brushed-chrome mounting standoffs
  const standoffsGroup = new THREE.Group();
  const studGeo = track(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 24));
  studGeo.rotateX(Math.PI / 2);
  const capGeo = track(new THREE.CylinderGeometry(0.115, 0.115, 0.06, 24));
  capGeo.rotateX(Math.PI / 2);
  const sx = plateWidth / 2 - 0.42;
  const sy = plateHeight / 2 - 0.42;
  const corners: [number, number][] = [
    [-sx, sy],
    [sx, sy],
    [-sx, -sy],
    [sx, -sy],
  ];
  for (const [cx, cy] of corners) {
    const stud = new THREE.Mesh(studGeo, materials.standoff);
    stud.position.set(cx, cy, 0.14);
    const cap = new THREE.Mesh(capGeo, materials.standoff);
    cap.position.set(cx, cy, 0.3);
    standoffsGroup.add(stud, cap);
  }
  root.add(standoffsGroup);

  // --- Layer 1: Structural MS Subframe Truss ---
  const subframeGroup = new THREE.Group();
  const hBarGeo = track(new THREE.BoxGeometry(plateWidth - 0.72, 0.09, 0.09));
  const vBarGeo = track(new THREE.BoxGeometry(0.09, plateHeight - 0.72, 0.09));
  for (const y of [-1.22, 0, 1.22]) {
    const b = new THREE.Mesh(hBarGeo, materials.subframe);
    b.position.set(0, y, 0.16);
    subframeGroup.add(b);
  }
  for (const x of [-2.15, -0.72, 0.72, 2.15]) {
    const b = new THREE.Mesh(vBarGeo, materials.subframe);
    b.position.set(x, 0, 0.16);
    subframeGroup.add(b);
  }
  root.add(subframeGroup);

  // --- Layer 2: LED Diode Array & Halo Glow ---
  const ledGroup = new THREE.Group();
  const ledGeo = track(new THREE.BoxGeometry(0.065, 0.065, 0.04));
  const ledPositions: [number, number][] = [
    // J
    [-1.72, 0.55], [-1.72, 0.15], [-1.72, -0.25], [-1.88, -0.58],
    // m
    [-1.18, 0.1], [-1.18, -0.35], [-1.02, 0.5], [-0.65, 0.25],
    [-0.65, -0.25], [-0.35, 0.52], [-0.02, 0.2], [-0.02, -0.32],
    // d
    [0.82, 0.55], [0.82, 0.08], [1.26, 0.58], [1.31, -0.1],
    [1.64, 0.45], [1.05, -0.52], [1.75, -0.52],
  ];
  const ledInst = new THREE.InstancedMesh(ledGeo, materials.ledDot, ledPositions.length);
  const dummy = new THREE.Object3D();
  ledPositions.forEach(([x, y], i) => {
    dummy.position.set(x, y, 0.23);
    dummy.updateMatrix();
    ledInst.setMatrixAt(i, dummy.matrix);
  });
  ledInst.instanceMatrix.needsUpdate = true;
  ledGroup.add(ledInst);
  root.add(ledGroup);

  // Soft LED halo wash planes cast behind each letter
  const haloGroup = new THREE.Group();
  const haloGeo = track(new THREE.PlaneGeometry(1, 1));
  const halos: { x: number; y: number; sx: number; sy: number }[] = [
    { x: -1.78, y: 0.02, sx: 1.55, sy: 2.55 }, // J
    { x: -0.45, y: 0.02, sx: 2.85, sy: 2.65 }, // m
    { x: 1.32, y: 0.02, sx: 2.45, sy: 2.65 },  // d
  ];
  for (const h of halos) {
    const plane = new THREE.Mesh(haloGeo, materials.halo);
    plane.position.set(h.x, h.y, 0.12);
    plane.scale.set(h.sx, h.sy, 1);
    haloGroup.add(plane);
  }
  root.add(haloGroup);

  // --- Layer 3: Extruded 3D JMD Channel Letters ---
  const lettersGroup = new THREE.Group();
  const wireframeGroup = new THREE.Group();
  const { j, m, dPieces } = buildJmdShapes();

  const addChannelLetter = (
    shape: THREE.Shape,
    faceMat: THREE.Material,
    extrudeDepth = 0.26,
  ) => {
    const geo = track(
      new THREE.ExtrudeGeometry(shape, {
        depth: extrudeDepth,
        bevelEnabled: true,
        bevelThickness: 0.028,
        bevelSize: 0.022,
        bevelSegments: 4,
        curveSegments: 22,
      }),
    );
    const mesh = new THREE.Mesh(geo, [faceMat, materials.sideReturn]);
    mesh.position.z = 0.26;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    lettersGroup.add(mesh);

    // CAD Wireframe contour matching the exact letter edge
    const edges = track(new THREE.EdgesGeometry(geo, 22));
    const line = new THREE.LineSegments(edges, materials.wireframe);
    line.position.z = 0.26;
    wireframeGroup.add(line);
  };

  addChannelLetter(j, materials.faceRed);
  addChannelLetter(m, materials.faceRed);
  for (const piece of dPieces) {
    addChannelLetter(piece, materials.faceDarkRed);
  }

  root.add(lettersGroup);
  wireframeGroup.visible = false;
  root.add(wireframeGroup);

  // Exploded-view dashed vertical projection guides
  const guideLinesGroup = new THREE.Group();
  const guideMat = new THREE.LineDashedMaterial({
    color: 0xff3a45,
    dashSize: 0.12,
    gapSize: 0.08,
    transparent: true,
    opacity: 0,
  });
  for (const [cx, cy] of corners) {
    const g = track(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(cx, cy, 0),
        new THREE.Vector3(cx, cy, 1.85),
      ]),
    );
    const l = new THREE.Line(g, guideMat);
    l.computeLineDistances();
    guideLinesGroup.add(l);
  }
  root.add(guideLinesGroup);

  const setExplode = (amount: number) => {
    const a = Math.max(0, Math.min(1, amount));
    backplateGroup.position.z = -a * 0.72;
    subframeGroup.position.z = -a * 0.22;
    ledGroup.position.z = a * 0.34;
    haloGroup.position.z = a * 0.18;
    lettersGroup.position.z = a * 0.96;
    wireframeGroup.position.z = a * 0.96;
    standoffsGroup.position.z = a * 0.5;
    guideMat.opacity = a * 0.65;
  };

  const setLit = (intensity: number) => {
    const v = Math.max(0, Math.min(1.8, intensity));
    materials.faceRed.emissiveIntensity = 0.08 + v * 1.05;
    materials.faceDarkRed.emissiveIntensity = 0.05 + v * 0.85;
    materials.halo.opacity = Math.min(1, v * 0.75);
    materials.ledDot.color.setHSL(0.99, 0.95, Math.min(0.92, 0.32 + v * 0.48));
  };

  const setTheme = (dark: boolean) => {
    materials.plate.color.setHex(dark ? 0x1d1719 : 0x2c2627);
    materials.sideReturn.color.setHex(dark ? 0x251f20 : 0x3a3234);
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    Object.values(materials).forEach((m) => m.dispose());
    innerRimMat.dispose();
    guideMat.dispose();
    metalTex.dispose();
    bumpTex.dispose();
    glowTex.dispose();
  };

  return {
    root,
    backplateGroup,
    subframeGroup,
    ledGroup,
    haloGroup,
    lettersGroup,
    wireframeGroup,
    standoffsGroup,
    guideLinesGroup,
    materials,
    plateWidth,
    plateHeight,
    setExplode,
    setLit,
    setTheme,
    dispose,
  };
}
