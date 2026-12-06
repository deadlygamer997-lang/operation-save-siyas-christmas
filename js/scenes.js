import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createGrinchFootprintMesh } from './forest.js';

/* ---------- Procedural Canvas PBR Textures ---------- */

function createWoodPlankTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9a714c';
  ctx.fillRect(0, 0, 1024, 1024);

  const plankH = 128;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const toneShift = (row % 3 - 1) * 10;
    const r = 158 + toneShift;
    const g = 114 + Math.round(toneShift * 0.7);
    const b = 76 + Math.round(toneShift * 0.5);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, 1024, plankH);

    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(72,42,20,0.08)' : 'rgba(225,185,135,0.07)';
      ctx.fillRect(0, y + Math.random() * plankH, 1024, 1 + Math.random() * 3);
    }

    ctx.fillStyle = 'rgba(42, 24, 12, 0.55)';
    ctx.fillRect(0, y, 1024, 3);

    const jointX = ((row * 370 + 180) % 900) + 60;
    ctx.fillRect(jointX, y, 3, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.2);
  return tex;
}

function createTealWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1b3f43');
  grad.addColorStop(0.6, '#265357');
  grad.addColorStop(1, '#173437');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.025)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRugTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  grad.addColorStop(0, '#c13358');
  grad.addColorStop(0.84, '#a62547');
  grad.addColorStop(0.95, '#891c3a');
  grad.addColorStop(1, '#751731');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255, 220, 225, 0.07)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 228, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,230,235,0.04)' : 'rgba(40,5,15,0.05)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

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

function createFlameTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 185, 8, 64, 150, 95);
  grad.addColorStop(0, 'rgba(255, 252, 210, 1)');
  grad.addColorStop(0.32, 'rgba(255, 194, 58, 0.95)');
  grad.addColorStop(0.68, 'rgba(255, 102, 20, 0.6)');
  grad.addColorStop(1, 'rgba(255, 60, 0, 0)');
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

/* ---------- Reusable Openable 3D Gift Box Builder ---------- */

export function createGiftBox({ width, height, depth, boxColor, ribbonColor, name }) {
  const group = new THREE.Group();
  group.name = name;

  const boxMat = new THREE.MeshStandardMaterial({
    color: boxColor,
    roughness: 0.42,
    metalness: 0.04
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.28,
    metalness: 0.12
  });

  const bodyH = height * 0.82;
  const lidH = height * 0.22;
  const ribW = Math.min(width, depth) * 0.19;

  // Lower box body + ribbons
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, bodyH, depth), boxMat);
  body.position.y = bodyH * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const ribBodyX = new THREE.Mesh(new THREE.BoxGeometry(width * 1.02, bodyH * 0.99, ribW), ribbonMat);
  ribBodyX.position.y = bodyH * 0.5;
  group.add(ribBodyX);

  const ribBodyZ = new THREE.Mesh(new THREE.BoxGeometry(ribW, bodyH * 0.99, depth * 1.02), ribbonMat);
  ribBodyZ.position.y = bodyH * 0.5;
  group.add(ribBodyZ);

  // Golden mystery interior glow & upward light beam (revealed when unwrapped in Scene 8!)
  const innerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.92, depth * 0.92),
    new THREE.MeshBasicMaterial({ color: 0xfff3b8 })
  );
  innerGlow.rotation.x = -Math.PI / 2;
  innerGlow.position.y = bodyH + 0.005;
  innerGlow.visible = false;
  group.add(innerGlow);

  const glowBeamMat = new THREE.MeshBasicMaterial({
    color: 0xffdf7a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const glowBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.85, width * 0.42, 1.85, 20, 1, true),
    glowBeamMat
  );
  glowBeam.position.y = bodyH + 0.9;
  glowBeam.visible = false;
  group.add(glowBeam);

  // Separate animated lid + top ribbons + sculpted bow
  const lidGroup = new THREE.Group();
  lidGroup.position.y = bodyH;
  group.add(lidGroup);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(width * 1.06, lidH, depth * 1.06), boxMat);
  lid.position.y = lidH * 0.5;
  lid.castShadow = true;
  lid.receiveShadow = true;
  lidGroup.add(lid);

  const ribLidX = new THREE.Mesh(new THREE.BoxGeometry(width * 1.075, lidH * 1.04, ribW), ribbonMat);
  ribLidX.position.y = lidH * 0.5;
  lidGroup.add(ribLidX);

  const ribLidZ = new THREE.Mesh(new THREE.BoxGeometry(ribW, lidH * 1.04, depth * 1.075), ribbonMat);
  ribLidZ.position.y = lidH * 0.5;
  lidGroup.add(ribLidZ);

  const bowGroup = new THREE.Group();
  bowGroup.position.y = lidH;
  const loopGeo = new THREE.TorusGeometry(ribW * 0.82, ribW * 0.22, 12, 24);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * ribW * 0.65, ribW * 0.45, Math.sin(angle) * ribW * 0.65);
    loop.rotation.set(0.45, -angle, 0.25);
    loop.scale.set(1.15, 0.72, 1);
    loop.castShadow = true;
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(ribW * 0.42, 14, 14), ribbonMat);
  knot.position.y = ribW * 0.32;
  bowGroup.add(knot);
  lidGroup.add(bowGroup);

  group.userData = {
    lidGroup,
    lidHomeY: bodyH,
    innerGlow,
    glowBeam,
    glowBeamMat
  };

  return group;
}

