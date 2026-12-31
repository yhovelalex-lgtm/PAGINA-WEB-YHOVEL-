import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  PAGE_WIDTH,
  PAGE_HEIGHT,
  renderCoverCanvas,
  renderInsideCoverCanvas,
  renderPageCanvas,
} from './pageTexture';

const PW = 2.06;       // Single page width in world units
const PH = 2.66;       // Single page height (depth along Z)
const CW = 2.16;       // Hardcover board width
const CH = 2.76;       // Hardcover board height
const CT = 0.052;      // Hardcover board thickness
const BT = 0.20;       // Total page block thickness

function createDeskTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Deep matte obsidian studio desk
  ctx.fillStyle = '#0D0E10';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle architectural cutting-mat hairline grid
  ctx.strokeStyle = 'rgba(243, 242, 238, 0.032)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(243, 242, 238, 0.055)';
  for (let i = 0; i <= 1024; i += 256) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Soft surface micro-variation
  for (let i = 0; i < 1800; i++) {
    const x = (i * 197) % 1024;
    const y = (i * 353) % 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.012)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPageEdgeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#E5E1D8';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(40,36,30,0.18)' : 'rgba(255,255,255,0.3)';
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRulerTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1E2025';
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = 'rgba(243,242,238,0.68)';
  for (let x = 24; x < 1000; x += 8) {
    const major = (x - 24) % 80 === 0;
    const mid = (x - 24) % 40 === 0;
    const h = major ? 42 : mid ? 28 : 16;
    ctx.fillRect(x, 0, major ? 2 : 1, h);
  }
  ctx.font = '500 22px monospace';
  ctx.fillStyle = 'rgba(217,130,59,0.85)';
  ctx.fillText('1:50  ·  1:100  ·  REVIT BIM SCALE', 36, 92);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioCardTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 300;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#151619';
  ctx.fillRect(0, 0, 512, 300);
  ctx.strokeStyle = 'rgba(243,242,238,0.18)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 264);
  ctx.fillStyle = '#F3F2EE';
  ctx.font = '700 58px sans-serif';
  ctx.fillText('YA', 46, 114);
  ctx.fillStyle = '#D9823B';
  ctx.fillText('.', 126, 114);
  ctx.fillStyle = 'rgba(243,242,238,0.62)';
  ctx.font = '500 20px monospace';
  ctx.fillText('YHOVEL ALEX MERMA ARI', 46, 206);
  ctx.fillText('ARQUITECTURA · BIM', 46, 238);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the 4 subtle Architecture / BIM props flanking the book on the dark desk.
 */
