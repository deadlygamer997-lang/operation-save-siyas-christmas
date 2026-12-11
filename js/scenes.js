import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createGrinchFootprintMesh } from './forest.js';

function createWarmChristmasEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x16272b);

  const panels = [
    { pos: [8, 2, -2], rot: [0, -Math.PI / 2, 0], size: [10, 6], color: 0xffa652, intensity: 3.4 },
    { pos: [-8, 3.5, 0], rot: [0, Math.PI / 2, 0], size: [9, 8], color: 0xffd782, intensity: 2.6 },
    { pos: [-3, 5, -9], rot: [0, 0, 0], size: [8, 6], color: 0x8cc2ff, intensity: 2.5 },
    { pos: [0, 9, 2], rot: [Math.PI / 2, 0, 0], size: [14, 14], color: 0xffe4bc, intensity: 1.5 },
    { pos: [1, 4, 10], rot: [0, Math.PI, 0], size: [10, 6], color: 0xffdfba, intensity: 1.8 }
  ];

  panels.forEach((p) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(p.size[0], p.size[1]),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.color).multiplyScalar(p.intensity),
        side: THREE.DoubleSide
      })
    );
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
  });

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

/* ---------- Procedural PBR Canvas Textures ---------- */

function createWoodPlankTextures() {
  const size = 512;
  const diff = document.createElement('canvas');
  diff.width = diff.height = size;
  const ctx = diff.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = bump.height = size;
  const bctx = bump.getContext('2d');

  const rough = document.createElement('canvas');
  rough.width = rough.height = size;
  const rctx = rough.getContext('2d');

  ctx.fillStyle = '#8f6542';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#7c7c7c';
  rctx.fillRect(0, 0, size, size);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const tone = (row % 3 - 1) * 11 + ((row * 7) % 9 - 4);
    ctx.fillStyle = `rgb(${154 + tone},${108 + Math.round(tone * 0.72)},${70 + Math.round(tone * 0.5)})`;
    ctx.fillRect(0, y, size, plankH);

    const rv = 112 + (row % 3) * 14;
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(0, y, size, plankH);

    for (let i = 0; i < 42; i++) {
      const gy = y + Math.random() * plankH;
      const gh = 1 + Math.random() * 2;
      ctx.fillStyle = i % 2 ? 'rgba(62,34,14,0.11)' : 'rgba(232,190,138,0.08)';
      ctx.fillRect(0, gy, size, gh);
      bctx.fillStyle = i % 2 ? 'rgba(40,40,40,0.22)' : 'rgba(215,215,215,0.16)';
      bctx.fillRect(0, gy, size, gh);
    }

    ctx.fillStyle = 'rgba(34, 18, 8, 0.72)';
    ctx.fillRect(0, y, size, 2.5);
    ctx.fillStyle = 'rgba(235, 196, 145, 0.14)';
    ctx.fillRect(0, y + 2.5, size, 1.5);
    bctx.fillStyle = '#181818';
    bctx.fillRect(0, y, size, 3);
    rctx.fillStyle = '#e8e8e8';
    rctx.fillRect(0, y, size, 3);

    const jointX = ((row * 185 + 90) % 440) + 35;
    ctx.fillStyle = 'rgba(34, 18, 8, 0.65)';
    ctx.fillRect(jointX, y, 2.5, plankH);
    bctx.fillStyle = '#181818';
    bctx.fillRect(jointX, y, 2.5, plankH);
  }

  const map = new THREE.CanvasTexture(diff);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.2, 2.3);

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.2, 2.3);

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3.2, 2.3);

  return { map, bumpMap, roughnessMap };
}

function createTealWallTextures() {
  const size = 512;
  const diff = document.createElement('canvas');
  diff.width = diff.height = size;
  const ctx = diff.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = bump.height = size;
  const bctx = bump.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#16373c');
  grad.addColorStop(0.55, '#214c52');
  grad.addColorStop(1, '#132e32');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.02)';
    ctx.fillRect(x, 0, 14, size);
  }
  for (let i = 0; i < 4500; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.016)' : 'rgba(0,0,0,0.024)';
    ctx.fillRect(px, py, 2, 2);
    bctx.fillStyle = Math.random() > 0.5 ? 'rgba(180,180,180,0.22)' : 'rgba(75,75,75,0.22)';
    bctx.fillRect(px, py, 2, 2);
  }

  const map = new THREE.CanvasTexture(diff);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  return { map, bumpMap };
}

function createRugTextures() {
  const size = 512;
  const diff = document.createElement('canvas');
  diff.width = diff.height = size;
  const ctx = diff.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = bump.height = size;
  const bctx = bump.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 16, 256, 256, 256);
  grad.addColorStop(0, '#c8355a');
  grad.addColorStop(0.76, '#ab2448');
  grad.addColorStop(0.88, '#8d1b3a');
  grad.addColorStop(1, '#6f142d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(248, 218, 152, 0.44)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 240, 212, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 8000; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,232,235,0.055)' : 'rgba(35,4,12,0.065)';
    ctx.fillRect(px, py, 2, 2);
    bctx.fillStyle = Math.random() > 0.5 ? 'rgba(215,215,215,0.35)' : 'rgba(40,40,40,0.35)';
    bctx.fillRect(px, py, 2, 2);
  }

  const map = new THREE.CanvasTexture(diff);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  return { map, bumpMap };
}

function createPineNeedleTextures() {
  const size = 256;
  const diff = document.createElement('canvas');
  diff.width = diff.height = size;
  const ctx = diff.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = bump.height = size;
  const bctx = bump.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#2a8540');
  grad.addColorStop(0.55, '#1e6931');
  grad.addColorStop(1, '#144b23');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const a = Math.PI / 2 + (Math.random() - 0.5) * 0.9;
    const len = 5 + Math.random() * 8;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(84,185,96,0.38)' : 'rgba(12,50,22,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();

    bctx.strokeStyle = i % 2 ? 'rgba(220,220,220,0.42)' : 'rgba(35,35,35,0.42)';
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(diff);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1.5);

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1.5);

  return { map, bumpMap };
}

function createBrickFireboxTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1b110d';
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const bh = size / rows;
  const bw = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 48 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${shade + 18}, ${Math.round(shade * 0.62)}, ${Math.round(shade * 0.45)})`;
      ctx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
    }
  }
  const soot = ctx.createLinearGradient(0, 0, 0, size);
  soot.addColorStop(0, 'rgba(10,5,4,0.55)');
  soot.addColorStop(0.65, 'rgba(20,10,6,0.2)');
  soot.addColorStop(1, 'rgba(90,32,8,0.28)');
  ctx.fillStyle = soot;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGiftWrapTexture(boxColorHex, pattern = 'stripe') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = boxColorHex;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'stripe') {
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.22)';
    ctx.lineWidth = 14;
    for (let i = -size; i < size * 2; i += 36) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  } else if (pattern === 'dots') {
    ctx.fillStyle = 'rgba(255, 224, 138, 0.34)';
    for (let y = 16; y < size; y += 32) {
      for (let x = 16; x < size; x += 32) {
        const ox = (y / 32) % 2 === 0 ? 0 : 16;
        ctx.beginPath();
        ctx.arc((x + ox) % size, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'plaid') {
    ctx.fillStyle = 'rgba(218, 52, 52, 0.24)';
    for (let i = 0; i < size; i += 48) {
      ctx.fillRect(i, 0, 12, size);
      ctx.fillRect(0, i, size, 12);
    }
    ctx.fillStyle = 'rgba(248, 214, 120, 0.32)';
    for (let i = 24; i < size; i += 48) {
      ctx.fillRect(i, 0, 3, size);
      ctx.fillRect(0, i, size, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallPaintingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, '#12274c');
  sky.addColorStop(0.65, '#3b5a8a');
  sky.addColorStop(1, '#d99a6c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(195, 68, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d7e7f7';
  ctx.beginPath();
  ctx.ellipse(128, 285, 180, 95, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6b3e26';
  ctx.fillRect(88, 175, 76, 56);
  ctx.fillStyle = '#e7f1fa';
  ctx.beginPath();
  ctx.moveTo(76, 178);
  ctx.lineTo(126, 134);
  ctx.lineTo(176, 178);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffcf6b';
  ctx.fillRect(114, 192, 24, 22);

  ctx.fillStyle = '#1b4735';
  [[45, 225], [208, 232]].forEach(([tx, ty]) => {
    ctx.beginPath();
    ctx.moveTo(tx, ty - 75);
    ctx.lineTo(tx - 26, ty);
    ctx.lineTo(tx + 26, ty);
    ctx.closePath();
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftGlowSpriteTexture(innerColor, outerColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.4, outerColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMoonBeamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(155, 205, 255, 0.22)');
  grad.addColorStop(0.55, 'rgba(130, 185, 255, 0.08)');
  grad.addColorStop(1, 'rgba(120, 175, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFlameTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 185, 8, 64, 150, 95);
  grad.addColorStop(0, 'rgba(255, 254, 220, 1)');
  grad.addColorStop(0.32, 'rgba(255, 198, 64, 0.96)');
  grad.addColorStop(0.68, 'rgba(255, 102, 20, 0.62)');
  grad.addColorStop(1, 'rgba(255, 55, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(64, 10);
  ctx.bezierCurveTo(118, 95, 122, 215, 64, 248);
  ctx.bezierCurveTo(6, 215, 10, 95, 64, 10);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStockingMonogramTexture(letter = 'S') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c42430';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#ffe294';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- Reusable Openable Hero 3D Gift Box Builder (with Rising Mystery Star!) ---------- */

function createMiniMysteryStar() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.2 : 0.088;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2
  });
  geo.center();
  return new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: 0xffe478,
      emissive: 0xffc132,
      emissiveIntensity: 1.9,
      roughness: 0.16,
      metalness: 0.65
    })
  );
}

export function createGiftBox({ width, height, depth, boxColor, ribbonColor, name, pattern = 'stripe' }) {
  const group = new THREE.Group();
  group.name = name;

  const hexStr = '#' + new THREE.Color(boxColor).getHexString();
  const wrapTex = createGiftWrapTexture(hexStr, pattern);

  const boxMat = new THREE.MeshPhysicalMaterial({
    map: wrapTex,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35
  });
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: ribbonColor,
    roughness: 0.24,
    metalness: 0.32,
    sheen: 0.7,
    sheenColor: new THREE.Color(0xffffff)
  });

  const bodyH = height * 0.82;
  const lidH = height * 0.22;
  const ribW = Math.min(width, depth) * 0.19;

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, bodyH, depth), boxMat);
  body.position.y = bodyH * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const ribBodyX = new THREE.Mesh(new THREE.BoxGeometry(width * 1.022, bodyH * 0.99, ribW), ribbonMat);
  ribBodyX.position.y = bodyH * 0.5;
  group.add(ribBodyX);

  const ribBodyZ = new THREE.Mesh(new THREE.BoxGeometry(ribW, bodyH * 0.99, depth * 1.022), ribbonMat);
  ribBodyZ.position.y = bodyH * 0.5;
  group.add(ribBodyZ);

  // Golden mystery interior glow, upward light pillar & floating mystery star (keeps real gift secret!)
  const innerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.92, depth * 0.92),
    new THREE.MeshBasicMaterial({ color: 0xfff5c0 })
  );
  innerGlow.rotation.x = -Math.PI / 2;
  innerGlow.position.y = bodyH + 0.005;
  innerGlow.visible = false;
  group.add(innerGlow);

  const glowBeamMat = new THREE.MeshBasicMaterial({
    color: 0xffe280,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const glowBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.88, width * 0.42, 1.95, 20, 1, true),
    glowBeamMat
  );
  glowBeam.position.y = bodyH + 0.95;
  glowBeam.visible = false;
  group.add(glowBeam);

  const mysteryStar = createMiniMysteryStar();
  mysteryStar.position.y = bodyH * 0.55;
  mysteryStar.visible = false;
  group.add(mysteryStar);

  // Separate animated lid + top ribbons + sculpted 4-loop bow
  const lidGroup = new THREE.Group();
  lidGroup.position.y = bodyH;
  group.add(lidGroup);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(width * 1.06, lidH, depth * 1.06), boxMat);
  lid.position.y = lidH * 0.5;
  lid.castShadow = true;
  lid.receiveShadow = true;
  lidGroup.add(lid);

  const ribLidX = new THREE.Mesh(new THREE.BoxGeometry(width * 1.078, lidH * 1.04, ribW), ribbonMat);
  ribLidX.position.y = lidH * 0.5;
  lidGroup.add(ribLidX);

  const ribLidZ = new THREE.Mesh(new THREE.BoxGeometry(ribW, lidH * 1.04, depth * 1.078), ribbonMat);
  ribLidZ.position.y = lidH * 0.5;
  lidGroup.add(ribLidZ);

  const bowGroup = new THREE.Group();
  bowGroup.position.y = lidH;
  const loopGeo = new THREE.TorusGeometry(ribW * 0.84, ribW * 0.23, 12, 24);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * ribW * 0.65, ribW * 0.46, Math.sin(angle) * ribW * 0.65);
    loop.rotation.set(0.46, -angle, 0.24);
    loop.scale.set(1.18, 0.72, 1);
    loop.castShadow = true;
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(ribW * 0.44, 14, 14), ribbonMat);
  knot.position.y = ribW * 0.34;
  bowGroup.add(knot);
  lidGroup.add(bowGroup);

  group.userData = {
    lidGroup,
    lidHomeY: bodyH,
    innerGlow,
    glowBeam,
    glowBeamMat,
    mysteryStar
  };

  return group;
}

/* ---------- Hero 8-Tier Lush Christmas Tree ---------- */

function createStarMesh(glowTex) {
  const starGroup = new THREE.Group();

  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.54 : 0.23;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 3
  });
  geo.center();

  const star = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: 0xffd75e,
      emissive: 0xffba2e,
      emissiveIntensity: 1.55,
      roughness: 0.18,
      metalness: 0.62
    })
  );
  star.castShadow = true;
  starGroup.add(star);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffd978,
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  halo.scale.set(2.1, 2.1, 1);
  starGroup.add(halo);

  return starGroup;
}

function buildChristmasTree(twinkleLights, glowTex) {
  const tree = new THREE.Group();
  tree.position.set(-3.35, 0, -1.15);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.62, 0.28, 44),
    new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.45 })
  );
  base.position.y = 0.14;
  base.castShadow = true;
  base.receiveShadow = true;
  tree.add(base);

  const goldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.53, 0.032, 12, 44),
    new THREE.MeshStandardMaterial({ color: 0xf0c55b, metalness: 0.82, roughness: 0.22 })
  );
  goldRing.rotation.x = Math.PI / 2;
  goldRing.position.y = 0.27;
  tree.add(goldRing);

  const { map: pineMap, bumpMap: pineBump } = createPineNeedleTextures();
  const pineMat = new THREE.MeshStandardMaterial({
    map: pineMap,
    bumpMap: pineBump,
    bumpScale: 0.055,
    color: 0x9df0ab,
    roughness: 0.68,
    metalness: 0.03
  });

  const tiers = [
    { rBottom: 1.82, rTop: 1.05, h: 1.05, y: 0.78 },
    { rBottom: 1.64, rTop: 0.92, h: 1.0, y: 1.38 },
    { rBottom: 1.44, rTop: 0.76, h: 0.96, y: 1.94 },
    { rBottom: 1.24, rTop: 0.62, h: 0.92, y: 2.48 },
    { rBottom: 1.02, rTop: 0.48, h: 0.88, y: 2.98 },
    { rBottom: 0.82, rTop: 0.34, h: 0.82, y: 3.44 },
    { rBottom: 0.6, rTop: 0.18, h: 0.78, y: 3.86 },
    { rBottom: 0.38, rTop: 0.02, h: 0.72, y: 4.24 }
  ];

  tiers.forEach((t, idx) => {
    const geo = new THREE.CylinderGeometry(t.rTop, t.rBottom, t.h, 42, 4, false);
    const pos = geo.attributes.position;
    const lobes = 11 + idx;
    for (let i = 0; i < pos.count; i++) {
      const vy = pos.getY(i);
      const frac = THREE.MathUtils.clamp((-vy / (t.h * 0.5) + 1) * 0.5, 0, 1);
      if (frac > 0.35) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const angle = Math.atan2(vz, vx);
        const scallop = 1 + Math.sin(angle * lobes + idx * 1.1) * 0.085 * frac;
        pos.setX(i, vx * scallop);
        pos.setZ(i, vz * scallop);
        pos.setY(i, vy - Math.max(0, Math.sin(angle * lobes + idx * 1.1)) * 0.09 * frac);
      }
    }
    geo.computeVertexNormals();
    const tierMesh = new THREE.Mesh(geo, pineMat);
    tierMesh.position.y = t.y;
    tierMesh.castShadow = true;
    tierMesh.receiveShadow = true;
    tree.add(tierMesh);
  });

  const star = createStarMesh(glowTex);
  star.position.y = 4.74;
  tree.add(star);

  const wireMat = new THREE.MeshStandardMaterial({ color: 0xe8c468, roughness: 0.24, metalness: 0.85 });
  const spiralPoints = [];
  const totalSteps = 108;
  for (let i = 0; i <= totalSteps; i++) {
    const u = i / totalSteps;
    const y = 0.5 + u * 3.86;
    const radius = THREE.MathUtils.lerp(1.74, 0.2, u) + Math.sin(u * Math.PI * 12) * 0.055;
    const angle = u * Math.PI * 8.4 - 0.55;
    spiralPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }

  const garlandCurve = new THREE.CatmullRomCurve3(spiralPoints);
  tree.add(new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 130, 0.017, 6, false), wireMat));

  // Shared fairy-light materials (4 twinkling phase groups -> minimal GPU state changes!)
  const bulbGeo = new THREE.SphereGeometry(0.052, 10, 10);
  const bulbMats = [0xffe394, 0xffd078, 0xfff2c2, 0xffd888].map((col, idx) => {
    const m = new THREE.MeshStandardMaterial({
      color: 0xfff8dc,
      emissive: col,
      emissiveIntensity: 1.5,
      roughness: 0.15
    });
    twinkleLights.push({ material: m, phase: idx * 1.55, speed: 2.0 + idx * 0.45, base: 1.35 });
    return m;
  });

  // Shared clearcoated glass ornament materials & geometries
  const ornamentPalette = [0xe83b35, 0xf7c948, 0x76bce6, 0xf5f1e6, 0xf29eb4, 0x4fc468];
  const orbMats = ornamentPalette.map((col) =>
    new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.08,
      metalness: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0
    })
  );
  const orbGeo = new THREE.SphereGeometry(0.118, 18, 18);
  const capGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.055, 8);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xf2cd6a, metalness: 0.88, roughness: 0.18 });
  const spriteMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffdf8a,
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  for (let i = 2; i < totalSteps - 2; i++) {
    const p = spiralPoints[i];
    if (i % 3 === 0) {
      const bulb = new THREE.Mesh(bulbGeo, bulbMats[i % bulbMats.length]);
      bulb.position.set(p.x * 1.018, p.y - 0.03, p.z * 1.018);
      tree.add(bulb);

      if (p.z > -0.2 && i % 6 === 0) {
        const sp = new THREE.Sprite(spriteMat);
        sp.position.copy(bulb.position);
        sp.scale.set(0.44, 0.44, 1);
        tree.add(sp);
      }
    }

    if (i % 5 === 1) {
      const orbGroup = new THREE.Group();
      orbGroup.position.set(p.x * 1.04, p.y - 0.1, p.z * 1.04);
      const orb = new THREE.Mesh(orbGeo, orbMats[i % orbMats.length]);
      orb.castShadow = true;
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.118;
      orbGroup.add(orb, cap);
      tree.add(orbGroup);
    }
  }

  return { tree, star };
}

/* ---------- Carved Fireplace with Stockings, Garland, Candles & Ember Sparks ---------- */

function buildChristmasStocking(x, colorHex, letter = null) {
  const group = new THREE.Group();
  group.position.set(x, 1.88, 0.5);
  group.rotation.z = x < 0 ? 0.06 : x > 0 ? -0.06 : 0;

  const legMat = letter
    ? new THREE.MeshStandardMaterial({ map: createStockingMonogramTexture(letter), roughness: 0.82 })
    : new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.82 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.92 });
  const toeMat = new THREE.MeshStandardMaterial({ color: 0xf2e8d6, roughness: 0.85 });

  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.11, 0.13, 14), cuffMat);
  cuff.scale.set(1.1, 1, 0.65);
  cuff.position.y = 0.08;
  group.add(cuff);

  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.34, 0.11), legMat);
  leg.position.y = -0.14;
  leg.castShadow = true;
  group.add(leg);

  const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.15, 6, 10), legMat);
  foot.rotation.z = Math.PI / 2 - 0.15;
  foot.position.set(0.06, -0.32, 0.01);
  group.add(foot);

  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), toeMat);
  toe.position.set(0.15, -0.33, 0.01);
  group.add(toe);

  return group;
}

function buildFireplace(flames, twinkleLights, glowTex) {
  const fp = new THREE.Group();
  fp.position.set(2.0, 0, -3.55);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8f5935, roughness: 0.52 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x673c22, roughness: 0.58 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6b84c, metalness: 0.85, roughness: 0.25 });
  const brickTex = createBrickFireboxTexture();
  const fireboxMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9 });

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.08, 0.74), woodMat);
  leftPillar.position.set(-0.98, 1.04, 0);
  leftPillar.castShadow = true;
  leftPillar.receiveShadow = true;

  const rightPillar = leftPillar.clone();
  rightPillar.position.x = 0.98;

  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.72, 0.05), darkWoodMat);
  leftTrim.position.set(-0.98, 1.02, 0.38);
  const rightTrim = leftTrim.clone();
  rightTrim.position.x = 0.98;

  const header = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.44, 0.74), woodMat);
  header.position.set(0, 1.94, 0);
  header.castShadow = true;

  const mantelShelf = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.18, 0.96), darkWoodMat);
  mantelShelf.position.set(0, 2.22, 0.08);
  mantelShelf.castShadow = true;
  mantelShelf.receiveShadow = true;

  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.16, 1.04), darkWoodMat);
  hearth.position.set(0, 0.08, 0.12);
  hearth.receiveShadow = true;

  const backBox = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.72, 0.14), fireboxMat);
  backBox.position.set(0, 0.95, -0.26);

  const sideBrickL = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.7), fireboxMat);
  sideBrickL.rotation.y = Math.PI / 2;
  sideBrickL.position.set(-0.73, 0.95, 0.02);
  const sideBrickR = sideBrickL.clone();
  sideBrickR.rotation.y = -Math.PI / 2;
  sideBrickR.position.x = 0.73;

  fp.add(leftPillar, rightPillar, leftTrim, rightTrim, header, mantelShelf, hearth, backBox, sideBrickL, sideBrickR);

  [-0.46, 0.46].forEach((ax) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.36, 10), brassMat);
    post.position.set(ax, 0.32, 0.24);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), brassMat);
    finial.position.set(ax, 0.52, 0.24);
    fp.add(post, finial);
  });

  const logMat = new THREE.MeshStandardMaterial({
    color: 0x381e12,
    emissive: 0x451204,
    emissiveIntensity: 0.65,
    roughness: 0.92
  });
  const logGeo = new THREE.CylinderGeometry(0.115, 0.125, 0.92, 10);
  const log1 = new THREE.Mesh(logGeo, logMat);
  log1.position.set(0, 0.26, -0.02);
  log1.rotation.set(0, 0.22, Math.PI / 2);
  const log2 = new THREE.Mesh(logGeo, logMat);
  log2.position.set(0.04, 0.36, -0.08);
  log2.rotation.set(0.18, -0.35, Math.PI / 2);
  fp.add(log1, log2);

  const emberBed = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0xff5a14,
      emissive: 0xff6512,
      emissiveIntensity: 2.1,
      roughness: 0.75
    })
  );
  emberBed.scale.set(1.28, 0.24, 0.68);
  emberBed.position.set(0, 0.2, -0.04);
  fp.add(emberBed);

  const flameTex = createFlameTexture();
  const flameConfigs = [
    { x: 0.0, y: 0.72, z: 0.02, w: 0.74, h: 1.12, speed: 5.2, phase: 0.0 },
    { x: -0.27, y: 0.6, z: -0.02, w: 0.48, h: 0.82, speed: 6.4, phase: 1.7 },
    { x: 0.27, y: 0.58, z: -0.01, w: 0.46, h: 0.78, speed: 5.9, phase: 3.1 },
    { x: 0.04, y: 0.56, z: 0.07, w: 0.4, h: 0.66, speed: 7.4, phase: 4.5 }
  ];

  flameConfigs.forEach((cfg) => {
    const mat = new THREE.MeshBasicMaterial({
      map: flameTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.h), mat);
    mesh.position.set(cfg.x, cfg.y, cfg.z);
    fp.add(mesh);
    flames.push({ mesh, baseY: cfg.y, baseX: cfg.x, speed: cfg.speed, phase: cfg.phase });
  });

  const sparkCount = 26;
  const sparkPos = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 0.75;
    sparkPos[i * 3 + 1] = 0.25 + Math.random() * 1.15;
    sparkPos[i * 3 + 2] = -0.05 + (Math.random() - 0.5) * 0.25;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const fireSparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      map: glowTex,
      color: 0xffa638,
      size: 0.078,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  fp.add(fireSparks);

  const mantelWire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.28, 2.15, 0.48),
    new THREE.Vector3(-0.38, 1.84, 0.51),
    new THREE.Vector3(0.45, 1.88, 0.51),
    new THREE.Vector3(1.28, 2.14, 0.48)
  ]);
  fp.add(new THREE.Mesh(
    new THREE.TubeGeometry(mantelWire, 28, 0.048, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x1e5c2e, roughness: 0.78 })
  ));

  [-0.26, 0.56].forEach((bx, idx) => {
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff9e2,
      emissive: 0xffe099,
      emissiveIntensity: 2.0,
      roughness: 0.14
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 16), bulbMat);
    bulb.position.set(bx, idx === 0 ? 1.76 : 1.82, 0.53);
    fp.add(bulb);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffdc8a,
        transparent: true,
        opacity: 0.54,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.copy(bulb.position);
    halo.scale.set(0.7, 0.7, 1);
    fp.add(halo);

    twinkleLights.push({ material: bulbMat, phase: idx * 2.1, speed: 1.4, base: 1.85 });
  });

  fp.add(
    buildChristmasStocking(-0.88, 0x226e48, null),
    buildChristmasStocking(0.08, 0xc42430, 'S'),
    buildChristmasStocking(0.95, 0xb82436, null)
  );

  const candleWaxMat = new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.48 });
  [
    { x: -1.05, h: 0.36, r: 0.08 },
    { x: -0.84, h: 0.24, r: 0.07 },
    { x: 1.02, h: 0.32, r: 0.075 }
  ].forEach((c, idx) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r * 1.04, c.h, 14), candleWaxMat);
    body.position.set(c.x, 2.31 + c.h * 0.5, 0.12);
    body.castShadow = true;
    fp.add(body);

    const cfMat = new THREE.MeshStandardMaterial({
      color: 0xfff7c2,
      emissive: 0xffb838,
      emissiveIntensity: 2.2
    });
    const cf = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 8), cfMat);
    cf.position.set(c.x, 2.31 + c.h + 0.055, 0.12);
    fp.add(cf);
    twinkleLights.push({ material: cfMat, phase: idx * 1.6, speed: 6.5, base: 2.0 });
  });

  return { fireplace: fp, fireSparks };
}

/* ---------- Wooden Entrance Door with Instanced Lush Wreath & Festive Doorframe Garland ---------- */

function buildEntranceDoor(woodBump, twinkleLights) {
  const frameGroup = new THREE.Group();
  frameGroup.position.set(4.95, 0, -4.08);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x7b4c2d, bumpMap: woodBump, bumpScale: 0.015, roughness: 0.54 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x623920, bumpMap: woodBump, bumpScale: 0.02, roughness: 0.46 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x502c16, bumpMap: woodBump, bumpScale: 0.02, roughness: 0.52 });

  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.58, 0.36), frameMat);
  leftFrame.position.set(-1.17, 2.29, -0.04);
  const rightFrame = leftFrame.clone();
  rightFrame.position.x = 1.17;
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.24, 0.38), frameMat);
  topFrame.position.set(0, 4.56, -0.04);
  frameGroup.add(leftFrame, rightFrame, topFrame);

  // Festive pine & fairy-light garland draped over the top of the entrance doorway!
  const doorGarlandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.26, 3.65, 0.17),
    new THREE.Vector3(-1.22, 4.62, 0.19),
    new THREE.Vector3(0.0, 4.52, 0.2),
    new THREE.Vector3(1.22, 4.62, 0.19),
    new THREE.Vector3(1.26, 3.65, 0.17)
  ]);
  frameGroup.add(new THREE.Mesh(
    new THREE.TubeGeometry(doorGarlandCurve, 34, 0.072, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x1e602e, roughness: 0.78 })
  ));

  const doorBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d4,
    emissive: 0xffd56e,
    emissiveIntensity: 1.55
  });
  twinkleLights.push({ material: doorBulbMat, phase: 0.8, speed: 2.2, base: 1.4 });
  const doorBulbGeo = new THREE.SphereGeometry(0.048, 8, 8);
  for (let i = 1; i <= 11; i++) {
    const bp = doorGarlandCurve.getPoint(i / 12);
    const b = new THREE.Mesh(doorBulbGeo, doorBulbMat);
    b.position.set(bp.x, bp.y - 0.02, bp.z + 0.06);
    frameGroup.add(b);
  }

  // Snowy night porch behind doorway
  const porchBack = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 6.2),
    new THREE.MeshBasicMaterial({ color: 0x0e2039 })
  );
  porchBack.position.set(0, 2.8, -3.2);
  frameGroup.add(porchBack);

  const porchSnowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 3.6),
    new THREE.MeshStandardMaterial({ color: 0xa4c3e8, roughness: 0.78 })
  );
  porchSnowFloor.rotation.x = -Math.PI / 2;
  porchSnowFloor.position.set(0, 0.01, -1.75);
  frameGroup.add(porchSnowFloor);

  const porchGlow = new THREE.PointLight(0x7fb8ff, 3.0, 7.2, 1.4);
  porchGlow.position.set(0, 3.2, -1.5);
  frameGroup.add(porchGlow);

  const doorPivot = new THREE.Group();
  doorPivot.name = 'EntranceDoorPivot';
  doorPivot.position.set(1.07, 0, 0.08);
  frameGroup.add(doorPivot);

  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.14, 4.42, 0.13), doorMat);
  doorLeaf.position.set(-1.07, 2.21, 0);
  doorLeaf.castShadow = true;
  doorLeaf.receiveShadow = true;
  doorPivot.add(doorLeaf);

  [
    [-1.56, 3.22, 0.68, 1.26],
    [-0.58, 3.22, 0.68, 1.26],
    [-1.56, 1.26, 0.68, 1.38],
    [-0.58, 1.26, 0.68, 1.38]
  ].forEach(([px, py, pw, ph]) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.05), panelMat);
    panel.position.set(px, py, 0.068);
    doorPivot.add(panel);
  });

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf4c852, metalness: 0.86, roughness: 0.18 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.045), brassMat);
  plate.position.set(-1.92, 2.15, 0.085);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), brassMat);
  knob.position.set(-1.92, 2.22, 0.18);
  doorPivot.add(plate, knob);

  // Instanced lush multi-frond pine wreath (1 draw call for all 28 fronds!)
  const wreath = new THREE.Group();
  wreath.position.set(-1.07, 3.22, 0.13);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x216b2f, roughness: 0.72 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x2d873d, roughness: 0.65 });
  const wreathTorus = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.14, 14, 34), ringMat);
  wreathTorus.castShadow = true;
  wreath.add(wreathTorus);

  const frondInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.28, 7), frondMat, 28);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.57, Math.sin(a) * 0.57, 0.06 + (i % 3) * 0.02);
    dummy.rotation.set(0.22, 0, a + 0.45);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    frondInst.setMatrixAt(i, dummy.matrix);
  }
  frondInst.instanceMatrix.needsUpdate = true;
  wreath.add(frondInst);

  const berryMat = new THREE.MeshPhysicalMaterial({ color: 0xe32424, roughness: 0.14, clearcoat: 1.0 });
  const goldDotMat = new THREE.MeshStandardMaterial({
    color: 0xffd562, emissive: 0xffb229, emissiveIntensity: 1.15, metalness: 0.6, roughness: 0.2
  });
  const berryInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.052, 10, 10), berryMat, 9);
  const goldInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 10, 10), goldDotMat, 9);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 0.56 + (i % 2 === 0 ? 0.06 : -0.05);
    dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.15);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    if (i % 2 === 0) berryInst.setMatrixAt(i / 2, dummy.matrix);
    else goldInst.setMatrixAt((i - 1) / 2, dummy.matrix);
  }
  berryInst.instanceMatrix.needsUpdate = true;
  goldInst.instanceMatrix.needsUpdate = true;
  wreath.add(berryInst, goldInst);

  const bowMat = new THREE.MeshPhysicalMaterial({ color: 0xd92228, roughness: 0.42, sheen: 0.8 });
  const leftBow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), bowMat);
  leftBow.position.set(-0.14, 0.58, 0.17);
  leftBow.rotation.z = 0.3;
  const rightBow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), bowMat);
  rightBow.position.set(0.14, 0.58, 0.17);
  rightBow.rotation.z = -0.3;
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.04), bowMat);
  tailL.position.set(-0.1, 0.36, 0.15);
  tailL.rotation.z = 0.18;
  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.04), bowMat);
  tailR.position.set(0.1, 0.36, 0.15);
  tailR.rotation.z = -0.18;
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), bowMat);
  bowCenter.position.set(0, 0.57, 0.2);
  wreath.add(leftBow, rightBow, tailL, tailR, bowCenter);
  doorPivot.add(wreath);

  return { frameGroup, doorPivot };
}

/* ---------- Window Vista, Frosted Sill & Volumetric Moonlight Shaft ---------- */

function buildWindowAndSnowyForest() {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({ color: 0xc2ccd4, roughness: 0.45 });
  const w = 3.7;
  const h = 2.75;
  const cx = -2.35;
  const cy = 4.28;
  const cz = -4.06;

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.2, 0.38), frameMat);
  sill.position.set(cx, cy - h / 2 - 0.06, cz + 0.1);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.22, 0.34), frameMat);
  topTrim.position.set(cx, cy + h / 2 + 0.06, cz + 0.06);
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.26), frameMat);
  leftTrim.position.set(cx - w / 2 - 0.06, cy, cz);
  const rightTrim = leftTrim.clone();
  rightTrim.position.x = cx + w / 2 + 0.06;
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.15), frameMat);
  mullionV.position.set(cx, cy, cz);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, 0.15), frameMat);
  mullionH.position.set(cx, cy, cz);
  group.add(sill, topTrim, leftTrim, rightTrim, mullionV, mullionH);

  const outerSillSnow = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.08, w * 0.9, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0xdeeeff, roughness: 0.65 })
  );
  outerSillSnow.rotation.z = Math.PI / 2;
  outerSillSnow.position.set(cx, cy - h / 2 + 0.05, cz - 0.08);
  group.add(outerSillSnow);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshPhysicalMaterial({
      color: 0xaad0f5,
      transparent: true,
      opacity: 0.14,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0
    })
  );
  glass.position.set(cx, cy, cz - 0.02);
  group.add(glass);

  // Subtle volumetric winter moonlight ray angling gently into the room
  const beamMat = new THREE.MeshBasicMaterial({
    map: createMoonBeamTexture(),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const moonBeam = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.8), beamMat);
  moonBeam.position.set(cx + 0.6, 2.75, -1.9);
  moonBeam.rotation.set(-0.58, 0.12, -0.22);
  group.add(moonBeam);

  // Moonlit starry winter sky outside the window
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 512;
  const sctx = skyCanvas.getContext('2d');
  const sgrad = sctx.createLinearGradient(0, 0, 0, 512);
  sgrad.addColorStop(0, '#0a1736');
  sgrad.addColorStop(0.5, '#193566');
  sgrad.addColorStop(0.85, '#345a8f');
  sgrad.addColorStop(1, '#5076a8');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 512, 512);

  const mg = sctx.createRadialGradient(340, 145, 8, 340, 145, 78);
  mg.addColorStop(0, 'rgba(255,254,240,1)');
  mg.addColorStop(0.25, 'rgba(225,240,255,0.65)');
  mg.addColorStop(1, 'rgba(120,175,255,0)');
  sctx.fillStyle = mg;
  sctx.fillRect(250, 55, 180, 180);

  sctx.fillStyle = '#ffffff';
  for (let i = 0; i < 85; i++) {
    sctx.globalAlpha = 0.28 + Math.random() * 0.72;
    sctx.beginPath();
    sctx.arc(Math.random() * 512, Math.random() * 290, 0.8 + Math.random() * 1.7, 0, Math.PI * 2);
    sctx.fill();
  }
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 7.5),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  backdrop.position.set(cx, cy + 0.2, -9.2);
  group.add(backdrop);

  const snowHill = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 22, 14),
    new THREE.MeshStandardMaterial({ color: 0xb6d0ee, roughness: 0.8 })
  );
  snowHill.scale.set(1.25, 0.28, 0.32);
  snowHill.position.set(cx, 2.65, -6.6);
  group.add(snowHill);

  const outsidePineMat = new THREE.MeshStandardMaterial({ color: 0x224268, roughness: 0.78 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xd0e4fa, roughness: 0.65 });
  [
    [-3.7, 2.85, -6.1, 1.0],
    [-2.8, 2.85, -7.0, 1.2],
    [-1.6, 2.85, -6.3, 1.1],
    [-0.9, 2.85, -7.2, 1.25]
  ].forEach(([tx, ty, tz, sc]) => {
    const pine = new THREE.Group();
    pine.position.set(tx, ty, tz);
    pine.scale.setScalar(sc);
    for (let k = 0; k < 3; k++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.72 - k * 0.16, 1.1, 10), outsidePineMat);
      cone.position.y = k * 0.62 + 0.5;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56 - k * 0.12, 0.48, 10), snowCapMat);
      cap.position.y = k * 0.62 + 0.86;
      pine.add(cone, cap);
    }
    group.add(pine);
  });

  const snowCount = 195;
  const snowPositions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = cx + (Math.random() - 0.5) * 3.55;
    snowPositions[i * 3 + 1] = 2.9 + Math.random() * 2.85;
    snowPositions[i * 3 + 2] = -4.6 - Math.random() * 2.3;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({
    map: createSoftGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(220,240,255,0.65)'),
    size: 0.145,
    transparent: true,
    opacity: 0.9,
    depthWrite: false
  });
  const snowOutside = new THREE.Points(snowGeo, snowMat);
  group.add(snowOutside);

  return { group, snowOutside };
}

/* ---------- Cozy Storytelling Room Details (Corner Lights, Painting, Hot Cocoa Table) ---------- */

function buildRoomDetails(twinkleLights, glowTex) {
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.8, 6.2, -2.1),
    new THREE.Vector3(-5.6, 5.75, -2.5),
    new THREE.Vector3(-4.4, 5.88, -3.1),
    new THREE.Vector3(-3.4, 6.3, -3.9)
  ]);
  group.add(new THREE.Mesh(
    new THREE.TubeGeometry(curve, 22, 0.018, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x264830, roughness: 0.7 })
  ));

  const colors = [0xffcf54, 0x52c762, 0x67b6e3, 0xe8483c, 0xffcf54];
  colors.forEach((col, i) => {
    const p = curve.getPoint((i + 0.6) / (colors.length + 0.4));
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 1.0,
      roughness: 0.18
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), mat);
    bulb.position.set(p.x, p.y - 0.16, p.z);
    group.add(bulb);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.copy(bulb.position);
    halo.scale.set(0.7, 0.7, 1);
    group.add(halo);

    twinkleLights.push({ material: mat, phase: i * 1.2, speed: 1.5, base: 0.92 });
  });

  // Painted winter-cottage framed art on left wall
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.48, 1.18),
    new THREE.MeshStandardMaterial({ color: 0x6d4228, roughness: 0.55 })
  );
  frame.position.set(-6.9, 3.7, -2.1);
  frame.castShadow = true;
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(0.94, 1.24),
    new THREE.MeshStandardMaterial({ map: createWallPaintingTexture(), roughness: 0.65 })
  );
  art.rotation.y = Math.PI / 2;
  art.position.set(-6.83, 3.7, -2.1);
  group.add(frame, art);

  // Wooden side table with festive hot cocoa & cookies
  const tableGroup = new THREE.Group();
  tableGroup.position.set(-5.75, 0, -0.35);
  const tableWood = new THREE.MeshStandardMaterial({ color: 0x704528, roughness: 0.52 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.08, 24), tableWood);
  top.position.y = 1.04;
  top.castShadow = true;
  top.receiveShadow = true;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.0, 14), tableWood);
  leg.position.y = 0.52;
  leg.castShadow = true;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 20), tableWood);
  foot.position.y = 0.04;
  tableGroup.add(top, leg, foot);

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.095, 0.22, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xc9262e, roughness: 0.2, clearcoat: 0.85 })
  );
  mug.position.set(0.12, 1.19, 0.1);
  mug.castShadow = true;
  const cocoa = new THREE.Mesh(
    new THREE.CircleGeometry(0.095, 14),
    new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.25 })
  );
  cocoa.rotation.x = -Math.PI / 2;
  cocoa.position.set(0.12, 1.29, 0.1);
  tableGroup.add(mug, cocoa);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.15, 0.035, 18),
    new THREE.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.25 })
  );
  plate.position.set(-0.18, 1.1, -0.08);
  const cookieMat = new THREE.MeshStandardMaterial({ color: 0xc28642, roughness: 0.8 });
  [[-0.22, 1.13, -0.1], [-0.12, 1.13, -0.05], [-0.18, 1.16, -0.08]].forEach(([cx, cy, cz]) => {
    const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.068, 0.028, 10), cookieMat);
    ck.position.set(cx, cy, cz);
    tableGroup.add(ck);
  });
  tableGroup.add(plate);
  group.add(tableGroup);

  return group;
}

function buildDroppedGiftSparkle() {
  const group = new THREE.Group();
  group.visible = false;

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.78, 40),
    new THREE.MeshBasicMaterial({
      color: 0xffe28a,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  group.add(ring);

  const count = 28;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = 0.32 + Math.random() * 0.48;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = 0.1 + Math.random() * 1.15;
    pos[i * 3 + 2] = Math.sin(a) * r;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: createSoftGlowSpriteTexture('rgba(255,248,204,1)', 'rgba(255,204,96,0.45)'),
      size: 0.17,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  group.add(points);

  return { group, ring, points };
}

function buildFinaleSparkles() {
  const count = 150;
  const pos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 3.8;
    pos[i * 3 + 1] = 0.5 + Math.random() * 3.2;
    pos[i * 3 + 2] = 0.4 + (Math.random() - 0.5) * 1.6;
    velocities[i * 3] = (Math.random() - 0.5) * 0.65;
    velocities[i * 3 + 1] = 0.68 + Math.random() * 1.4;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: createSoftGlowSpriteTexture('rgba(255,250,214,1)', 'rgba(255,206,84,0.5)'),
      size: 0.24,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  points.visible = false;

  return { points, velocities };
}

function buildIndoorFootprints(roomGroup) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.25, 0.045, 0.58),
    new THREE.Vector3(1.55, 0.045, -0.32),
    new THREE.Vector3(3.1, 0.045, -1.65),
    new THREE.Vector3(4.5, 0.045, -3.15),
    new THREE.Vector3(4.85, 0.045, -4.45)
  ]);

  const footprints = [];
  const count = 11;
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const p = curve.getPointAt(u);
    const ahead = curve.getPointAt(Math.min(u + 0.05, 1));
    const dir = new THREE.Vector3().subVectors(ahead, p).normalize();
    const right = new THREE.Vector3(-dir.z, 0, dir.x);
    const side = i % 2 === 0 ? -1 : 1;

    const fp = createGrinchFootprintMesh(side);
    fp.group.position.copy(p).addScaledVector(right, side * 0.18);
    fp.group.position.y = 0.048;
    fp.group.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI;
    fp.group.scale.setScalar(0.001);
    fp.group.visible = false;
    roomGroup.add(fp.group);
    footprints.push({ ...fp, targetScale: 0.96, revealed: false, revealAge: 0 });
  }
  return footprints;
}

/* ---------- Main Living Room Scene Builder ---------- */

export function createLivingRoomScene(container) {
  const isMobile = window.innerWidth < 800;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f2024);
  scene.fog = new THREE.FogExp2(0x102326, 0.015);

  const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  scene.environment = createWarmChristmasEnvMap(renderer);
  scene.environmentIntensity = 0.65;

  const camera = new THREE.PerspectiveCamera(
    38,
    container.clientWidth / container.clientHeight,
    0.1,
    85
  );
  camera.position.set(0.15, 2.95, 10.6);
  camera.lookAt(0.05, 2.48, -1.2);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(container.clientWidth, container.clientHeight),
    0.34,
    0.58,
    0.82
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const glowTex = createSoftGlowSpriteTexture('rgba(255,252,235,1)', 'rgba(255,212,118,0.45)');

  const roomGroup = new THREE.Group();
  roomGroup.name = 'LivingRoomEnvironment';
  scene.add(roomGroup);

  const { map: wallMap, bumpMap: wallBump } = createTealWallTextures();
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallMap,
    bumpMap: wallBump,
    bumpScale: 0.014,
    roughness: 0.82
  });

  const backPanels = [
    { x: -5.65, y: 3.6, w: 2.9, h: 7.2 },
    { x: -2.35, y: 1.45, w: 3.7, h: 2.9 },
    { x: -2.35, y: 6.425, w: 3.7, h: 1.55 },
    { x: 1.69, y: 3.6, w: 4.38, h: 7.2 },
    { x: 4.95, y: 5.81, w: 2.14, h: 2.78 },
    { x: 6.56, y: 3.6, w: 1.08, h: 7.2 }
  ];
  backPanels.forEach(({ x, y, w, h }) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), wallMat);
    m.position.set(x, y, -4.2);
    m.receiveShadow = true;
    roomGroup.add(m);
  });

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.2), wallMat);
  leftWall.position.set(-7.0, 3.6, 2.8);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = true;
  roomGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.2), wallMat);
  rightWall.position.set(7.0, 3.6, 2.8);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = true;
  roomGroup.add(rightWall);

  const trimWoodMat = new THREE.MeshStandardMaterial({ color: 0x523522, roughness: 0.56 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x163136, roughness: 0.72 });

  const backWainscotL = new THREE.Mesh(new THREE.BoxGeometry(10.88, 1.32, 0.05), wainscotMat);
  backWainscotL.position.set(-1.56, 0.78, -4.06);
  const backWainscotR = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.32, 0.05), wainscotMat);
  backWainscotR.position.set(6.54, 0.78, -4.06);
  const chairRailL = new THREE.Mesh(new THREE.BoxGeometry(10.92, 0.1, 0.09), trimWoodMat);
  chairRailL.position.set(-1.56, 1.45, -4.05);
  const chairRailR = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 0.09), trimWoodMat);
  chairRailR.position.set(6.54, 1.45, -4.05);
  const baseboardLeft = new THREE.Mesh(new THREE.BoxGeometry(10.98, 0.24, 0.09), trimWoodMat);
  baseboardLeft.position.set(-1.61, 0.12, -4.05);
  const baseboardRight = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.24, 0.09), trimWoodMat);
  baseboardRight.position.set(6.56, 0.12, -4.05);
  const crownBack = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.22, 0.16), trimWoodMat);
  crownBack.position.set(0, 6.95, -4.04);
  roomGroup.add(backWainscotL, backWainscotR, chairRailL, chairRailR, baseboardLeft, baseboardRight, crownBack);

  const { map: floorMap, bumpMap: floorBump, roughnessMap: floorRough } = createWoodPlankTextures();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(15.5, 13.5),
    new THREE.MeshStandardMaterial({
      map: floorMap,
      bumpMap: floorBump,
      bumpScale: 0.035,
      roughnessMap: floorRough,
      roughness: 0.44,
      metalness: 0.06
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.5);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  const { map: rugMap, bumpMap: rugBump } = createRugTextures();
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(3.48, 3.52, 0.04, 60),
    new THREE.MeshStandardMaterial({
      map: rugMap,
      bumpMap: rugBump,
      bumpScale: 0.025,
      roughness: 0.92
    })
  );
  rug.position.set(-1.35, 0.02, -0.45);
  rug.receiveShadow = true;
  roomGroup.add(rug);

  const twinkleLights = [];
  const flames = [];

  const { tree, star } = buildChristmasTree(twinkleLights, glowTex);
  roomGroup.add(tree);

  const { fireplace, fireSparks } = buildFireplace(flames, twinkleLights, glowTex);
  roomGroup.add(fireplace);

  const { frameGroup, doorPivot } = buildEntranceDoor(floorBump, twinkleLights);
  roomGroup.add(frameGroup);

  const { group: windowGroup, snowOutside } = buildWindowAndSnowyForest();
  roomGroup.add(windowGroup);

  roomGroup.add(buildRoomDetails(twinkleLights, glowTex));

  // Three patterned openable presents
  const giftOrange = createGiftBox({
    width: 0.86, height: 0.72, depth: 0.86,
    boxColor: 0xe86e22, ribbonColor: 0xf7f4ee,
    name: 'Gift_1_Orange', pattern: 'stripe'
  });
  giftOrange.position.set(-0.85, 0.04, 0.72);
  giftOrange.rotation.y = 0.22;

  const giftCrimson = createGiftBox({
    width: 0.74, height: 0.64, depth: 0.74,
    boxColor: 0xb9273a, ribbonColor: 0xf0c965,
    name: 'Gift_2_Crimson', pattern: 'dots'
  });
  giftCrimson.position.set(-2.05, 0.04, 1.05);
  giftCrimson.rotation.y = -0.35;

  const giftEmerald = createGiftBox({
    width: 0.68, height: 0.78, depth: 0.68,
    boxColor: 0x1d6b57, ribbonColor: 0xe34545,
    name: 'Gift_3_Emerald', pattern: 'plaid'
  });
  giftEmerald.position.set(-3.25, 0.04, 1.15);
  giftEmerald.rotation.y = 0.42;

  const gifts = [giftOrange, giftCrimson, giftEmerald];
  const giftHomes = gifts.map((g) => ({
    pos: g.position.clone(),
    rotY: g.rotation.y
  }));
  gifts.forEach((g) => roomGroup.add(g));

  const droppedSparkle = buildDroppedGiftSparkle();
  roomGroup.add(droppedSparkle.group);

  const finaleSparkles = buildFinaleSparkles();
  roomGroup.add(finaleSparkles.points);

  const indoorFootprints = buildIndoorFootprints(roomGroup);

  const dustCount = isMobile ? 48 : 75;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 11.5;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 5.2;
    dustPos[i * 3 + 2] = -3.4 + Math.random() * 6.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMotes = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      map: createSoftGlowSpriteTexture('rgba(255,238,188,0.92)', 'rgba(255,205,112,0.28)'),
      size: 0.095,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  roomGroup.add(dustMotes);

  /* --- Cinematic Warm-vs-Cool Lighting Rig --- */
  roomGroup.add(new THREE.HemisphereLight(0x9ab8d9, 0x422a1a, 0.7));

  const keyLight = new THREE.DirectionalLight(0xffe6c4, 1.05);
  keyLight.position.set(1.5, 7.4, 7.0);
  keyLight.castShadow = true;
  const shadowSize = isMobile ? 1024 : 2048;
  keyLight.shadow.mapSize.set(shadowSize, shadowSize);
  keyLight.shadow.camera.left = -8.5;
  keyLight.shadow.camera.right = 8.5;
  keyLight.shadow.camera.top = 7.5;
  keyLight.shadow.camera.bottom = -2;
  keyLight.shadow.bias = -0.0005;
  roomGroup.add(keyLight);

  const moonLight = new THREE.DirectionalLight(0x88bdff, 0.85);
  moonLight.position.set(-4.5, 5.8, -8.0);
  moonLight.target.position.set(-1.0, 0.5, 1.5);
  roomGroup.add(moonLight, moonLight.target);

  const fireLight = new THREE.PointLight(0xff862e, 7.2, 13.0, 1.5);
  fireLight.position.set(2.0, 0.98, -2.65);
  fireLight.castShadow = !isMobile;
  fireLight.shadow.bias = -0.001;
  roomGroup.add(fireLight);

  const treeLight = new THREE.PointLight(0xffd278, 3.6, 8.5, 1.7);
  treeLight.position.set(-3.0, 2.55, 0.45);
  roomGroup.add(treeLight);

  const cameraBase = { x: 0.15, y: 2.95, z: 10.6, lookX: 0.05, lookY: 2.48 };

  function handleResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    const aspect = w / h;
    camera.aspect = aspect;

    if (aspect < 1.15) {
      camera.fov = 48;
      cameraBase.z = THREE.MathUtils.clamp(13.8 / Math.max(aspect, 0.55), 11.5, 16.5);
      cameraBase.y = 3.15;
    } else {
      camera.fov = 38;
      cameraBase.z = 10.6;
      cameraBase.y = 2.95;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  }

  handleResize();
  window.addEventListener('resize', handleResize);

  return {
    scene,
    roomGroup,
    camera,
    cameraBase,
    renderer,
    composer,
    doorPivot,
    gifts,
    giftHomes,
    droppedSparkle,
    finaleSparkles,
    indoorFootprints,
    star,
    fireLight,
    fireSparks,
    treeLight,
    flames,
    twinkleLights,
    snowOutside,
    dustMotes,
    glowTex
  };
}