function createStarMesh() {
  const shape = new THREE.Shape();
  const points = 5;
  const outerR = 0.52;
  const innerR = 0.23;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffd152,
    emissive: 0xffb72b,
    emissiveIntensity: 1.35,
    roughness: 0.22,
    metalness: 0.4
  });

  const star = new THREE.Mesh(geo, mat);
  star.castShadow = true;
  return star;
}

function buildChristmasTree(twinkleLights) {
  const tree = new THREE.Group();
  tree.position.set(-3.35, 0, -1.15);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.56, 0.24, 48),
    new THREE.MeshStandardMaterial({ color: 0xebe6dd, roughness: 0.45 })
  );
  base.position.y = 0.12;
  base.castShadow = true;
  base.receiveShadow = true;
  tree.add(base);

  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x26793b,
    roughness: 0.62,
    metalness: 0.04
  });

  const tiers = [
    { rBottom: 1.72, rTop: 0.92, h: 1.25, y: 0.86 },
    { rBottom: 1.46, rTop: 0.72, h: 1.15, y: 1.74 },
    { rBottom: 1.18, rTop: 0.54, h: 1.05, y: 2.54 },
    { rBottom: 0.88, rTop: 0.32, h: 0.96, y: 3.26 },
    { rBottom: 0.56, rTop: 0.03, h: 0.96, y: 3.98 }
  ];

  tiers.forEach((t, idx) => {
    const geo = new THREE.CylinderGeometry(t.rTop, t.rBottom, t.h, 40, 4, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vy = pos.getY(i);
      if (vy < -t.h * 0.25) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const angle = Math.atan2(vz, vx);
        const scallop = 1 + Math.sin(angle * (10 + idx * 2)) * 0.045;
        pos.setX(i, vx * scallop);
        pos.setZ(i, vz * scallop);
      }
    }
    geo.computeVertexNormals();
    const tierMesh = new THREE.Mesh(geo, pineMat);
    tierMesh.position.y = t.y;
    tierMesh.castShadow = true;
    tierMesh.receiveShadow = true;
    tree.add(tierMesh);
  });

  const star = createStarMesh();
  star.position.y = 4.62;
  tree.add(star);

  const ornamentPalette = [0xe8483c, 0xf5c84c, 0x7cb7d9, 0x62b85b, 0xf2a7b8];
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0xd9b363,
    roughness: 0.35,
    metalness: 0.7
  });

  const bulbGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const orbGeo = new THREE.SphereGeometry(0.115, 20, 20);
  const capGeo = new THREE.CylinderGeometry(0.035, 0.04, 0.05, 10);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xe2c36b, metalness: 0.8, roughness: 0.2 });

  const spiralPoints = [];
  const totalSteps = 84;
  for (let i = 0; i <= totalSteps; i++) {
    const u = i / totalSteps;
    const y = 0.52 + u * 3.75;
    const radius = THREE.MathUtils.lerp(1.66, 0.24, u) + Math.sin(u * Math.PI * 10) * 0.05;
    const angle = u * Math.PI * 7.2 - 0.6;
    spiralPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }

  const garlandCurve = new THREE.CatmullRomCurve3(spiralPoints);
  const garlandMesh = new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 120, 0.015, 6, false), wireMat);
  tree.add(garlandMesh);

  for (let i = 2; i < totalSteps - 2; i++) {
    const p = spiralPoints[i];
    if (i % 3 === 0) {
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfff0b8,
        emissive: 0xffcf6b,
        emissiveIntensity: 1.4,
        roughness: 0.2
      });
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.copy(p).multiplyScalar(1.015);
      bulb.position.y = p.y - 0.03;
      tree.add(bulb);
      twinkleLights.push({
        material: bulbMat,
        phase: Math.random() * Math.PI * 2,
        speed: 1.6 + Math.random() * 2.2,
        base: 1.15
      });
    }

    if (i % 5 === 1) {
      const col = ornamentPalette[i % ornamentPalette.length];
      const orbMat = new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: 0.16,
        metalness: 0.28,
        clearcoat: 0.85,
        clearcoatRoughness: 0.1
      });
      const orbGroup = new THREE.Group();
      orbGroup.position.set(p.x * 1.03, p.y - 0.09, p.z * 1.03);
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.castShadow = true;
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.115;
      orbGroup.add(orb, cap);
      tree.add(orbGroup);
    }
  }

  return { tree, star };
}