function buildArchitectureProps() {
  const group = new THREE.Group();

  // 1. Anodized Aluminum Scale Ruler (Escalímetro) - left top
  const rulerGroup = new THREE.Group();
  const rulerGeo = new THREE.BoxGeometry(0.28, 0.085, 2.55);
  const rulerTex = createRulerTexture();
  rulerTex.rotation = Math.PI / 2;
  rulerTex.center.set(0.5, 0.5);
  const rulerMatSide = new THREE.MeshStandardMaterial({ color: '#1B1D22', roughness: 0.35, metalness: 0.72 });
  const rulerMatTop = new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.32, metalness: 0.6 });
  const ruler = new THREE.Mesh(rulerGeo, [
    rulerMatSide, rulerMatSide, rulerMatTop, rulerMatSide, rulerMatSide, rulerMatSide,
  ]);
  ruler.castShadow = true;
  ruler.receiveShadow = true;
  rulerGroup.add(ruler);
  rulerGroup.position.set(-2.98, 0.044, -0.35);
  rulerGroup.rotation.y = 0.07;
  group.add(rulerGroup);

  // 2. Technical Drafting Mechanical Pencil (Portaminas 0.5mm) - left middle
  const pencil = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 1.85, 6),
    new THREE.MeshStandardMaterial({ color: '#17181B', roughness: 0.42, metalness: 0.25 })
  );
  body.rotation.x = Math.PI / 2;
  body.castShadow = true;
  pencil.add(body);

  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.041, 0.039, 0.44, 16),
    new THREE.MeshStandardMaterial({ color: '#9DA2AA', roughness: 0.28, metalness: 0.88 })
  );
  grip.rotation.x = Math.PI / 2;
  grip.position.z = 0.62;
  grip.castShadow = true;
  pencil.add(grip);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.038, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: '#C2C6CC', roughness: 0.22, metalness: 0.92 })
  );
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.95;
  tip.castShadow = true;
  pencil.add(tip);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: '#C8763C', roughness: 0.35, metalness: 0.72 })
  );
  cap.rotation.x = Math.PI / 2;
  cap.position.z = -0.96;
  pencil.add(cap);

  pencil.position.set(-2.52, 0.042, 0.28);
  pencil.rotation.y = -0.19;
  group.add(pencil);

  // 3. Minimalist Stack of "YA" Studio Cards - bottom left
  const cardsGroup = new THREE.Group();
  const cardTex = createStudioCardTexture();
  const darkCardMat = new THREE.MeshStandardMaterial({ color: '#18191D', roughness: 0.72, metalness: 0.05 });
  const creamCardMat = new THREE.MeshStandardMaterial({ color: '#E8E4DA', roughness: 0.84, metalness: 0.02 });
  const topCardMat = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.66, metalness: 0.06 });

  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.012, 0.54), creamCardMat);
  c1.position.set(0.04, 0.006, 0.02);
  c1.rotation.y = -0.12;
  c1.castShadow = true;
  c1.receiveShadow = true;
  cardsGroup.add(c1);

  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.012, 0.54), darkCardMat);
  c2.position.set(-0.02, 0.019, -0.02);
  c2.rotation.y = 0.06;
  c2.castShadow = true;
  c2.receiveShadow = true;
  cardsGroup.add(c2);

  const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.013, 0.54), [
    darkCardMat, darkCardMat, topCardMat, darkCardMat, darkCardMat, darkCardMat,
  ]);
  c3.position.set(0, 0.032, 0);
  c3.rotation.y = 0.14;
  c3.castShadow = true;
  c3.receiveShadow = true;
  cardsGroup.add(c3);

  cardsGroup.position.set(-2.72, 0, 1.38);
  group.add(cardsGroup);

  // 4. Minimalist Architectural Massing Model Block - upper right
  const modelGroup = new THREE.Group();
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.05, 0.84),
    new THREE.MeshStandardMaterial({ color: '#16171A', roughness: 0.68, metalness: 0.12 })
  );
  plinth.position.y = 0.025;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  modelGroup.add(plinth);

  const blockA = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.24, 0.48),
    new THREE.MeshStandardMaterial({ color: '#D8D3C8', roughness: 0.82, metalness: 0.04 })
  );
  blockA.position.set(-0.14, 0.17, 0.04);
  blockA.castShadow = true;
  blockA.receiveShadow = true;
  modelGroup.add(blockA);

  const blockB = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.38, 0.34),
    new THREE.MeshStandardMaterial({ color: '#ABA69C', roughness: 0.78, metalness: 0.06 })
  );
  blockB.position.set(0.2, 0.24, -0.1);
  blockB.castShadow = true;
  blockB.receiveShadow = true;
  modelGroup.add(blockB);

  const cantilever = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.06, 0.38),
    new THREE.MeshStandardMaterial({ color: '#ECE8DF', roughness: 0.75, metalness: 0.04 })
  );
  cantilever.position.set(0.08, 0.33, 0.08);
  cantilever.castShadow = true;
  modelGroup.add(cantilever);

  modelGroup.position.set(2.96, 0, -1.04);
  modelGroup.rotation.y = -0.24;
  group.add(modelGroup);

  // 5. Dark Matte Ceramic Architect's Mug - lower right
  const mugGroup = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color: '#17181B', roughness: 0.62, metalness: 0.12 });
  const outerMug = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.62, 32), mugMat);
  outerMug.position.y = 0.31;
  outerMug.castShadow = true;
  outerMug.receiveShadow = true;
  mugGroup.add(outerMug);

  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.31, 28),
    new THREE.MeshStandardMaterial({ color: '#1D120C', roughness: 0.14, metalness: 0.2 })
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.622;
  mugGroup.add(coffee);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.036, 12, 24, Math.PI), mugMat);
  handle.position.set(0.34, 0.33, 0);
  handle.rotation.z = -Math.PI / 2;
  handle.castShadow = true;
  mugGroup.add(handle);

  mugGroup.position.set(3.02, 0, 0.94);
  mugGroup.rotation.y = -0.55;
  group.add(mugGroup);

  return group;
}

/**
 * Updates vertices of a subdivided turning/peeling sheet with realistic parabolic
 * arch and diagonal corner curl.
 */
