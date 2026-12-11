import * as THREE from 'three';

function createSoftGlowTexture(stops) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
  stops.forEach(([pos, color]) => grad.addColorStop(pos, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSparklySnowTextures() {
  const size = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = diffCanvas.height = size;
  const dctx = diffCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  dctx.fillStyle = '#d3e6f9';
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 44; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 40 + Math.random() * 90;
    const dg = dctx.createRadialGradient(x, y, 4, x, y, r);
    dg.addColorStop(0, i % 2 ? 'rgba(248,253,255,0.24)' : 'rgba(150,184,224,0.18)');
    dg.addColorStop(1, 'rgba(211,230,249,0)');
    dctx.fillStyle = dg;
    dctx.fillRect(x - r, y - r, r * 2, r * 2);

    const bg = bctx.createRadialGradient(x, y, 4, x, y, r);
    bg.addColorStop(0, i % 2 ? 'rgba(220,220,220,0.28)' : 'rgba(40,40,40,0.22)');
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bctx.fillStyle = bg;
    bctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (let i = 0; i < 4400; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const bright = Math.random() > 0.35;
    dctx.fillStyle = bright ? 'rgba(255,255,255,0.48)' : 'rgba(145,178,218,0.22)';
    dctx.fillRect(px, py, 1.5, 1.5);
    bctx.fillStyle = bright ? 'rgba(255,255,255,0.42)' : 'rgba(30,30,30,0.35)';
    bctx.fillRect(px, py, 2, 2);
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(10, 10);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(10, 10);

  return { map, bumpMap };
}

function createAuroraTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  for (let x = 0; x < 512; x += 4) {
    const wave = Math.sin(x * 0.025) * 0.5 + 0.5;
    const wave2 = Math.cos(x * 0.06 + 1.2) * 0.5 + 0.5;
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, 'rgba(80, 140, 255, 0)');
    grad.addColorStop(0.26, `rgba(116, 102, 248, ${0.16 * wave2})`);
    grad.addColorStop(0.6, `rgba(52, 238, 184, ${0.42 * (0.45 + 0.55 * wave)})`);
    grad.addColorStop(0.84, `rgba(122, 255, 178, ${0.26 * wave})`);
    grad.addColorStop(1.0, 'rgba(80, 255, 170, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 5, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createSignpostTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#5a3822';
  ctx.fillRect(0, 0, 256, 96);
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(30,15,5,0.18)' : 'rgba(180,130,85,0.12)';
    ctx.fillRect(0, Math.random() * 96, 256, 2);
  }
  ctx.fillStyle = '#ffeec6';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SNOWY TRAIL →', 128, 49);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Shared glowing green Grinch footprint mesh (used both on the living room floor
 * and along the snowy forest trail).
 */
export function createGrinchFootprintMesh(side = 1) {
  const group = new THREE.Group();

  const printMat = new THREE.MeshStandardMaterial({
    color: 0x6ae840,
    emissive: 0x45d124,
    emissiveIntensity: 1.3,
    roughness: 0.36,
    transparent: true,
    opacity: 0.94
  });

  const soleShape = new THREE.Shape();
  soleShape.moveTo(0, -0.17);
  soleShape.bezierCurveTo(0.088, -0.17, 0.105, -0.02, 0.118, 0.09);
  soleShape.bezierCurveTo(0.118, 0.18, -0.108, 0.18, -0.108, 0.08);
  soleShape.bezierCurveTo(-0.088, -0.04, -0.075, -0.17, 0, -0.17);

  const soleGeo = new THREE.ShapeGeometry(soleShape, 14);
  soleGeo.rotateX(-Math.PI / 2);
  group.add(new THREE.Mesh(soleGeo, printMat));

  const toeConfigs = [
    { x: -0.076 * side, z: -0.22, r: 0.036 },
    { x: 0.0, z: -0.258, r: 0.042 },
    { x: 0.078 * side, z: -0.21, r: 0.033 }
  ];
  toeConfigs.forEach((tc) => {
    const toe = new THREE.Mesh(new THREE.CircleGeometry(tc.r, 10), printMat);
    toe.rotation.x = -Math.PI / 2;
    toe.position.set(tc.x, 0.002, tc.z);
    group.add(toe);
  });

  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 16),
    new THREE.MeshBasicMaterial({
      color: 0x68f242,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.001;
  group.add(halo);

  return { group, printMat, halo };
}

/**
 * Builds a single merged BufferGeometry for a multi-tiered scalloped pine tree
 * so 115+ trees render in just 3 GPU draw calls via THREE.InstancedMesh!
 */
function buildInstancedForestPines(group, treeSpecs, pineMat, snowCapMat, trunkMat) {
  const count = treeSpecs.length;
  const dummy = new THREE.Object3D();

  // 1. Trunks (1 draw call)
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.28, 1.35, 10);
  trunkGeo.translate(0, 0.675, 0);
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  // 2. 4 layered scalloped foliage tiers per tree (4 instanced draws -> super crisp silhouettes & shading)
  const layers = [
    { r: 1.72, h: 1.9, y: 1.65 },
    { r: 1.42, h: 1.72, y: 2.72 },
    { r: 1.1, h: 1.54, y: 3.72 },
    { r: 0.72, h: 1.32, y: 4.6 }
  ];

  const foliageInsts = [];
  const snowInsts = [];

  layers.forEach((l, layerIdx) => {
    const fGeo = new THREE.ConeGeometry(l.r, l.h, 14, 2);
    const fp = fGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      if (fp.getY(i) < 0) {
        const px = fp.getX(i);
        const pz = fp.getZ(i);
        const a = Math.atan2(pz, px);
        const droop = 1 + Math.sin(a * (7 + layerIdx)) * 0.11;
        fp.setX(i, px * droop);
        fp.setZ(i, pz * droop);
        fp.setY(i, fp.getY(i) - Math.abs(Math.sin(a * 7)) * 0.09);
      }
    }
    fGeo.computeVertexNormals();
    fGeo.translate(0, l.y, 0);

    const fInst = new THREE.InstancedMesh(fGeo, pineMat, count);
    fInst.castShadow = layerIdx < 2;
    fInst.receiveShadow = true;
    foliageInsts.push(fInst);

    const sGeo = new THREE.ConeGeometry(l.r * 0.83, l.h * 0.48, 14, 1);
    sGeo.translate(0, l.y + l.h * 0.28, 0);
    const sInst = new THREE.InstancedMesh(sGeo, snowCapMat, count);
    sInst.receiveShadow = true;
    snowInsts.push(sInst);
  });

  const colorTint = new THREE.Color();
  treeSpecs.forEach((spec, idx) => {
    dummy.position.set(spec.x, spec.y, spec.z);
    dummy.rotation.set(spec.tiltX, spec.rotY, spec.tiltZ);
    dummy.scale.set(spec.scale, spec.scale * spec.heightScale, spec.scale);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(idx, dummy.matrix);
    // Subtle natural conifer variation per tree
    colorTint.setHSL(0.45 + spec.hueShift, 0.48, 0.15 + spec.lightShift);
    foliageInsts.forEach((fi) => {
      fi.setMatrixAt(idx, dummy.matrix);
      fi.setColorAt(idx, colorTint);
    });
    snowInsts.forEach((si) => {
      si.setMatrixAt(idx, dummy.matrix);
    });
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  group.add(trunkInst);
  foliageInsts.forEach((fi) => {
    fi.instanceMatrix.needsUpdate = true;
    if (fi.instanceColor) fi.instanceColor.needsUpdate = true;
    group.add(fi);
  });
  snowInsts.forEach((si) => {
    si.instanceMatrix.needsUpdate = true;
    group.add(si);
  });
}

function buildTrailLantern(x, z, lanternLights, glowSpriteTex, colorHex = 0xffad4c, glassHex = 0xffaa3b) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1d, roughness: 0.78 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e2328, roughness: 0.35, metalness: 0.74 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xdcecff, roughness: 0.65 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 2.5, 10), woodMat);
  post.position.y = 1.25;
  post.castShadow = true;
  group.add(post);

  const postSnow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), snowMat);
  postSnow.scale.set(1.1, 0.55, 1.1);
  postSnow.position.y = 2.51;
  group.add(postSnow);

  const armDir = x < 0 ? 1 : -1;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.085, 0.085), woodMat);
  arm.position.set(armDir * 0.27, 2.32, 0);
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.055), woodMat);
  brace.position.set(armDir * 0.16, 2.14, 0);
  brace.rotation.z = armDir * 0.78;
  group.add(arm, brace);

  const lanternX = armDir * 0.52;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 6), metalMat);
  cap.position.set(lanternX, 2.16, 0);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.08, 6), metalMat);
  base.position.set(lanternX, 1.7, 0);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.115, 0.38, 6),
    new THREE.MeshStandardMaterial({
      color: 0xfff2cc,
      emissive: glassHex,
      emissiveIntensity: 2.4,
      roughness: 0.18
    })
  );
  glass.position.set(lanternX, 1.92, 0);
  group.add(cap, base, glass);

  const haloSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: colorHex,
      transparent: true,
      opacity: 0.64,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  haloSprite.position.set(lanternX, 1.92, 0);
  haloSprite.scale.set(2.05, 2.05, 1);
  group.add(haloSprite);

  const light = new THREE.PointLight(colorHex, 6.2, 12.5, 1.5);
  light.position.set(lanternX, 1.9, 0);
  group.add(light);
  lanternLights.push({ light, haloSprite, baseIntensity: 6.2, phase: Math.random() * Math.PI * 2 });

  return group;
}