function buildFireplace(flames, twinkleLights) {
  const fp = new THREE.Group();
  fp.position.set(2.0, 0, -3.55);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8f5b38, roughness: 0.62 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x6f4328, roughness: 0.68 });
  const fireboxMat = new THREE.MeshStandardMaterial({ color: 0x261712, roughness: 0.92 });

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.05, 0.72), woodMat);
  leftPillar.position.set(-0.96, 1.025, 0);
  leftPillar.castShadow = true;
  leftPillar.receiveShadow = true;

  const rightPillar = leftPillar.clone();
  rightPillar.position.x = 0.96;

  const header = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.42, 0.72), woodMat);
  header.position.set(0, 1.92, 0);
  header.castShadow = true;

  const mantelShelf = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.16, 0.9), darkWoodMat);
  mantelShelf.position.set(0, 2.18, 0.06);
  mantelShelf.castShadow = true;
  mantelShelf.receiveShadow = true;

  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.14, 0.92), darkWoodMat);
  hearth.position.set(0, 0.07, 0.06);
  hearth.receiveShadow = true;

  const backBox = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.68, 0.12), fireboxMat);
  backBox.position.set(0, 0.94, -0.26);

  fp.add(leftPillar, rightPillar, header, mantelShelf, hearth, backBox);

  const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2216, roughness: 0.9 });
  const logGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.88, 12);
  const log1 = new THREE.Mesh(logGeo, logMat);
  log1.position.set(0, 0.24, -0.02);
  log1.rotation.set(0, 0.22, Math.PI / 2);
  const log2 = new THREE.Mesh(logGeo, logMat);
  log2.position.set(0.04, 0.33, -0.08);
  log2.rotation.set(0.18, -0.35, Math.PI / 2);
  fp.add(log1, log2);

  const emberBed = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0xff5a14,
      emissive: 0xff6210,
      emissiveIntensity: 1.8,
      roughness: 0.8
    })
  );
  emberBed.scale.set(1.25, 0.22, 0.65);
  emberBed.position.set(0, 0.18, -0.04);
  fp.add(emberBed);

  const flameTex = createFlameTexture();
  const flameConfigs = [
    { x: 0.0, y: 0.68, z: 0.02, w: 0.68, h: 1.05, speed: 5.2, phase: 0.0 },
    { x: -0.26, y: 0.56, z: -0.02, w: 0.46, h: 0.78, speed: 6.4, phase: 1.7 },
    { x: 0.26, y: 0.54, z: -0.01, w: 0.44, h: 0.74, speed: 5.9, phase: 3.1 },
    { x: 0.04, y: 0.52, z: 0.06, w: 0.38, h: 0.62, speed: 7.4, phase: 4.5 }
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

  const mantelWire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.18, 2.08, 0.46),
    new THREE.Vector3(-0.35, 1.78, 0.49),
    new THREE.Vector3(0.45, 1.82, 0.49),
    new THREE.Vector3(1.18, 2.06, 0.46)
  ]);
  fp.add(new THREE.Mesh(
    new THREE.TubeGeometry(mantelWire, 28, 0.012, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x2f4b32, roughness: 0.6 })
  ));

  [-0.22, 0.58].forEach((bx, idx) => {
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff8df,
      emissive: 0xffdf99,
      emissiveIntensity: 1.9,
      roughness: 0.15
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), bulbMat);
    bulb.position.set(bx, idx === 0 ? 1.73 : 1.79, 0.5);
    fp.add(bulb);
    twinkleLights.push({ material: bulbMat, phase: idx * 2.1, speed: 1.4, base: 1.75 });
  });

  return fp;
}