function deformSheetGeometry(geom, progress, peelAmount, peelSide, baseY) {
  const pos = geom.attributes.position;
  const cols = 32;
  const rows = 20;

  for (let r = 0; r <= rows; r++) {
    const v = r / rows; // 0 = top (-Z), 1 = bottom (+Z)
    for (let c = 0; c <= cols; c++) {
      const u = c / cols; // 0 = spine (x=0), 1 = outer edge (x=PW)
      const idx = r * (cols + 1) + c;
      let px;
      let py;
      let pz = (v - 0.5) * PH;

      if (peelAmount > 0.001 && progress === 0) {
        // Subtle live corner peel when hovering near bottom-outer corner
        const edgeFactor = peelSide === 'right'
          ? Math.max(0, (u - 0.52) / 0.48)
          : Math.max(0, (0.48 - u) / 0.48);
        const cornerWeight = Math.pow(edgeFactor, 1.8)
          * Math.pow(Math.max(0, (v - 0.38) / 0.62), 1.6);
        const lift = cornerWeight * peelAmount * 0.32;
        const pullBack = cornerWeight * peelAmount * 0.16;
        if (peelSide === 'right') {
          px = u * PW - pullBack;
        } else {
          px = (u - 1) * PW + pullBack;
        }
        py = baseY + 0.006 + lift;
        pz -= cornerWeight * peelAmount * 0.07;
      } else {
        // Full 3D page flip with diagonal lead from bottom-outer corner + parabolic paper bend
        const sinP = Math.sin(progress * Math.PI);
        const diagOffset = (v - 0.45) * 0.16 * sinP;
        const lp = Math.max(0, Math.min(1, progress + diagOffset));
        const theta = lp * Math.PI;
        const curlLag = Math.sin(theta) * 0.34 * (u * u);
        const effAngle = Math.max(0, Math.min(Math.PI, theta - curlLag));

        px = Math.cos(effAngle) * (u * PW);
        py = baseY + 0.008 + Math.sin(effAngle) * (u * PW) + Math.sin(u * Math.PI) * 0.14 * Math.sin(theta);
      }

      pos.setXYZ(idx, px, py, pz);
    }
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
}

export default function LamplitBook3D({
  mode = 'preview', // 'preview' (embedded closed desk) | 'reader' (fullscreen interactive)
  spreads = [],
  site = {},
  spreadIndex = 0,
  onSpreadChange,
  onRequestOpen,
  onHoverIndexChange,
  onWebGLFail,
}) {
  const hostRef = useRef(null);
  const [cursorHint, setCursorHint] = useState('');
  const [pointerPos, setPointerPos] = useState({ x: -100, y: -100, visible: false });
  const stateRef = useRef({
    spreadIndex,
    displayedSpread: spreadIndex,
    targetSpread: spreadIndex,
    coverOpen: mode === 'reader' ? 0 : 0, // animates to 1 in reader mode
    flipQueue: [],
    activeFlip: null, // { from, to, dir: 1|-1, progress: 0..1, speed }
    peelSide: null,
    peelValue: 0,
    hoveredEntry: -1,
    mouseX: 0,
    mouseY: 0,
    visible: true,
    onSpreadChange,
    onRequestOpen,
    onHoverIndexChange,
    spreads,
    mode,
  });

  stateRef.current.onSpreadChange = onSpreadChange;
  stateRef.current.onRequestOpen = onRequestOpen;
  stateRef.current.onHoverIndexChange = onHoverIndexChange;
  stateRef.current.spreads = spreads;
  stateRef.current.mode = mode;

  // Trigger cascade / single flip whenever parent changes spreadIndex in reader mode
  useEffect(() => {
    const st = stateRef.current;
    if (mode !== 'reader') return;
    if (spreadIndex === st.targetSpread) return;

    const current = st.activeFlip ? st.activeFlip.to : st.displayedSpread;
    st.targetSpread = spreadIndex;
    st.flipQueue = [];

    if (spreadIndex !== current) {
      const dir = spreadIndex > current ? 1 : -1;
      const steps = Math.abs(spreadIndex - current);
      if (steps <= 3) {
        for (let s = 1; s <= steps; s++) {
          st.flipQueue.push({
            from: current + dir * (s - 1),
            to: current + dir * s,
            dir,
            speed: steps > 1 ? 5.6 : 2.1,
          });
        }
      } else {
        // Tactile riffle-jump: flip 2 intermediate sheets rapidly and land smoothly on destination
        const mid1 = current + Math.round((spreadIndex - current) * 0.34);
        const mid2 = current + Math.round((spreadIndex - current) * 0.72);
        const stops = [current, mid1, mid2, spreadIndex];
        for (let i = 0; i < stops.length - 1; i++) {
          if (stops[i] !== stops[i + 1]) {
            st.flipQueue.push({
              from: stops[i],
              to: stops[i + 1],
              dir,
              speed: i === stops.length - 2 ? 3.4 : 7.2,
            });
          }
        }
      }
    }
  }, [spreadIndex, mode]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLFail?.();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onWebGLFail?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 960, container.clientHeight || 540);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = e => {
      e.preventDefault();
      onWebGLFail?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060708');
    scene.fog = new THREE.FogExp2('#060708', 0.045);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);

    // Lighting — iconic Lamplit overhead pool of warm-neutral studio light
    const hemi = new THREE.HemisphereLight('#ECE9E1', '#0A0B0D', 0.46);
    scene.add(hemi);

    const keySpot = new THREE.SpotLight('#FFF4E4', 56, 22, Math.PI * 0.35, 0.72, 1.32);
    keySpot.position.set(0.35, 7.6, 1.1);
    keySpot.target.position.set(0, 0, 0);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.set(2048, 2048);
    keySpot.shadow.camera.near = 2;
    keySpot.shadow.camera.far = 16;
    keySpot.shadow.bias = -0.0004;
    keySpot.shadow.radius = 3.5;
    scene.add(keySpot);
    scene.add(keySpot.target);

    const rimLight = new THREE.DirectionalLight('#BDD4F2', 0.75);
    rimLight.position.set(-4.8, 4.4, -3.2);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#F5E6D3', 4.8, 14, 1.6);
    fillLight.position.set(2.4, 3.2, 3.6);
    scene.add(fillLight);

    // Desk plane
    const deskTex = createDeskTexture();
    const desk = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 18),
      new THREE.MeshStandardMaterial({
        map: deskTex,
        roughness: 0.86,
        metalness: 0.08,
      })
    );
    desk.rotation.x = -Math.PI / 2;
    desk.receiveShadow = true;
    scene.add(desk);

    // Subtle architecture/BIM props
    const propsGroup = buildArchitectureProps();
    scene.add(propsGroup);

    // Book root group
    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    const clothMat = new THREE.MeshStandardMaterial({
      color: '#17181C',
      roughness: 0.76,
      metalness: 0.08,
    });
    const pageEdgeTex = createPageEdgeTexture();
    const pageEdgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      roughness: 0.9,
      metalness: 0.02,
    });

    // Back hardcover board (always rests flat under right pages)
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(CW, CT, CH), clothMat);
    backBoard.position.set(CW / 2, CT / 2, 0);
    backBoard.castShadow = true;
    backBoard.receiveShadow = true;
    bookGroup.add(backBoard);

    // Sleek hardcover spine hinge running front-to-back along Z beneath the gutter
    const spine = new THREE.Mesh(new THREE.BoxGeometry(CT * 1.6, CT * 0.96, CH), clothMat);
    spine.position.set(0, CT * 0.48, 0);
    spine.castShadow = true;
    spine.receiveShadow = true;
    bookGroup.add(spine);

    // Closed-book vertical spine cap (visible only while book is closed, retracts cleanly as cover opens)
    const closedSpineCap = new THREE.Mesh(
      new THREE.CylinderGeometry(BT / 2 + CT, BT / 2 + CT, CH, 20, 1, false, Math.PI, Math.PI),
      clothMat
    );
    closedSpineCap.rotation.x = Math.PI / 2;
    closedSpineCap.position.set(0, CT + BT / 2, 0);
    closedSpineCap.castShadow = true;
    closedSpineCap.receiveShadow = true;
    bookGroup.add(closedSpineCap);

    // Cover textures
    const coverCanvas = renderCoverCanvas(site);
    const frontCoverTex = new THREE.CanvasTexture(coverCanvas);
    frontCoverTex.colorSpace = THREE.SRGBColorSpace;
    frontCoverTex.anisotropy = 8;

    const insideCoverCanvas = renderInsideCoverCanvas(site);
    const insideCoverTex = new THREE.CanvasTexture(insideCoverCanvas);
    insideCoverTex.colorSpace = THREE.SRGBColorSpace;
    insideCoverTex.flipY = false;
    insideCoverTex.anisotropy = 8;

    // Front cover hinged around spine (x = 0)
    const frontCoverPivot = new THREE.Group();
    frontCoverPivot.position.set(0, CT + BT, 0);
    bookGroup.add(frontCoverPivot);

    const frontCoverMats = [
      clothMat, // +X
      clothMat, // -X
      new THREE.MeshStandardMaterial({ map: frontCoverTex, roughness: 0.66, metalness: 0.08 }), // +Y front
      new THREE.MeshStandardMaterial({ map: insideCoverTex, roughness: 0.82, metalness: 0.04 }), // -Y inside
      clothMat, // +Z
      clothMat, // -Z
    ];
    const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(CW, CT, CH), frontCoverMats);
    frontBoard.position.set(CW / 2, CT / 2, 0);
    frontBoard.castShadow = true;
    frontBoard.receiveShadow = true;
    frontCoverPivot.add(frontBoard);

    // Page textures cache (per spread left/right)
    const texturePool = new Map();
    const blankCanvas = document.createElement('canvas');
    blankCanvas.width = 16;
    blankCanvas.height = 16;
    const bctx = blankCanvas.getContext('2d');
    bctx.fillStyle = '#F3F2EE';
    bctx.fillRect(0, 0, 16, 16);
    const blankTex = new THREE.CanvasTexture(blankCanvas);
    blankTex.colorSpace = THREE.SRGBColorSpace;

    function getSpreadTexture(sIdx, side, hovered = -1) {
      const sp = stateRef.current.spreads[sIdx];
      if (!sp) return blankTex;
      const key = `${sIdx}:${side}:${side === 'left' && sIdx === 0 ? hovered : -1}`;
      if (texturePool.has(key)) return texturePool.get(key);

      const canvas = document.createElement('canvas');
      canvas.width = PAGE_WIDTH;
      canvas.height = PAGE_HEIGHT;
      const c = canvas.getContext('2d');
      c.fillStyle = '#F3F2EE';
      c.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      texturePool.set(key, tex);

      const pageSpec = side === 'left' ? sp.left : sp.right;
      const pageNum = sIdx * 2 + (side === 'left' ? 1 : 2);
      renderPageCanvas(pageSpec, side, pageNum, hovered, canvas).then(() => {
        tex.needsUpdate = true;
      });
      return tex;
    }

    // Left & Right static page blocks
    const leftPageMat = new THREE.MeshStandardMaterial({ map: blankTex, roughness: 0.88, metalness: 0.01 });
    const rightPageMat = new THREE.MeshStandardMaterial({ map: blankTex, roughness: 0.88, metalness: 0.01 });

    const leftStack = new THREE.Mesh(
      new THREE.BoxGeometry(PW, 1, PH),
      [pageEdgeMat, pageEdgeMat, leftPageMat, pageEdgeMat, pageEdgeMat, pageEdgeMat]
    );
    leftStack.castShadow = true;
    leftStack.receiveShadow = true;
    bookGroup.add(leftStack);

    const rightStack = new THREE.Mesh(
      new THREE.BoxGeometry(PW, 1, PH),
      [pageEdgeMat, pageEdgeMat, rightPageMat, pageEdgeMat, pageEdgeMat, pageEdgeMat]
    );
    rightStack.castShadow = true;
    rightStack.receiveShadow = true;
    bookGroup.add(rightStack);

    // Turning / corner-peel dynamic sheet (front + back faces with mirrored back UVs)
    const sheetGeoFront = new THREE.PlaneGeometry(PW, PH, 32, 20);
    sheetGeoFront.rotateX(-Math.PI / 2);
    sheetGeoFront.translate(PW / 2, 0, 0);

    const sheetGeoBack = new THREE.PlaneGeometry(PW, PH, 32, 20);
    sheetGeoBack.rotateX(-Math.PI / 2);
    sheetGeoBack.translate(PW / 2, 0, 0);
    // Mirror U on back face so text reads left-to-right after 180-deg flip onto left side
    const backUv = sheetGeoBack.attributes.uv;
    for (let i = 0; i < backUv.count; i++) {
      backUv.setX(i, 1 - backUv.getX(i));
    }
    backUv.needsUpdate = true;

    const turningFrontMat = new THREE.MeshStandardMaterial({
      map: blankTex,
      roughness: 0.86,
      metalness: 0.01,
      side: THREE.FrontSide,
    });
    const turningBackMat = new THREE.MeshStandardMaterial({
      map: blankTex,
      roughness: 0.86,
      metalness: 0.01,
      side: THREE.BackSide,
    });

    const turningFrontMesh = new THREE.Mesh(sheetGeoFront, turningFrontMat);
    turningFrontMesh.castShadow = true;
    turningFrontMesh.receiveShadow = true;
    turningFrontMesh.visible = false;
    bookGroup.add(turningFrontMesh);

    const turningBackMesh = new THREE.Mesh(sheetGeoBack, turningBackMat);
    turningBackMesh.castShadow = true;
    turningBackMesh.receiveShadow = true;
    turningBackMesh.visible = false;
    bookGroup.add(turningBackMesh);

    // Helper to sync static stack heights & textures
    function syncStacks(displayIdx, hoveredEntry = -1) {
      const total = Math.max(1, stateRef.current.spreads.length);
      const ratio = total <= 1 ? 0.5 : displayIdx / (total - 1);
      const leftH = Math.max(0.036, BT * (0.16 + ratio * 0.72));
      const rightH = Math.max(0.036, BT - leftH + 0.04);

      leftStack.scale.y = leftH;
      leftStack.position.set(-PW / 2 - 0.012, CT + leftH / 2 + 0.004, 0);

      rightStack.scale.y = rightH;
      rightStack.position.set(PW / 2 + 0.012, CT + rightH / 2 + 0.004, 0);

      leftPageMat.map = getSpreadTexture(displayIdx, 'left', hoveredEntry);
      leftPageMat.needsUpdate = true;
      rightPageMat.map = getSpreadTexture(displayIdx, 'right');
      rightPageMat.needsUpdate = true;

      // Pre-warm neighboring spread textures for instant crisp flips
      if (displayIdx + 1 < total) {
        getSpreadTexture(displayIdx + 1, 'left');
        getSpreadTexture(displayIdx + 1, 'right');
      }
      if (displayIdx - 1 >= 0) {
        getSpreadTexture(displayIdx - 1, 'left');
        getSpreadTexture(displayIdx - 1, 'right');
      }
    }

    syncStacks(stateRef.current.displayedSpread, -1);

    // Pointer & Raycasting interactions
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function getContentsHitIndex(localPoint) {
      const st = stateRef.current;
      if (st.displayedSpread !== 0 || st.activeFlip) return -1;
      const entries = st.spreads[0]?.left?.entries || [];
      if (!entries.length) return -1;
      const u = (localPoint.x + PW) / PW;
      const v = (localPoint.z + PH / 2) / PH;
      if (u < 0.05 || u > 0.95) return -1;
      const py = v * 1320;
      const startY = 286;
      const rowH = Math.min(98, Math.floor(895 / Math.max(entries.length, 1)));
      const idx = Math.floor((py - startY) / rowH);
      if (idx >= 0 && idx < entries.length) return idx;
      return -1;
    }

    function handlePointerMove(e) {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const st = stateRef.current;
      st.mouseX = nx;
      st.mouseY = ny;
      setPointerPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, visible: true });

      pointer.set(nx, ny);
      raycaster.setFromCamera(pointer, camera);

      if (st.mode === 'preview') {
        const hitCover = raycaster.intersectObject(frontBoard, false);
        setCursorHint(hitCover.length ? 'Abrir portafolio' : '');
        renderer.domElement.style.cursor = hitCover.length ? 'pointer' : 'default';
        return;
      }

      if (st.coverOpen < 0.92 || st.activeFlip) {
        st.peelSide = null;
        return;
      }

      const hits = raycaster.intersectObjects([leftStack, rightStack], false);
      if (!hits.length) {
        st.peelSide = null;
        if (st.hoveredEntry !== -1) {
          st.hoveredEntry = -1;
          syncStacks(st.displayedSpread, -1);
          st.onHoverIndexChange?.(-1);
        }
        setCursorHint('');
        renderer.domElement.style.cursor = 'default';
        return;
      }

      const hit = hits[0];
      const localPt = bookGroup.worldToLocal(hit.point.clone());

      // Check Contents Index row hover on spread 0 left page
      if (hit.object === leftStack && st.displayedSpread === 0) {
        const rowIdx = getContentsHitIndex(localPt);
        if (rowIdx !== st.hoveredEntry) {
          st.hoveredEntry = rowIdx;
          syncStacks(0, rowIdx);
          st.onHoverIndexChange?.(rowIdx);
        }
        if (rowIdx !== -1) {
          const entry = st.spreads[0].left.entries[rowIdx];
          st.peelSide = null;
          setCursorHint(`Ir a ${entry.title}`);
          renderer.domElement.style.cursor = 'pointer';
          return;
        }
      } else if (st.hoveredEntry !== -1) {
        st.hoveredEntry = -1;
        syncStacks(st.displayedSpread, -1);
        st.onHoverIndexChange?.(-1);
      }

      const total = st.spreads.length;
      if (hit.object === rightStack && st.displayedSpread < total - 1) {
        st.peelSide = localPt.x > PW * 0.45 ? 'right' : null;
        setCursorHint('Siguiente →');
        renderer.domElement.style.cursor = 'pointer';
      } else if (hit.object === leftStack && st.displayedSpread > 0) {
        st.peelSide = localPt.x < -PW * 0.45 ? 'left' : null;
        setCursorHint('← Anterior');
        renderer.domElement.style.cursor = 'pointer';
      } else {
        st.peelSide = null;
        setCursorHint('');
        renderer.domElement.style.cursor = 'default';
      }
    }

    function handlePointerLeave() {
      const st = stateRef.current;
      st.peelSide = null;
      setPointerPos(p => ({ ...p, visible: false }));
      setCursorHint('');
    }

    function handleClick(e) {
      const st = stateRef.current;
      if (st.mode === 'preview') {
        st.onRequestOpen?.();
        return;
      }
      if (st.coverOpen < 0.85 || st.activeFlip) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects([leftStack, rightStack], false);
      if (!hits.length) return;
      const hit = hits[0];
      const localPt = bookGroup.worldToLocal(hit.point.clone());

      // Click on Contents Index item -> cascade flip!
      if (hit.object === leftStack && st.displayedSpread === 0) {
        const rowIdx = getContentsHitIndex(localPt);
        if (rowIdx !== -1) {
          const entry = st.spreads[0].left.entries[rowIdx];
          if (entry && typeof entry.spreadIndex === 'number') {
            st.onSpreadChange?.(entry.spreadIndex);
            return;
          }
        }
      }

      const total = st.spreads.length;
      if (hit.object === rightStack && st.displayedSpread < total - 1) {
        st.onSpreadChange?.(st.displayedSpread + 1);
      } else if (hit.object === leftStack && st.displayedSpread > 0) {
        st.onSpreadChange?.(st.displayedSpread - 1);
      }
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleClick);

    // ResizeObserver for crisp responsive aspect ratio
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    ro.observe(container);

    // IntersectionObserver so preview canvas pauses when scrolled out of view
    const io = new IntersectionObserver(entries => {
      stateRef.current.visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.05 });
    io.observe(container);

    // Main animation loop
    let rafId = 0;
    let lastTime = performance.now();
    const mountTime = performance.now();

    function animate(now = performance.now()) {
      rafId = requestAnimationFrame(animate);
      const st = stateRef.current;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      if (!st.visible) return;

      const isReader = st.mode === 'reader';

      // Wall-clock driven cover opening (0 -> 1 in 700ms regardless of GPU/software FPS)
      if (isReader) {
        st.coverOpen = Math.min(1, (now - mountTime) / 700);
      } else {
        st.coverOpen = 0;
      }
      const easeCover = st.coverOpen >= 0.999 ? 1 : 1 - Math.pow(1 - st.coverOpen, 3);

      frontCoverPivot.rotation.z = easeCover * Math.PI;
      frontCoverPivot.position.y = CT + BT * (1 - easeCover);
      leftStack.visible = easeCover > 0.72;
      closedSpineCap.visible = easeCover < 0.2;

      // Book placement & camera push-in choreography
      if (!isReader) {
        bookGroup.position.x = THREE.MathUtils.lerp(bookGroup.position.x, -0.32, dt * 4);
        bookGroup.position.z = THREE.MathUtils.lerp(bookGroup.position.z, 0.08, dt * 4);
        bookGroup.rotation.y = THREE.MathUtils.lerp(bookGroup.rotation.y, -0.14 + st.mouseX * 0.035, dt * 4);

        const targetCamX = 0.25 + st.mouseX * 0.22;
        const targetCamY = 4.65 - st.mouseY * 0.14;
        const targetCamZ = 4.35;
        camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), dt * 4);
        camera.lookAt(0.15, 0.1, 0.05);

        propsGroup.scale.setScalar(1);
        keySpot.position.x = THREE.MathUtils.lerp(keySpot.position.x, 0.4 + st.mouseX * 0.6, dt * 3);
      } else {
        // Center open book & smoothly push camera into ergonomic reading perspective
        const centerShift = THREE.MathUtils.lerp(-0.95, 0, easeCover);
        bookGroup.position.x = centerShift;
        bookGroup.position.z = 0;
        bookGroup.rotation.y = THREE.MathUtils.lerp(bookGroup.rotation.y, st.mouseX * 0.018, dt * 4);

        const aspect = camera.aspect || 1.6;
        const fitDist = aspect < 1.35 ? 6.9 / aspect : 5.15;
        const camY = THREE.MathUtils.lerp(5.8, fitDist * 0.96, easeCover);
        const camZ = THREE.MathUtils.lerp(4.6, fitDist * 0.42, easeCover);
        camera.position.lerp(new THREE.Vector3(st.mouseX * 0.14, camY, camZ), dt * 4.5);
        camera.lookAt(0, 0.12, 0.04);

        // Gently widen desk props as book opens so they frame the open spread cleanly
        propsGroup.children.forEach((prop, idx) => {
          const push = easeCover * 0.55;
          if (idx < 3) prop.position.x = [-2.98, -2.52, -2.72][idx] - push;
          else prop.position.x = [2.96, 3.02][idx - 3] + push;
        });

        keySpot.position.x = THREE.MathUtils.lerp(keySpot.position.x, st.mouseX * 0.45, dt * 3);
      }

      // Page-turn & cascade state machine
      if (isReader && easeCover > 0.85) {
        if (!st.activeFlip && st.flipQueue.length > 0) {
          const next = st.flipQueue.shift();
          st.activeFlip = {
            ...next,
            progress: next.dir === 1 ? 0 : 1,
          };
          st.peelValue = 0;
          st.peelSide = null;

          // Configure textures during flip:
          // Forward (from -> to): rightStack immediately shows `to.right` beneath, turning sheet front = `from.right`, back = `to.left`.
          // Backward (from -> to): leftStack immediately shows `to.left` beneath, turning sheet front = `to.right`, back = `from.left`.
          if (next.dir === 1) {
            turningFrontMat.map = getSpreadTexture(next.from, 'right');
            turningBackMat.map = getSpreadTexture(next.to, 'left');
            rightPageMat.map = getSpreadTexture(next.to, 'right');
            leftPageMat.map = getSpreadTexture(next.from, 'left');
          } else {
            turningFrontMat.map = getSpreadTexture(next.to, 'right');
            turningBackMat.map = getSpreadTexture(next.from, 'left');
            leftPageMat.map = getSpreadTexture(next.to, 'left');
            rightPageMat.map = getSpreadTexture(next.from, 'right');
          }
          turningFrontMat.needsUpdate = true;
          turningBackMat.needsUpdate = true;
          leftPageMat.needsUpdate = true;
          rightPageMat.needsUpdate = true;
          turningFrontMesh.visible = true;
          turningBackMesh.visible = true;
        }

        if (st.activeFlip) {
          const af = st.activeFlip;
          af.progress += af.dir * dt * af.speed;
          const done = (af.dir === 1 && af.progress >= 1) || (af.dir === -1 && af.progress <= 0);
          const p = Math.max(0, Math.min(1, af.progress));
          const baseY = CT + Math.max(leftStack.scale.y, rightStack.scale.y);
          deformSheetGeometry(sheetGeoFront, p, 0, 'right', baseY);
          deformSheetGeometry(sheetGeoBack, p, 0, 'right', baseY - 0.002);

          if (done) {
            st.displayedSpread = af.to;
            st.activeFlip = null;
            turningFrontMesh.visible = false;
            turningBackMesh.visible = false;
            syncStacks(st.displayedSpread, st.hoveredEntry);
          }
        } else {
          // Live corner peel on hover
          const targetPeel = st.peelSide ? 1 : 0;
          st.peelValue += (targetPeel - st.peelValue) * Math.min(1, dt * 10);
          if (st.peelValue > 0.01 && st.peelSide) {
            const baseY = CT + (st.peelSide === 'right' ? rightStack.scale.y : leftStack.scale.y);
            turningFrontMesh.visible = true;
            turningBackMesh.visible = false;
            turningFrontMat.map = getSpreadTexture(st.displayedSpread, st.peelSide);
            turningFrontMat.needsUpdate = true;
            deformSheetGeometry(sheetGeoFront, 0, st.peelValue, st.peelSide, baseY);
          } else {
            turningFrontMesh.visible = false;
            turningBackMesh.visible = false;
          }
        }
      } else {
        turningFrontMesh.visible = false;
        turningBackMesh.visible = false;
      }

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      for (const tex of texturePool.values()) tex.dispose();
      texturePool.clear();
      blankTex.dispose();
      frontCoverTex.dispose();
      insideCoverTex.dispose();
      deskTex.dispose();
      pageEdgeTex.dispose();

      scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else if (obj.material) obj.material.dispose();
      });
      renderer.dispose();
    };
  }, [mode, site]);

  return (
    <div className={`lamplit-canvas-wrap ${mode}`}>
      <div ref={hostRef} className="lamplit-canvas-host" aria-hidden="true" />
      {pointerPos.visible && cursorHint && (
        <div
          className="lamplit-cursor-pill"
          style={{ transform: `translate3d(${pointerPos.x + 16}px, ${pointerPos.y + 16}px, 0)` }}
          aria-hidden="true"
        >
          {cursorHint}
        </div>
      )}
    </div>
  );
}