/**
 * Grinch's Snowy Clearing Hideout — wooden getaway sled, crates & mischief camp behind the Grinch!
 */
function buildGrinchHideoutProps(group, snowCapMat, glowTex) {
  const camp = new THREE.Group();
  camp.position.set(-2.55, 0.04, -15.4);
  camp.rotation.y = 0.42;

  const sledWood = new THREE.MeshStandardMaterial({ color: 0x7a2422, roughness: 0.58 });
  const goldRunner = new THREE.MeshStandardMaterial({ color: 0xd9a844, metalness: 0.78, roughness: 0.28 });
  const crateWood = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.82 });

  // Mini crooked Grinch getaway sleigh parked in the snow
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 2.1), sledWood);
  bed.position.y = 0.42;
  bed.castShadow = true;
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.78, 0.16), sledWood);
  backRest.position.set(0, 0.82, -0.96);
  backRest.rotation.x = -0.18;
  backRest.castShadow = true;
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 2.0), sledWood);
  sideL.position.set(-0.68, 0.62, 0);
  const sideR = sideL.clone();
  sideR.position.x = 0.68;

  [-0.56, 0.56].forEach((rx) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 2.45), goldRunner);
    runner.position.set(rx, 0.08, 0.12);
    const strut1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), goldRunner);
    strut1.position.set(rx, 0.25, -0.65);
    const strut2 = strut1.clone();
    strut2.position.z = 0.65;
    camp.add(runner, strut1, strut2);
  });

  // Snow pile tucked on top of the sleigh
  const sledSnow = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), snowCapMat);
  sledSnow.scale.set(1.1, 0.35, 1.3);
  sledSnow.position.set(0, 0.58, 0.2);

  camp.add(bed, backRest, sideL, sideR, sledSnow);

  // Stacked wooden crate & glowing green Grinch lantern on the opposite side of clearing
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.72, 0.88), crateWood);
  crate.position.set(5.1, 0.36, 0.45);
  crate.rotation.y = -0.35;
  crate.castShadow = true;
  crate.receiveShadow = true;
  camp.add(crate);

  const greenOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 14, 14),
    new THREE.MeshStandardMaterial({
      color: 0xa6ff70,
      emissive: 0x52e028,
      emissiveIntensity: 2.2,
      roughness: 0.2
    })
  );
  greenOrb.position.set(5.1, 0.9, 0.45);
  camp.add(greenOrb);

  const greenHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x62f036,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  greenHalo.position.copy(greenOrb.position);
  greenHalo.scale.set(1.4, 1.4, 1);
  camp.add(greenHalo);

  group.add(camp);
}