function buildEntranceDoor() {
  const frameGroup = new THREE.Group();
  frameGroup.position.set(4.95, 0, -4.08);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x7b4c2d, roughness: 0.58 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x623920, roughness: 0.52 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x522e18, roughness: 0.58 });

  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.55, 0.34), frameMat);
  leftFrame.position.set(-1.16, 2.275, -0.05);
  const rightFrame = leftFrame.clone();
  rightFrame.position.x = 1.16;
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, 0.36), frameMat);
  topFrame.position.set(0, 4.54, -0.05);
  frameGroup.add(leftFrame, rightFrame, topFrame);

  const porchBack = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 6.2),
    new THREE.MeshBasicMaterial({ color: 0x10233d })
  );
  porchBack.position.set(0, 2.8, -3.2);
  frameGroup.add(porchBack);

  const porchSnowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x99b9df, roughness: 0.85 })
  );
  porchSnowFloor.rotation.x = -Math.PI / 2;
  porchSnowFloor.position.set(0, 0.01, -1.75);
  frameGroup.add(porchSnowFloor);

  const porchGlow = new THREE.PointLight(0x78b2ff, 2.4, 6.5, 1.5);
  porchGlow.position.set(0, 3.1, -1.5);
  frameGroup.add(porchGlow);

  const doorPivot = new THREE.Group();
  doorPivot.name = 'EntranceDoorPivot';
  doorPivot.position.set(1.07, 0, 0.08);
  frameGroup.add(doorPivot);

  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.14, 4.42, 0.12), doorMat);
  doorLeaf.position.set(-1.07, 2.21, 0);
  doorLeaf.castShadow = true;
  doorLeaf.receiveShadow = true;
  doorPivot.add(doorLeaf);

  [
    [-1.56, 3.22, 0.66, 1.25],
    [-0.58, 3.22, 0.66, 1.25],
    [-1.56, 1.26, 0.66, 1.38],
    [-0.58, 1.26, 0.66, 1.38]
  ].forEach(([px, py, pw, ph]) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.04), panelMat);
    panel.position.set(px, py, 0.065);
    doorPivot.add(panel);
  });

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf0c14b, metalness: 0.78, roughness: 0.24 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.04), brassMat);
  plate.position.set(-1.92, 2.15, 0.08);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 18), brassMat);
  knob.position.set(-1.92, 2.22, 0.17);
  doorPivot.add(plate, knob);

  const wreath = new THREE.Group();
  wreath.position.set(-1.07, 3.22, 0.12);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x2a7c38, roughness: 0.68 });
  const wreathTorus = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.16, 16, 36), ringMat);
  wreathTorus.castShadow = true;
  wreath.add(wreathTorus);

  const berryMat = new THREE.MeshStandardMaterial({ color: 0xd92b2b, roughness: 0.28, emissive: 0x3b0505 });
  const goldDotMat = new THREE.MeshStandardMaterial({ color: 0xffd262, emissive: 0xffae26, emissiveIntensity: 0.9 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 0.56 + (i % 2 === 0 ? 0.06 : -0.05);
    const deco = new THREE.Mesh(
      new THREE.SphereGeometry(i % 2 === 0 ? 0.055 : 0.038, 10, 10),
      i % 2 === 0 ? berryMat : goldDotMat
    );
    deco.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.14);
    wreath.add(deco);
  }

  const bowMat = new THREE.MeshStandardMaterial({ color: 0xd92828, roughness: 0.35 });
  const leftBow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.15, 0.07), bowMat);
  leftBow.position.set(-0.13, 0.56, 0.16);
  leftBow.rotation.z = 0.3;
  const rightBow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.15, 0.07), bowMat);
  rightBow.position.set(0.13, 0.56, 0.16);
  rightBow.rotation.z = -0.3;
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), bowMat);
  bowCenter.position.set(0, 0.55, 0.19);
  wreath.add(leftBow, rightBow, bowCenter);
  doorPivot.add(wreath);

  return { frameGroup, doorPivot };
}

