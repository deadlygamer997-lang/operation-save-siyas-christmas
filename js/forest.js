import * as THREE from 'three';

function createSnowflakeSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.45, 'rgba(220,240,255,0.75)');
  grad.addColorStop(1, 'rgba(220,240,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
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
    color: 0x62d93b,
    emissive: 0x3ec221,
    emissiveIntensity: 1.15,
    roughness: 0.45,
    transparent: true,
    opacity: 0.92
  });

  // Curved narrow sole pad
  const soleShape = new THREE.Shape();
  soleShape.moveTo(0, -0.17);
  soleShape.bezierCurveTo(0.085, -0.17, 0.1, -0.02, 0.115, 0.09);
  soleShape.bezierCurveTo(0.115, 0.18, -0.105, 0.18, -0.105, 0.08);
  soleShape.bezierCurveTo(-0.085, -0.04, -0.075, -0.17, 0, -0.17);

  const soleGeo = new THREE.ShapeGeometry(soleShape, 14);
  soleGeo.rotateX(-Math.PI / 2);
  const sole = new THREE.Mesh(soleGeo, printMat);
  group.add(sole);

  // Three mischievous long Grinch toes
  const toeConfigs = [
    { x: -0.075 * side, z: -0.22, r: 0.036 },
    { x: 0.0, z: -0.255, r: 0.042 },
    { x: 0.078 * side, z: -0.21, r: 0.033 }
  ];
  toeConfigs.forEach((tc) => {
    const toe = new THREE.Mesh(new THREE.CircleGeometry(tc.r, 12), printMat);
    toe.rotation.x = -Math.PI / 2;
    toe.position.set(tc.x, 0.002, tc.z);
    group.add(toe);
  });

  // Soft green ground glow halo beneath each footprint
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(0.26, 16),
    new THREE.MeshBasicMaterial({
      color: 0x5fe339,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.001;
  group.add(halo);

  return { group, printMat, halo };
}

function buildSnowyPine(scale = 1) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.1, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b2619, roughness: 0.9 })
  );
  trunk.position.y = 0.55;
  trunk.castShadow = true;
  tree.add(trunk);

  const pineMat = new THREE.MeshStandardMaterial({ color: 0x163d34, roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xd9ecff, roughness: 0.65 });

  const layers = [
    { r: 1.55, h: 1.8, y: 1.7 },
    { r: 1.28, h: 1.65, y: 2.85 },
    { r: 0.96, h: 1.48, y: 3.9 },
    { r: 0.62, h: 1.25, y: 4.82 }
  ];

  layers.forEach((l) => {
    const foliage = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 12), pineMat);
    foliage.position.y = l.y;
    foliage.castShadow = true;
    foliage.receiveShadow = true;
    tree.add(foliage);

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(l.r * 0.78, l.h * 0.44, 12), snowMat);
    snowCap.position.y = l.y + l.h * 0.3;
    tree.add(snowCap);
  });

  tree.scale.setScalar(scale);
  return tree;
}

function buildTrailLantern(x, z, lanternLights) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1d, roughness: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.4, metalness: 0.6 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 2.35, 10), woodMat);
  post.position.y = 1.175;
  post.castShadow = true;
  group.add(post);

  const armDir = x < 0 ? 1 : -1;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), woodMat);
  arm.position.set(armDir * 0.24, 2.22, 0);
  group.add(arm);

  const lanternX = armDir * 0.46;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 6), metalMat);
  cap.position.set(lanternX, 2.08, 0);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.07, 6), metalMat);
  base.position.set(lanternX, 1.66, 0);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.11, 0.36, 6),
    new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xffa638,
      emissiveIntensity: 2.1,
      roughness: 0.2
    })
  );
  glass.position.set(lanternX, 1.86, 0);
  group.add(cap, base, glass);

  const light = new THREE.PointLight(0xffad4c, 5.0, 10.5, 1.6);
  light.position.set(lanternX, 1.85, 0);
  group.add(light);
  lanternLights.push({ light, baseIntensity: 5.0, phase: Math.random() * Math.PI * 2 });

  return group;
}

/**
 * Builds the Moonlit 3D Snowy Forest (Scene 3 onward).
 * Hidden until Siya follows the green footprints out of the living room.
 */