/**
 * Distant Snow-Capped Alpine Mountain Ring under the Northern Lights
 */
function buildDistantMountainRing(group) {
  const mtnMat = new THREE.MeshStandardMaterial({
    color: 0x182e52,
    roughness: 0.92,
    metalness: 0.05
  });
  const peakSnowMat = new THREE.MeshStandardMaterial({
    color: 0xaec9ec,
    roughness: 0.75
  });

  const peaks = [
    [-26, -38, 12.5, 13.5],
    [-14, -41, 14.5, 16.0],
    [-2, -43, 13.0, 14.8],
    [11, -40, 15.5, 17.5],
    [24, -37, 13.5, 14.5]
  ];

  peaks.forEach(([px, pz, r, h]) => {
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtnMat);
    mtn.position.set(px, h * 0.42 - 1.0, pz);
    mtn.rotation.y = px * 0.2;
    group.add(mtn);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.44, h * 0.44, 7), peakSnowMat);
    cap.position.set(px, h * 0.7 - 1.0, pz);
    cap.rotation.y = px * 0.2;
    group.add(cap);
  });
}

/**
 * Builds the Cinematic, Instanced Moonlit 3D Snowy Forest (Scenes 3–7).
 */
export function createSnowyForest(scene) {
  const group = new THREE.Group();
  group.name = 'SnowyForestEnvironment';
  group.visible = false;
  scene.add(group);

  const glowTex = createSoftGlowTexture([
    [0, 'rgba(255,255,255,1)'],
    [0.35, 'rgba(255,236,195,0.55)'],
    [1, 'rgba(255,200,120,0)']
  ]);
  const snowSpriteTex = createSoftGlowTexture([
    [0, 'rgba(255,255,255,1)'],
    [0.45, 'rgba(220,240,255,0.75)'],
    [1, 'rgba(220,240,255,0)']
  ]);

  /* --- Winter Moonlit Lighting --- */
  group.add(new THREE.HemisphereLight(0x8cb8f0, 0x182a48, 1.08));

  const moonlight = new THREE.DirectionalLight(0xc2dfff, 1.6);
  moonlight.position.set(-9, 17, -24);
  moonlight.castShadow = true;
  const shadowRes = window.innerWidth < 800 ? 1024 : 2048;
  moonlight.shadow.mapSize.set(shadowRes, shadowRes);
  moonlight.shadow.camera.left = -20;
  moonlight.shadow.camera.right = 20;
  moonlight.shadow.camera.top = 20;
  moonlight.shadow.camera.bottom = -20;
  moonlight.shadow.bias = -0.0006;
  group.add(moonlight);

  // Rim light behind the Grinch clearing + warm fill so character fur pops in the dark snow
  const clearingSpot = new THREE.PointLight(0x8be4ff, 5.8, 19, 1.35);
  clearingSpot.position.set(-0.3, 4.4, -14.6);
  group.add(clearingSpot);

  const clearingWarmFill = new THREE.PointLight(0xffcb85, 2.5, 13, 1.55);
  clearingWarmFill.position.set(1.6, 2.3, -10.5);
  group.add(clearingWarmFill);

  /* --- Glowing Full Moon, Alpine Peaks, Stars & Aurora Borealis --- */
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 28, 28),
    new THREE.MeshBasicMaterial({ color: 0xf8fcff })
  );
  moon.position.set(-8.5, 14.2, -37);
  group.add(moon);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture([
        [0, 'rgba(232,246,255,0.8)'],
        [0.4, 'rgba(130,190,255,0.3)'],
        [1, 'rgba(80,130,220,0)']
      ]),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  moonHalo.position.copy(moon.position);
  moonHalo.scale.set(15.5, 15.5, 1);
  group.add(moonHalo);

  buildDistantMountainRing(group);

  const auroraTex = createAuroraTexture();
  const auroraCurves = [];
  [
    { y: 12.6, z: -31, w: 48, h: 7.8, op: 0.62, speed: 0.045 },
    { y: 15.0, z: -34.5, w: 56, h: 6.8, op: 0.38, speed: -0.032 }
  ].forEach((cfg) => {
    const geo = new THREE.PlaneGeometry(cfg.w, cfg.h, 32, 3);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, Math.sin(pos.getX(i) * 0.14) * 3.8);
    }
    geo.computeVertexNormals();
    const texClone = auroraTex.clone();
    texClone.needsUpdate = true;
    const mat = new THREE.MeshBasicMaterial({
      map: texClone,
      transparent: true,
      opacity: cfg.op,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ribbon = new THREE.Mesh(geo, mat);
    ribbon.position.set(0, cfg.y, cfg.z);
    group.add(ribbon);
    auroraCurves.push({ mesh: ribbon, tex: texClone, speed: cfg.speed, baseOp: cfg.op });
  });

  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 78;
    starPos[i * 3 + 1] = 6.5 + Math.random() * 25;
    starPos[i * 3 + 2] = -28 - Math.random() * 14;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  group.add(new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      map: snowSpriteTex,
      color: 0xeef6ff,
      size: 0.36,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    })
  ));

  /* --- Rolling Sparkly Snowy Terrain with Carved Clearing & Path --- */
  const { map: snowMap, bumpMap: snowBump } = createSparklySnowTextures();
  const groundGeo = new THREE.PlaneGeometry(76, 76, 56, 56);
  groundGeo.rotateX(-Math.PI / 2);
  const pos = groundGeo.attributes.position;

  function sampleTerrainY(gx, gz) {
    const pathCenterX = Math.sin(gz * 0.14) * 1.15;
    const distFromPath = Math.abs(gx - pathCenterX);
    // Keep the clearing around z = -13.4 wide and flat
    const clearingDist = Math.hypot(gx + 0.3, gz + 13.2);
    const clearingFlat = THREE.MathUtils.smoothstep(clearingDist, 4.5, 8.2);
    const pathBank = THREE.MathUtils.smoothstep(distFromPath, 2.0, 6.8);
    const bankFactor = pathBank * clearingFlat;
    return (Math.sin(gx * 0.2) * Math.cos(gz * 0.17) * 1.05 + 0.85) * bankFactor;
  }

  for (let i = 0; i < pos.count; i++) {
    const gx = pos.getX(i);
    const gz = pos.getZ(i) - 8;
    pos.setY(i, sampleTerrainY(gx, gz));
  }
  groundGeo.computeVertexNormals();

  const snowGround = new THREE.Mesh(
    groundGeo,
    new THREE.MeshStandardMaterial({
      map: snowMap,
      bumpMap: snowBump,
      bumpScale: 0.09,
      color: 0xd2e6fb,
      roughness: 0.6,
      metalness: 0.08
    })
  );
  snowGround.position.set(0, 0, -8);
  snowGround.receiveShadow = true;
  group.add(snowGround);

  /* --- 115+ Dense Instanced Pine Forest (Only 9 draw calls total!) --- */
  const pineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });
  const snowCapMat = new THREE.MeshStandardMaterial({ map: snowMap, color: 0xe6f3ff, roughness: 0.56 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2517, roughness: 0.92 });

  const treeSpecs = [];
  // Deterministic PRNG so the forest composition is always balanced & framed cleanly
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 118; i++) {
    const z = 8.5 - rand() * 38.0;
    const pathX = Math.sin(z * 0.14) * 1.15;
    const side = i % 2 === 0 ? -1 : 1;
    // Leave wide scenic clearing around the Grinch & trail
    const clearingProximity = Math.exp(-Math.pow((z + 13.4) / 4.8, 2));
    const minDist = 3.8 + clearingProximity * 2.4;
    const x = i >= 100
      ? (rand() - 0.5) * 16 // Backdrop trees behind clearing
      : pathX + side * (minDist + Math.pow(rand(), 1.25) * 18.5);
    const finalZ = i >= 100 ? -19.5 - rand() * 12.0 : z;

    const ty = sampleTerrainY(x, finalZ);
    treeSpecs.push({
      x,
      y: ty - 0.08,
      z: finalZ,
      scale: 0.95 + rand() * 0.85,
      heightScale: 0.9 + rand() * 0.3,
      rotY: rand() * Math.PI * 2,
      tiltX: (rand() - 0.5) * 0.04,
      tiltZ: (rand() - 0.5) * 0.04,
      hueShift: (rand() - 0.5) * 0.04,
      lightShift: (rand() - 0.5) * 0.04
    });
  }
  buildInstancedForestPines(group, treeSpecs, pineMat, snowCapMat, trunkMat);

  /* --- Storybook Rustic Wooden Trail Fence Posts (Instanced) --- */
  const fenceGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.92, 8);
  fenceGeo.translate(0, 0.46, 0);
  const fenceCoords = [];
  for (let z = 6.2; z >= -7.8; z -= 2.8) {
    const cx = Math.sin(z * 0.14) * 1.15;
    fenceCoords.push([cx - 2.35, z], [cx + 2.35, z]);
  }
  const fenceInst = new THREE.InstancedMesh(fenceGeo, trunkMat, fenceCoords.length);
  const fDummy = new THREE.Object3D();
  fenceCoords.forEach(([fx, fz], idx) => {
    fDummy.position.set(fx, 0, fz);
    fDummy.rotation.set(0, idx * 0.7, (idx % 2 ? 1 : -1) * 0.04);
    fDummy.scale.setScalar(1);
    fDummy.updateMatrix();
    fenceInst.setMatrixAt(idx, fDummy.matrix);
  });
  fenceInst.instanceMatrix.needsUpdate = true;
  fenceInst.castShadow = true;
  group.add(fenceInst);

  /* --- Frosted Boulders, Trail Signpost & Grinch Hideout Camp --- */
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x4c5e74, roughness: 0.88 });
  [
    [-3.1, 0.25, 0.8, 0.65],
    [3.3, 0.28, -5.6, 0.78],
    [-3.6, 0.22, -11.2, 0.62],
    [3.6, 0.3, -15.4, 0.85]
  ].forEach(([rx, ry, rz, rs]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), rockMat);
    rock.scale.set(1.25, 0.72, 1.0);
    rock.position.set(rx, ry, rz);
    rock.rotation.set(0.2, rx, 0.1);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(rs * 0.78, 10, 8), snowCapMat);
    cap.scale.set(1.15, 0.32, 0.92);
    cap.position.set(rx, ry + rs * 0.42, rz);
    group.add(cap);
  });

  const signGroup = new THREE.Group();
  signGroup.position.set(2.45, 0, 5.2);
  signGroup.rotation.y = -0.32;
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.65, 10), trunkMat);
  signPost.position.y = 0.825;
  signPost.castShadow = true;
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.38, 0.07),
    new THREE.MeshStandardMaterial({ map: createSignpostTexture(), roughness: 0.72 })
  );
  signBoard.position.set(0, 1.38, 0.05);
  signBoard.rotation.z = -0.05;
  signBoard.castShadow = true;
  signGroup.add(signPost, signBoard);
  group.add(signGroup);

  buildGrinchHideoutProps(group, snowCapMat, glowTex);

  /* --- Warm Storybook Trail Lanterns --- */
  const lanternLights = [];
  [
    [-2.55, 3.2],
    [2.75, -2.8],
    [-2.55, -8.8],
    [2.75, -13.6]
  ].forEach(([lx, lz]) => {
    group.add(buildTrailLantern(lx, lz, lanternLights, glowTex));
  });

  /* --- Winding Trail of Glowing Green Grinch Footprints --- */
  const footprints = [];
  const trailSteps = 18;
  for (let i = 0; i < trailSteps; i++) {
    const u = i / (trailSteps - 1);
    const z = THREE.MathUtils.lerp(7.6, -12.4, u);
    const nextZ = z - 0.5;
    const cx = Math.sin(z * 0.14) * 1.15;
    const nextCx = Math.sin(nextZ * 0.14) * 1.15;
    const side = i % 2 === 0 ? -1 : 1;

    const fp = createGrinchFootprintMesh(side);
    fp.group.position.set(cx + side * 0.24, 0.04, z);
    fp.group.rotation.y = Math.atan2(nextCx - cx, nextZ - z) + Math.PI;
    fp.group.scale.setScalar(0.001);
    fp.group.visible = false;
    group.add(fp.group);
    footprints.push({ ...fp, targetScale: 1.15, revealed: false, revealAge: 0 });
  }

  /* --- Dual-Layer Falling Forest Snow + Magical Floating Ice Fireflies --- */
  const snowCount = window.innerWidth < 800 ? 340 : 520;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 30;
    snowPos[i * 3 + 1] = 0.2 + Math.random() * 14.5;
    snowPos[i * 3 + 2] = 12 - Math.random() * 35;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowParticles = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      map: snowSpriteTex,
      size: 0.2,
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    })
  );
  group.add(snowParticles);

  const fireflyCount = 48;
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflyBase = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i++) {
    const fx = (Math.random() - 0.5) * 14;
    const fy = 0.6 + Math.random() * 3.8;
    const fz = 6 - Math.random() * 24;
    fireflyPos[i * 3] = fireflyBase[i * 3] = fx;
    fireflyPos[i * 3 + 1] = fireflyBase[i * 3 + 1] = fy;
    fireflyPos[i * 3 + 2] = fireflyBase[i * 3 + 2] = fz;
  }
  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflies = new THREE.Points(
    fireflyGeo,
    new THREE.PointsMaterial({
      map: glowTex,
      color: 0xffe48c,
      size: 0.24,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  group.add(fireflies);

  function resetFootprints() {
    footprints.forEach((fp) => {
      fp.revealed = false;
      fp.revealAge = 0;
      fp.group.visible = false;
      fp.group.scale.setScalar(0.001);
    });
  }

  function update(dt, t) {
    if (!group.visible) return;

    auroraCurves.forEach((a, idx) => {
      a.tex.offset.x = (t * a.speed) % 1;
      a.mesh.material.opacity = a.baseOp * (0.8 + Math.sin(t * 0.55 + idx * 1.7) * 0.22);
    });

    const arr = snowParticles.geometry.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] -= dt * (0.95 + (i % 7) * 0.12);
      arr[i] += Math.sin(t * 0.8 + i) * dt * 0.26;
      if (arr[i + 1] < 0.1) {
        arr[i + 1] = 14.5;
        arr[i] = (Math.random() - 0.5) * 30;
      }
    }
    snowParticles.geometry.attributes.position.needsUpdate = true;

    const ff = fireflies.geometry.attributes.position.array;
    for (let i = 0; i < ff.length; i += 3) {
      const idx = i / 3;
      ff[i] = fireflyBase[i] + Math.sin(t * 0.75 + idx * 1.3) * 0.55;
      ff[i + 1] = fireflyBase[i + 1] + Math.cos(t * 1.1 + idx * 0.9) * 0.35;
    }
    fireflies.geometry.attributes.position.needsUpdate = true;

    lanternLights.forEach((l) => {
      const flick = Math.sin(t * 7.2 + l.phase) * 0.5 + Math.cos(t * 13.4 + l.phase) * 0.25;
      l.light.intensity = l.baseIntensity + flick;
      const hs = 2.0 + flick * 0.14;
      l.haloSprite.scale.set(hs, hs, 1);
    });

    footprints.forEach((fp, idx) => {
      if (!fp.revealed) return;
      fp.revealAge += dt;
      const pop = Math.min(fp.revealAge / 0.35, 1);
      const elastic = pop < 1 ? 1 - Math.pow(1 - pop, 3) : 1;
      const pulse = 1 + Math.sin(t * 3.4 - idx * 0.45) * 0.06;
      fp.group.scale.setScalar(fp.targetScale * elastic * pulse);
      fp.printMat.emissiveIntensity = 1.1 + Math.sin(t * 3.4 - idx * 0.45) * 0.45;
    });
  }

  return {
    group,
    footprints,
    resetFootprints,
    update
  };
}