function buildWindowAndSnowyForest() {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x9aa9b2, roughness: 0.5 });
  const w = 3.7;
  const h = 2.75;
  const cx = -2.35;
  const cy = 4.28;
  const cz = -4.06;

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.18, 0.34), frameMat);
  sill.position.set(cx, cy - h / 2 - 0.06, cz + 0.08);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.2, 0.3), frameMat);
  topTrim.position.set(cx, cy + h / 2 + 0.06, cz + 0.05);
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.2, h, 0.24), frameMat);
  leftTrim.position.set(cx - w / 2 - 0.06, cy, cz);
  const rightTrim = leftTrim.clone();
  rightTrim.position.x = cx + w / 2 + 0.06;
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.14), frameMat);
  mullionV.position.set(cx, cy, cz);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.14), frameMat);
  mullionH.position.set(cx, cy, cz);
  group.add(sill, topTrim, leftTrim, rightTrim, mullionV, mullionH);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshPhysicalMaterial({
      color: 0x9ec4e8,
      transparent: true,
      opacity: 0.12,
      roughness: 0.1,
      metalness: 0.1
    })
  );
  glass.position.set(cx, cy, cz - 0.02);
  group.add(glass);

  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 512;
  const sctx = skyCanvas.getContext('2d');
  const sgrad = sctx.createLinearGradient(0, 0, 0, 512);
  sgrad.addColorStop(0, '#0f2042');
  sgrad.addColorStop(0.55, '#1e3c6e');
  sgrad.addColorStop(1, '#3b5d8c');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 512, 512);

  sctx.fillStyle = '#ffffff';
  for (let i = 0; i < 65; i++) {
    sctx.globalAlpha = 0.25 + Math.random() * 0.7;
    sctx.beginPath();
    sctx.arc(Math.random() * 512, Math.random() * 280, 0.8 + Math.random() * 1.6, 0, Math.PI * 2);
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
    new THREE.SphereGeometry(2.8, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0xaec8e8, roughness: 0.85 })
  );
  snowHill.scale.set(1.25, 0.28, 0.32);
  snowHill.position.set(cx, 2.65, -6.6);
  group.add(snowHill);

  const outsidePineMat = new THREE.MeshStandardMaterial({ color: 0x26466d, roughness: 0.8 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xc5daf2, roughness: 0.7 });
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
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.54 - k * 0.12, 0.45, 10), snowCapMat);
      cap.position.y = k * 0.62 + 0.86;
      pine.add(cone, cap);
    }
    group.add(pine);
  });

  const snowCount = 190;
  const snowPositions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = cx + (Math.random() - 0.5) * 3.6;
    snowPositions[i * 3 + 1] = 2.9 + Math.random() * 2.9;
    snowPositions[i * 3 + 2] = -4.6 - Math.random() * 2.4;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({
    map: createSoftGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(220,240,255,0.6)'),
    size: 0.14,
    transparent: true,
    opacity: 0.88,
    depthWrite: false
  });
  const snowOutside = new THREE.Points(snowGeo, snowMat);
  group.add(snowOutside);

  return { group, snowOutside };
}