export function createSnowyForest(scene) {
  const group = new THREE.Group();
  group.name = 'SnowyForestEnvironment';
  group.visible = false;
  scene.add(group);

  /* --- Winter Moonlit Lighting --- */
  group.add(new THREE.HemisphereLight(0x76a2db, 0x1a2a42, 0.92));

  const moonlight = new THREE.DirectionalLight(0xaad0ff, 1.35);
  moonlight.position.set(-8, 16, -24);
  moonlight.castShadow = true;
  moonlight.shadow.mapSize.set(2048, 2048);
  moonlight.shadow.camera.left = -18;
  moonlight.shadow.camera.right = 18;
  moonlight.shadow.camera.top = 18;
  moonlight.shadow.camera.bottom = -18;
  group.add(moonlight);

  const clearingSpot = new THREE.PointLight(0x9fe0ff, 3.8, 16, 1.4);
  clearingSpot.position.set(0, 4.2, -13.5);
  group.add(clearingSpot);

  /* --- Glowing Full Moon & Starry Sky Backdrop --- */
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 28, 28),
    new THREE.MeshBasicMaterial({ color: 0xf4f8ff })
  );
  moon.position.set(-8.5, 13.5, -36);
  group.add(moon);

  const starCount = 180;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 70;
    starPos[i * 3 + 1] = 6 + Math.random() * 24;
    starPos[i * 3 + 2] = -28 - Math.random() * 14;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xe6f2ff,
      size: 0.24,
      transparent: true,
      opacity: 0.85
    })
  );
  group.add(stars);

  /* --- Rolling Snowy Terrain with Gentle Carved Trail --- */
  const groundGeo = new THREE.PlaneGeometry(66, 68, 52, 52);
  groundGeo.rotateX(-Math.PI / 2);
  const pos = groundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const gx = pos.getX(i);
    const gz = pos.getZ(i);
    const pathCenterX = Math.sin(gz * 0.14) * 1.15;
    const distFromPath = Math.abs(gx - pathCenterX);
    const bankFactor = THREE.MathUtils.smoothstep(distFromPath, 1.8, 6.5);
    const hill = (Math.sin(gx * 0.22) * Math.cos(gz * 0.18) * 0.85 + 0.65) * bankFactor;
    pos.setY(i, hill);
  }
  groundGeo.computeVertexNormals();

  const snowGround = new THREE.Mesh(
    groundGeo,
    new THREE.MeshStandardMaterial({ color: 0xc9dff6, roughness: 0.78, metalness: 0.04 })
  );
  snowGround.position.set(0, 0, -8);
  snowGround.receiveShadow = true;
  group.add(snowGround);

  /* --- Forest of Snow-Laden Pine Trees --- */
  const treeCoords = [
    [-4.2, 6.2, 1.15], [4.5, 5.8, 1.2],
    [-5.8, 2.5, 1.35], [5.4, 2.0, 1.1],
    [-4.6, -1.2, 1.25], [4.8, -1.8, 1.3],
    [-6.6, -4.8, 1.4], [6.2, -5.2, 1.35],
    [-4.9, -8.5, 1.15], [4.7, -9.2, 1.25],
    [-6.4, -12.4, 1.45], [5.9, -12.8, 1.4],
    [-4.6, -16.5, 1.3], [4.4, -17.0, 1.35],
    [-1.8, -19.5, 1.45], [1.9, -20.2, 1.5],
    [-8.8, -2.5, 1.55], [8.5, -3.5, 1.5],
    [-9.2, -10.5, 1.65], [9.4, -11.2, 1.6],
    [-7.8, -17.8, 1.6], [7.6, -18.5, 1.65],
    [-3.2, -23.5, 1.7], [0.2, -24.5, 1.75], [3.8, -23.8, 1.7]
  ];
  const trees = [];
  treeCoords.forEach(([tx, tz, sc]) => {
    const p = buildSnowyPine(sc);
    p.position.set(tx, 0.05, tz);
    p.rotation.y = Math.random() * Math.PI * 2;
    group.add(p);
    trees.push({ mesh: p, phase: Math.random() * Math.PI * 2 });
  });

  /* --- Warm Cozy Trail Lanterns --- */
  const lanternLights = [];
  [
    [-2.55, 3.2],
    [2.75, -2.8],
    [-2.45, -8.8],
    [2.65, -13.6]
  ].forEach(([lx, lz]) => {
    group.add(buildTrailLantern(lx, lz, lanternLights));
  });

  /* --- Winding Trail of Glowing Green Grinch Footprints --- */
  const footprints = [];
  const trailSteps = 18;
  for (let i = 0; i < trailSteps; i++) {
    const u = i / (trailSteps - 1);
    const z = THREE.MathUtils.lerp(7.6, -12.6, u);
    const nextZ = z - 0.5;
    const cx = Math.sin(z * 0.14) * 1.15;
    const nextCx = Math.sin(nextZ * 0.14) * 1.15;
    const side = i % 2 === 0 ? -1 : 1;

    const fp = createGrinchFootprintMesh(side);
    fp.group.position.set(cx + side * 0.24, 0.035, z);
    fp.group.rotation.y = Math.atan2(nextCx - cx, nextZ - z) + Math.PI;
    fp.group.scale.setScalar(0.001);
    fp.group.visible = false;
    group.add(fp.group);
    footprints.push({ ...fp, targetScale: 1.12, revealed: false, revealAge: 0 });
  }

  /* --- Dense 3D Falling Forest Snow --- */
  const snowCount = 460;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 28;
    snowPos[i * 3 + 1] = 0.2 + Math.random() * 14;
    snowPos[i * 3 + 2] = 12 - Math.random() * 34;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowParticles = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      map: createSnowflakeSprite(),
      size: 0.18,
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    })
  );
  group.add(snowParticles);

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

    const arr = snowParticles.geometry.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] -= dt * (0.95 + (i % 7) * 0.12);
      arr[i] += Math.sin(t * 0.8 + i) * dt * 0.25;
      if (arr[i + 1] < 0.1) {
        arr[i + 1] = 14.0;
        arr[i] = (Math.random() - 0.5) * 28;
      }
    }
    snowParticles.geometry.attributes.position.needsUpdate = true;

    lanternLights.forEach((l) => {
      l.light.intensity = l.baseIntensity + Math.sin(t * 7.2 + l.phase) * 0.45 + Math.cos(t * 13.4 + l.phase) * 0.22;
    });

    trees.forEach((tr) => {
      tr.mesh.rotation.z = Math.sin(t * 0.85 + tr.phase) * 0.014;
    });

    footprints.forEach((fp, idx) => {
      if (!fp.revealed) return;
      fp.revealAge += dt;
      const pop = Math.min(fp.revealAge / 0.35, 1);
      const elastic = pop < 1 ? 1 - Math.pow(1 - pop, 3) : 1;
      const pulse = 1 + Math.sin(t * 3.4 - idx * 0.45) * 0.06;
      fp.group.scale.setScalar(fp.targetScale * elastic * pulse);
      fp.printMat.emissiveIntensity = 1.0 + Math.sin(t * 3.4 - idx * 0.45) * 0.45;
    });
  }

  return {
    group,
    footprints,
    resetFootprints,
    update
  };
}