function buildCornerGarlandAndArt(twinkleLights) {
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.8, 6.2, -2.1),
    new THREE.Vector3(-5.6, 5.75, -2.5),
    new THREE.Vector3(-4.4, 5.88, -3.1),
    new THREE.Vector3(-3.4, 6.3, -3.9)
  ]);
  group.add(new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, 0.018, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x264830, roughness: 0.7 })
  ));

  const colors = [0xffcf54, 0x52c762, 0x67b6e3, 0xe8483c, 0xffcf54];
  colors.forEach((col, i) => {
    const p = curve.getPoint((i + 0.6) / (colors.length + 0.4));
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.85,
      roughness: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), mat);
    bulb.position.set(p.x, p.y - 0.16, p.z);
    group.add(bulb);
    twinkleLights.push({ material: mat, phase: i * 1.2, speed: 1.5, base: 0.78 });
  });

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.35, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x6d4228, roughness: 0.6 })
  );
  frame.position.set(-6.9, 3.65, -2.1);
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 1.14),
    new THREE.MeshStandardMaterial({ color: 0x8c2e2e, roughness: 0.7 })
  );
  art.rotation.y = Math.PI / 2;
  art.position.set(-6.84, 3.65, -2.1);
  group.add(frame, art);

  return group;
}

function buildDroppedGiftSparkle() {
  const group = new THREE.Group();
  group.visible = false;

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.76, 40),
    new THREE.MeshBasicMaterial({
      color: 0xffdf88,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  group.add(ring);

  const count = 24;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = 0.32 + Math.random() * 0.45;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = 0.1 + Math.random() * 1.1;
    pos[i * 3 + 2] = Math.sin(a) * r;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: createSoftGlowSpriteTexture('rgba(255,248,204,1)', 'rgba(255,204,96,0.45)'),
      size: 0.16,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  group.add(points);

  return { group, ring, points };
}

function buildFinaleSparkles() {
  const count = 130;
  const pos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 3.8;
    pos[i * 3 + 1] = 0.5 + Math.random() * 3.2;
    pos[i * 3 + 2] = 0.4 + (Math.random() - 0.5) * 1.6;
    velocities[i * 3] = (Math.random() - 0.5) * 0.65;
    velocities[i * 3 + 1] = 0.65 + Math.random() * 1.35;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: createSoftGlowSpriteTexture('rgba(255,250,214,1)', 'rgba(255,206,84,0.5)'),
      size: 0.22,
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
    footprints.push({ ...fp, targetScale: 0.95, revealed: false, revealAge: 0 });
  }
  return footprints;
}

/* ---------- Main Scene Builder ---------- */

export function createLivingRoomScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f2024);
  scene.fog = new THREE.FogExp2(0x102326, 0.016);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(
    38,
    container.clientWidth / container.clientHeight,
    0.1,
    80
  );
  camera.position.set(0.15, 2.95, 10.6);
  camera.lookAt(0.05, 2.48, -1.2);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(container.clientWidth, container.clientHeight),
    0.32,
    0.55,
    0.84
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const roomGroup = new THREE.Group();
  roomGroup.name = 'LivingRoomEnvironment';
  scene.add(roomGroup);

  const wallTex = createTealWallTexture();
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.84 });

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

  const baseboardMat = new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.65 });
  const baseboardLeft = new THREE.Mesh(new THREE.BoxGeometry(10.98, 0.24, 0.08), baseboardMat);
  baseboardLeft.position.set(-1.61, 0.12, -4.06);
  const baseboardRight = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.24, 0.08), baseboardMat);
  baseboardRight.position.set(6.56, 0.12, -4.06);
  roomGroup.add(baseboardLeft, baseboardRight);

  const floorTex = createWoodPlankTexture();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(15.5, 13.5),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.52, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.5);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.48, 0.035, 64),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.88 })
  );
  rug.position.set(-1.35, 0.018, -0.45);
  rug.receiveShadow = true;
  roomGroup.add(rug);

  const twinkleLights = [];
  const flames = [];

  const { tree, star } = buildChristmasTree(twinkleLights);
  roomGroup.add(tree);

  const fireplace = buildFireplace(flames, twinkleLights);
  roomGroup.add(fireplace);

  const { frameGroup, doorPivot } = buildEntranceDoor();
  roomGroup.add(frameGroup);

  const { group: windowGroup, snowOutside } = buildWindowAndSnowyForest();
  roomGroup.add(windowGroup);

  roomGroup.add(buildCornerGarlandAndArt(twinkleLights));

  // Three independent openable presents
  const giftOrange = createGiftBox({
    width: 0.86, height: 0.72, depth: 0.86,
    boxColor: 0xe86e22, ribbonColor: 0xf7f4ee,
    name: 'Gift_1_Orange'
  });
  giftOrange.position.set(-0.85, 0.035, 0.72);
  giftOrange.rotation.y = 0.22;

  const giftCrimson = createGiftBox({
    width: 0.74, height: 0.64, depth: 0.74,
    boxColor: 0xb9273a, ribbonColor: 0xf0c965,
    name: 'Gift_2_Crimson'
  });
  giftCrimson.position.set(-2.05, 0.035, 1.05);
  giftCrimson.rotation.y = -0.35;

  const giftEmerald = createGiftBox({
    width: 0.68, height: 0.78, depth: 0.68,
    boxColor: 0x1d6b57, ribbonColor: 0xe34545,
    name: 'Gift_3_Emerald'
  });
  giftEmerald.position.set(-3.25, 0.035, 1.15);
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

  const dustCount = 65;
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
      map: createSoftGlowSpriteTexture('rgba(255,236,184,0.9)', 'rgba(255,205,112,0.25)'),
      size: 0.09,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  roomGroup.add(dustMotes);

  /* --- Living Room Lighting --- */
  roomGroup.add(new THREE.HemisphereLight(0x88a8c9, 0x3b2618, 0.65));

  const keyLight = new THREE.DirectionalLight(0xffe4be, 0.98);
  keyLight.position.set(1.5, 7.2, 6.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -8;
  keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -2;
  keyLight.shadow.bias = -0.0005;
  roomGroup.add(keyLight);

  const moonLight = new THREE.DirectionalLight(0x7fb4ff, 0.72);
  moonLight.position.set(-4.5, 5.8, -8.0);
  moonLight.target.position.set(-1.0, 0.5, 1.5);
  roomGroup.add(moonLight, moonLight.target);

  const fireLight = new THREE.PointLight(0xff842c, 6.2, 11.5, 1.6);
  fireLight.position.set(2.0, 0.95, -2.75);
  fireLight.castShadow = true;
  fireLight.shadow.bias = -0.001;
  roomGroup.add(fireLight);

  const treeLight = new THREE.PointLight(0xffcf70, 3.0, 7.5, 1.8);
  treeLight.position.set(-3.1, 2.55, 0.35);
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
    treeLight,
    flames,
    twinkleLights,
    snowOutside,
    dustMotes
  };
}