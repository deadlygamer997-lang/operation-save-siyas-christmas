import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function createGrinchFurTextures(baseHex = '#6bc42e', darkHex = '#48931a', lightHex = '#9be854') {
  const size = 256;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = diffCanvas.height = size;
  const dctx = diffCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  dctx.fillStyle = baseHex;
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 6 + Math.random() * 11;
    const tilt = (Math.random() - 0.5) * 3;
    const r = Math.random();
    dctx.strokeStyle = r < 0.35 ? darkHex : r < 0.72 ? baseHex : lightHex;
    dctx.globalAlpha = 0.45;
    dctx.lineWidth = 1.15;
    dctx.beginPath();
    dctx.moveTo(x, y);
    dctx.lineTo(x + tilt, y + len);
    dctx.stroke();

    bctx.strokeStyle = r < 0.5 ? '#c8c8c8' : '#404040';
    bctx.globalAlpha = 0.55;
    bctx.lineWidth = 1.2;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + tilt, y + len);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

function createShearlingBumpTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#787878';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 2 + Math.random() * 6;
    ctx.fillStyle = i % 2 ? 'rgba(235,235,235,0.45)' : 'rgba(35,35,35,0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createBurlapTextures() {
  const size = 256;
  const diff = document.createElement('canvas');
  diff.width = diff.height = size;
  const dctx = diff.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = bump.height = size;
  const bctx = bump.getContext('2d');

  dctx.fillStyle = '#b95329';
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 6) {
    dctx.fillStyle = i % 12 === 0 ? 'rgba(65,24,8,0.18)' : 'rgba(245,175,115,0.12)';
    dctx.fillRect(i, 0, 2, size);
    dctx.fillRect(0, i, size, 2);
    bctx.fillStyle = i % 12 === 0 ? 'rgba(215,215,215,0.45)' : 'rgba(45,45,45,0.4)';
    bctx.fillRect(i, 0, 2, size);
    bctx.fillRect(0, i, size, 2);
  }

  const map = new THREE.CanvasTexture(diff);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

function createTaperedCurveGeometry(curve, radiusStart, radiusEnd, tubularSegs = 28, radialSegs = 16) {
  const geo = new THREE.TubeGeometry(curve, tubularSegs, radiusStart, radialSegs, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const offset = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    curve.getPointAt(u, center);
    const scale = THREE.MathUtils.lerp(1.0, radiusEnd / radiusStart, Math.pow(u, 0.85));
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      offset.set(pos.getX(idx), pos.getY(idx), pos.getZ(idx)).sub(center).multiplyScalar(scale);
      pos.setXYZ(idx, center.x + offset.x, center.y + offset.y, center.z + offset.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createFurTrim(radius, tube, bump = 0.019) {
  const geo = new THREE.TorusGeometry(radius, tube, 14, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 20) * Math.cos(y * 20 + z * 16) * bump;
    pos.setXYZ(i, x + n, y + n * 0.85, z + n);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildArticulatedGrinch() {
  const root = new THREE.Group();
  root.name = 'GrinchCharacter';

  const { map: furMap, bumpMap: furBump } = createGrinchFurTextures();
  const shearlingBump = createShearlingBumpTexture();
  const { map: sackMap, bumpMap: sackBump } = createBurlapTextures();

  const furMat = new THREE.MeshStandardMaterial({
    map: furMap,
    bumpMap: furBump,
    bumpScale: 0.032,
    roughness: 0.78,
    metalness: 0.02
  });
  const furDarkMat = new THREE.MeshStandardMaterial({
    map: furMap,
    bumpMap: furBump,
    bumpScale: 0.035,
    color: 0x6ea843,
    roughness: 0.84
  });
  const coatMat = new THREE.MeshPhysicalMaterial({
    color: 0xc91e26,
    roughness: 0.66,
    metalness: 0.02,
    sheen: 0.85,
    sheenRoughness: 0.52,
    sheenColor: new THREE.Color(0xff7d75)
  });
  const whiteFurMat = new THREE.MeshStandardMaterial({
    color: 0xf8f4ec,
    bumpMap: shearlingBump,
    bumpScale: 0.04,
    roughness: 0.92
  });
  const beltMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1716,
    roughness: 0.28,
    metalness: 0.14,
    clearcoat: 0.35
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5c84c,
    roughness: 0.2,
    metalness: 0.88
  });
  const eyeYellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xf9ec5e,
    emissive: 0x70640c,
    emissiveIntensity: 0.42,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x121f09, roughness: 0.08 });
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xfdfaf0, roughness: 0.22 });
  const mouthDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b330c, roughness: 0.65 });
  const sackMat = new THREE.MeshStandardMaterial({
    map: sackMap,
    bumpMap: sackBump,
    bumpScale: 0.045,
    roughness: 0.86
  });

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.96;
  root.add(pelvis);

  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.19, 0.02, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.118, 0.28, 8, 16), furMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.098, 0.26, 8, 16), furMat);
    shin.position.y = -0.2;
    shin.castShadow = true;
    knee.add(shin);

    const cuff = new THREE.Mesh(createFurTrim(0.12, 0.04, 0.012), whiteFurMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.35;
    knee.add(cuff);

    const bootBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.098, 0.19, 8, 14), furDarkMat);
    bootBase.rotation.x = Math.PI / 2;
    bootBase.position.set(0, -0.44, 0.09);
    bootBase.castShadow = true;
    knee.add(bootBase);

    const bootToe = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.2, 12), furDarkMat);
    bootToe.rotation.x = Math.PI / 2 - 0.4;
    bootToe.position.set(0, -0.415, 0.27);
    knee.add(bootToe);

    return { hip, knee };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  pelvis.add(leftLeg.hip, rightLeg.hip);

  const spine = new THREE.Group();
  pelvis.add(spine);

  const coatProfile = [
    new THREE.Vector2(0.42, -0.14),
    new THREE.Vector2(0.37, 0.12),
    new THREE.Vector2(0.34, 0.36),
    new THREE.Vector2(0.28, 0.62),
    new THREE.Vector2(0.19, 0.78),
    new THREE.Vector2(0.11, 0.82)
  ];
  const coatMesh = new THREE.Mesh(new THREE.LatheGeometry(coatProfile, 30), coatMat);
  coatMesh.scale.set(1.0, 1.0, 0.94);
  coatMesh.castShadow = true;
  coatMesh.receiveShadow = true;
  spine.add(coatMesh);

  const hemTrim = new THREE.Mesh(createFurTrim(0.42, 0.066, 0.018), whiteFurMat);
  hemTrim.rotation.x = Math.PI / 2;
  hemTrim.position.y = -0.14;
  hemTrim.castShadow = true;
  spine.add(hemTrim);

  const frontStrip = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.88, 0.08), whiteFurMat);
  frontStrip.position.set(0, 0.31, 0.315);
  spine.add(frontStrip);

  const collarTrim = new THREE.Mesh(createFurTrim(0.22, 0.072, 0.02), whiteFurMat);
  collarTrim.rotation.x = Math.PI / 2;
  collarTrim.position.y = 0.79;
  spine.add(collarTrim);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.054, 12, 32), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.16;
  belt.scale.set(1, 0.96, 1.32);
  spine.add(belt);

  const buckleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.155, 0.055), goldMat);
  buckleFrame.position.set(0, 0.16, 0.365);
  const buckleHole = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.085, 0.065), beltMat);
  buckleHole.position.set(0, 0.16, 0.37);
  spine.add(buckleFrame, buckleHole);

  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.33, 0.66, 0.02);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.25, 8, 14), coatMat);
    upperArm.position.y = -0.18;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.36;
    shoulder.add(elbow);

    const foreArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.22, 8, 14), coatMat);
    foreArm.position.y = -0.15;
    foreArm.castShadow = true;
    elbow.add(foreArm);

    const wristCuff = new THREE.Mesh(createFurTrim(0.092, 0.04, 0.014), whiteFurMat);
    wristCuff.rotation.x = Math.PI / 2;
    wristCuff.position.y = -0.28;
    elbow.add(wristCuff);

    const hand = new THREE.Group();
    hand.position.y = -0.35;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), furMat);
    palm.scale.set(0.95, 1.15, 0.72);
    hand.add(palm);

    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.082, 6, 8), furMat);
      finger.position.set(f * 0.038, -0.08, 0.026);
      finger.rotation.x = -0.38;
      finger.rotation.z = f * 0.19;
      hand.add(finger);
    }
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  spine.add(leftArm.shoulder, rightArm.shoulder);

  /* --- Expressive Sculpted Grinch Head --- */
  const neck = new THREE.Group();
  neck.position.set(0, 0.85, 0.04);
  spine.add(neck);

  const neckCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.15, 14), furMat);
  neckCyl.position.y = 0.04;
  neck.add(neckCyl);

  const head = new THREE.Group();
  head.position.set(0, 0.28, 0.02);
  neck.add(head);

  const headProfile = [
    new THREE.Vector2(0.01, -0.24),
    new THREE.Vector2(0.175, -0.21),
    new THREE.Vector2(0.3, -0.09),
    new THREE.Vector2(0.285, 0.03),
    new THREE.Vector2(0.225, 0.16),
    new THREE.Vector2(0.165, 0.26),
    new THREE.Vector2(0.01, 0.30)
  ];
  const headMesh = new THREE.Mesh(new THREE.LatheGeometry(headProfile, 30), furMat);
  headMesh.scale.set(1.07, 1.05, 1.0);
  headMesh.castShadow = true;
  head.add(headMesh);

  [-1, 1].forEach((side) => {
    const tuft1 = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 10), furMat);
    tuft1.position.set(side * 0.29, -0.055, 0.02);
    tuft1.rotation.z = -side * 1.42;
    const tuft2 = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 10), furMat);
    tuft2.position.set(side * 0.26, -0.14, 0.05);
    tuft2.rotation.z = -side * 1.78;
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.19, 10), furDarkMat);
    ear.position.set(side * 0.25, 0.09, -0.03);
    ear.rotation.z = -side * 1.15;
    head.add(tuft1, tuft2, ear);
  });

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.178, 18, 16), furMat);
  muzzle.scale.set(1.26, 0.72, 0.94);
  muzzle.position.set(0, -0.06, 0.195);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), furDarkMat);
  nose.scale.set(1.25, 0.84, 0.9);
  nose.position.set(0, 0.026, 0.318);
  head.add(nose);

  // Expressive Eyes + Dynamic Brows
  const brows = [];
  const eyelids = [];
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.108, 0.106, 0.208);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), eyeYellowMat);
    eyeball.scale.set(1.06, 0.9, 0.78);
    eyeGroup.add(eyeball);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), pupilMat);
    pupil.position.set(0, -0.005, 0.045);
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    glint.position.set(0.017, 0.015, 0.064);
    eyeGroup.add(glint);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      furDarkMat
    );
    lid.rotation.set(0.28, 0, -side * 0.35);
    eyeGroup.add(lid);
    eyelids.push({ mesh: lid, side, baseX: 0.28, baseZ: -side * 0.35 });

    head.add(eyeGroup);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.14, 6, 10), furDarkMat);
    brow.position.set(side * 0.112, 0.188, 0.222);
    brow.rotation.z = Math.PI / 2 - side * 0.44;
    head.add(brow);
    brows.push({ mesh: brow, side, baseY: 0.188, baseRotZ: Math.PI / 2 - side * 0.44 });
  });

  // 1) Classic mischievous wide Grinch grin
  const grinGroup = new THREE.Group();
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.205, -0.055, 0.222),
    new THREE.Vector3(-0.1, -0.148, 0.298),
    new THREE.Vector3(0.0, -0.168, 0.318),
    new THREE.Vector3(0.1, -0.148, 0.298),
    new THREE.Vector3(0.205, -0.055, 0.222)
  ]);
  grinGroup.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 24, 0.026, 8, false), mouthDarkMat));

  const teethCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.158, -0.09, 0.268),
    new THREE.Vector3(-0.07, -0.148, 0.314),
    new THREE.Vector3(0.0, -0.16, 0.328),
    new THREE.Vector3(0.07, -0.148, 0.314),
    new THREE.Vector3(0.158, -0.09, 0.268)
  ]);
  grinGroup.add(new THREE.Mesh(new THREE.TubeGeometry(teethCurve, 20, 0.018, 8, false), teethMat));
  head.add(grinGroup);

  // 2) Dramatic shocked "O" mouth (shown when Siya solves a puzzle or defeats him!)
  const shockMouth = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.022, 10, 20), mouthDarkMat);
  shockMouth.scale.set(0.88, 1.25, 0.8);
  shockMouth.position.set(0, -0.135, 0.305);
  shockMouth.visible = false;
  const shockInner = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), mouthDarkMat);
  shockInner.position.set(0, 0, -0.008);
  shockMouth.add(shockInner);
  head.add(shockMouth);

  /* --- Drooping Velvet Santa Hat --- */
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.21, -0.01);
  head.add(hatGroup);

  const hatBrim = new THREE.Mesh(createFurTrim(0.22, 0.072, 0.02), whiteFurMat);
  hatBrim.rotation.x = Math.PI / 2 + 0.1;
  hatBrim.castShadow = true;
  hatGroup.add(hatBrim);

  const hatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(-0.04, 0.26, -0.04),
    new THREE.Vector3(-0.18, 0.43, -0.14),
    new THREE.Vector3(-0.34, 0.34, -0.22),
    new THREE.Vector3(-0.43, 0.16, -0.24)
  ]);
  const hatCone = new THREE.Mesh(createTaperedCurveGeometry(hatCurve, 0.215, 0.032, 26, 16), coatMat);
  hatCone.castShadow = true;
  hatGroup.add(hatCone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 16), whiteFurMat);
  pom.position.set(-0.44, 0.13, -0.24);
  pom.castShadow = true;
  hatGroup.add(pom);

  /* --- Woven Burlap Over-the-Shoulder Gift Sack --- */
  const sackPivot = new THREE.Group();
  sackPivot.position.set(0.18, 0.56, -0.24);
  spine.add(sackPivot);

  const sackProfile = [
    new THREE.Vector2(0.01, -0.92),
    new THREE.Vector2(0.37, -0.86),
    new THREE.Vector2(0.57, -0.58),
    new THREE.Vector2(0.55, -0.2),
    new THREE.Vector2(0.36, 0.08),
    new THREE.Vector2(0.2, 0.22),
    new THREE.Vector2(0.29, 0.34),
    new THREE.Vector2(0.24, 0.36)
  ];
  const sackBody = new THREE.Mesh(new THREE.LatheGeometry(sackProfile, 26), sackMat);
  sackBody.scale.set(0.96, 1.0, 1.06);
  sackBody.position.set(0.08, -0.18, -0.32);
  sackBody.rotation.set(-0.32, 0.15, -0.28);
  sackBody.castShadow = true;
  sackBody.receiveShadow = true;
  sackPivot.add(sackBody);

  const rope = new THREE.Mesh(
    new THREE.TorusGeometry(0.215, 0.028, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0xdfb155, roughness: 0.72 })
  );
  rope.rotation.x = Math.PI / 2;
  rope.position.set(0, 0.22, 0);
  sackBody.add(rope);

  const sackMouthAnchor = new THREE.Object3D();
  sackMouthAnchor.position.set(0, 0.34, 0);
  sackBody.add(sackMouthAnchor);

  const peekGifts = [
    { color: 0x1d6b57, pos: [-0.09, 0.32, -0.05], rot: [0.2, 0.4, 0.3] },
    { color: 0xb9273a, pos: [0.09, 0.34, 0.03], rot: [-0.2, -0.3, -0.25] },
    { color: 0xe86e22, pos: [0.0, 0.38, -0.01], rot: [0.15, 0.5, -0.12] }
  ].map((cfg) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.18),
      new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.38 })
    );
    m.position.set(...cfg.pos);
    m.rotation.set(...cfg.rot);
    m.visible = false;
    sackBody.add(m);
    return m;
  });

  let currentState = 'idle';
  let currentExpr = 'mischief';
  let animTime = 0;
  let globalTime = 0;
  let sackFullness = 0;
  let sackPulse = 0;
  let headLookAngle = 0;

  function setState(nextState) {
    if (currentState !== nextState) {
      currentState = nextState;
      animTime = 0;
    }
  }

  function setExpression(expr) {
    currentExpr = expr;
    const isShocked = expr === 'shock' || expr === 'defeat';
    grinGroup.visible = !isShocked;
    shockMouth.visible = isShocked;
  }

  function addGiftToSack(count) {
    sackFullness = Math.min(count, 3);
    sackPulse = 1.0;
    peekGifts.forEach((g, idx) => { g.visible = idx < sackFullness; });
  }

  function popTopGiftFromSack() {
    if (peekGifts[2]) peekGifts[2].visible = false;
    sackFullness = 2;
    sackPulse = 0.7;
  }

  function resetSack() {
    sackFullness = 0;
    sackPulse = 0;
    peekGifts.forEach((g) => { g.visible = false; });
    sackBody.scale.set(0.84, 0.9, 0.9);
  }

  function setHeadLook(rad) {
    headLookAngle = rad;
  }

  function getSackMouthWorldPos(target = new THREE.Vector3()) {
    root.updateMatrixWorld(true);
    return sackMouthAnchor.getWorldPosition(target);
  }

  function update(dt) {
    animTime += dt;
    globalTime += dt;
    sackPulse = Math.max(0, sackPulse - dt * 2.6);

    const fullnessScale = 0.84 + sackFullness * 0.1 + Math.sin(sackPulse * Math.PI) * 0.16;
    sackBody.scale.set(fullnessScale * 0.96, fullnessScale, fullnessScale * 1.06);

    const t = animTime;

    // Periodic natural blink + wide-eyed shock / smug squint
    const blinkCycle = globalTime % 3.8;
    const blinkAmt = blinkCycle < 0.14 ? Math.sin((blinkCycle / 0.14) * Math.PI) : 0;
    const lidExprOffset = (currentExpr === 'shock' || currentExpr === 'defeat') ? -0.34 : currentExpr === 'smug' ? 0.16 : 0;

    eyelids.forEach((el) => {
      el.mesh.rotation.x = el.baseX + lidExprOffset + blinkAmt * 1.05;
    });

    if (currentState === 'sneak') {
      const w = t * 6.4;
      const step = Math.sin(w);
      const liftL = Math.max(0, Math.sin(w));
      const liftR = Math.max(0, -Math.sin(w));

      pelvis.position.y = 0.84 + Math.abs(step) * 0.06;
      spine.rotation.x = 0.34 + Math.sin(w * 2) * 0.04;
      spine.rotation.z = step * 0.06;

      leftLeg.hip.rotation.x = -0.35 - liftL * 0.75 + step * 0.32;
      leftLeg.knee.rotation.x = 0.65 + liftL * 0.85;
      rightLeg.hip.rotation.x = -0.35 - liftR * 0.75 - step * 0.32;
      rightLeg.knee.rotation.x = 0.65 + liftR * 0.85;

      leftArm.shoulder.rotation.set(-0.55 - step * 0.35, 0, -0.25);
      leftArm.elbow.rotation.x = -0.85;
      rightArm.shoulder.rotation.set(-1.35 + step * 0.08, -0.2, 0.25);
      rightArm.elbow.rotation.x = -1.2;

      head.rotation.x = -0.24;
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, Math.sin(t * 2.4) * 0.28 + headLookAngle, 0.12);
      hatGroup.rotation.z = Math.sin(w) * 0.09;
      sackPivot.rotation.x = Math.sin(w * 2) * 0.06;
    } else if (currentState === 'grab') {
      const p = Math.min(t / 0.9, 1);
      const scoop = Math.sin(p * Math.PI);

      pelvis.position.y = 0.88 - scoop * 0.18;
      spine.rotation.x = 0.28 + scoop * 0.52;
      spine.rotation.z = 0.08 * scoop;

      leftLeg.hip.rotation.x = -0.45 - scoop * 0.45;
      leftLeg.knee.rotation.x = 0.75 + scoop * 0.65;
      rightLeg.hip.rotation.x = -0.35 - scoop * 0.35;
      rightLeg.knee.rotation.x = 0.65 + scoop * 0.55;

      leftArm.shoulder.rotation.set(-1.1 - scoop * 0.85, 0.25 * scoop, -0.15);
      leftArm.elbow.rotation.x = -0.35 - (1 - scoop) * 0.75;
      rightArm.shoulder.rotation.set(-1.3, -0.2, 0.22);
      rightArm.elbow.rotation.x = -1.15;

      head.rotation.x = -0.22 - scoop * 0.15;
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, headLookAngle, 0.15);
      hatGroup.rotation.z = scoop * 0.12;
      sackPivot.rotation.x = -scoop * 0.12;
    } else if (currentState === 'gloat') {
      const bounce = Math.sin(t * 14) * 0.035;
      pelvis.position.y = 0.94 + Math.abs(bounce);
      spine.rotation.x = 0.12 + bounce;
      spine.rotation.z = Math.sin(t * 6) * 0.05;

      leftLeg.hip.rotation.x = -0.18;
      leftLeg.knee.rotation.x = 0.3;
      rightLeg.hip.rotation.x = -0.18;
      rightLeg.knee.rotation.x = 0.3;

      // Cheeky teasing wave / finger wag with left arm
      leftArm.shoulder.rotation.set(-0.92 + Math.sin(t * 12) * 0.22, 0.35, -0.38);
      leftArm.elbow.rotation.x = -1.15 + Math.cos(t * 12) * 0.18;
      rightArm.shoulder.rotation.set(-1.45, -0.18, 0.24);
      rightArm.elbow.rotation.x = -1.25;

      head.rotation.x = -0.08 + bounce * 1.6;
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, headLookAngle, 0.15);
      hatGroup.rotation.z = Math.sin(t * 12) * 0.1;
      sackPivot.rotation.x = bounce * 1.4;
    } else if (currentState === 'hint') {
      // Reluctant chin-tap / shrug gesture when giving Siya a clue
      pelvis.position.y = 0.93 + Math.sin(t * 3) * 0.015;
      spine.rotation.x = 0.14;
      spine.rotation.z = -0.06;

      leftLeg.hip.rotation.x = -0.16;
      leftLeg.knee.rotation.x = 0.28;
      rightLeg.hip.rotation.x = -0.16;
      rightLeg.knee.rotation.x = 0.28;

      leftArm.shoulder.rotation.set(-1.25, 0.45, -0.15);
      leftArm.elbow.rotation.x = -1.55 + Math.sin(t * 5) * 0.1;
      rightArm.shoulder.rotation.set(-1.35, -0.2, 0.22);
      rightArm.elbow.rotation.x = -1.2;

      head.rotation.x = -0.06;
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, 0.28, 0.12);
      hatGroup.rotation.z = 0.08;
    } else if (currentState === 'defeat') {
      const flail = Math.sin(t * 18);
      pelvis.position.y = 0.86 + Math.abs(Math.sin(t * 11)) * 0.12;
      spine.rotation.x = -0.22 + Math.sin(t * 9) * 0.08;
      spine.rotation.z = flail * 0.16;

      leftLeg.hip.rotation.x = -0.32 + flail * 0.25;
      leftLeg.knee.rotation.x = 0.55;
      rightLeg.hip.rotation.x = -0.32 - flail * 0.25;
      rightLeg.knee.rotation.x = 0.55;

      leftArm.shoulder.rotation.set(-2.55 + flail * 0.45, 0.2, -0.55);
      leftArm.elbow.rotation.x = -0.35;
      rightArm.shoulder.rotation.set(-2.55 - flail * 0.45, -0.2, 0.55);
      rightArm.elbow.rotation.x = -0.35;

      head.rotation.x = -0.18;
      head.rotation.y = Math.sin(t * 16) * 0.52;
      hatGroup.rotation.z = flail * 0.28;
      sackPivot.rotation.x = 0.35 + flail * 0.18;
    } else if (currentState === 'run') {
      const w = t * 13.5;
      const stride = Math.sin(w);

      pelvis.position.y = 0.86 + Math.abs(Math.cos(w)) * 0.14;
      spine.rotation.x = 0.44 + Math.sin(w * 2) * 0.06;
      spine.rotation.z = stride * 0.09;

      leftLeg.hip.rotation.x = -0.2 + stride * 0.95;
      leftLeg.knee.rotation.x = 0.45 + Math.max(0, -stride) * 1.15;
      rightLeg.hip.rotation.x = -0.2 - stride * 0.95;
      rightLeg.knee.rotation.x = 0.45 + Math.max(0, stride) * 1.15;

      leftArm.shoulder.rotation.set(-0.35 - stride * 0.9, 0, -0.28);
      leftArm.elbow.rotation.x = -1.05;
      rightArm.shoulder.rotation.set(-1.45 + stride * 0.14, -0.18, 0.22);
      rightArm.elbow.rotation.x = -1.28;

      head.rotation.x = -0.32;
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, headLookAngle, 0.15);
      hatGroup.rotation.z = -0.16 + Math.sin(w) * 0.16;
      sackPivot.rotation.x = Math.sin(w * 2) * 0.14;
    } else {
      // Expressive breathing idle with subtle watchful glance
      pelvis.position.y = 0.94 + Math.sin(t * 2.2) * 0.02;
      spine.rotation.x = 0.16 + Math.sin(t * 1.8) * 0.015;
      spine.rotation.z = Math.sin(t * 1.1) * 0.02;
      leftLeg.hip.rotation.x = -0.16;
      leftLeg.knee.rotation.x = 0.28;
      rightLeg.hip.rotation.x = -0.16;
      rightLeg.knee.rotation.x = 0.28;
      leftArm.shoulder.rotation.set(-0.42 + Math.sin(t * 2.0) * 0.06, 0.12, -0.18);
      leftArm.elbow.rotation.x = -0.78;
      rightArm.shoulder.rotation.set(-1.35, -0.2, 0.22);
      rightArm.elbow.rotation.x = -1.2;
      head.rotation.x = -0.1;
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, Math.sin(t * 0.9) * 0.16 + headLookAngle, 0.08);
      hatGroup.rotation.z = Math.sin(t * 1.6) * 0.03;
    }

    // Dynamic expressive eyebrows
    brows.forEach((b) => {
      let yOff = 0;
      let rotOff = 0;
      if (currentExpr === 'shock' || currentExpr === 'defeat') {
        yOff = 0.044;
        rotOff = b.side * 0.42; // Raised worried/shocked arch!
      } else if (currentExpr === 'reluctant') {
        yOff = b.side === 1 ? 0.028 : -0.008; // Asymmetric raised eyebrow!
      } else if (currentState === 'gloat') {
        yOff = 0.014 * Math.sin(t * 10);
      }
      b.mesh.position.y = b.baseY + yOff;
      b.mesh.rotation.z = b.baseRotZ + rotOff;
    });
  }

  return {
    group: root,
    setState,
    setExpression,
    addGiftToSack,
    popTopGiftFromSack,
    resetSack,
    setHeadLook,
    getSackMouthWorldPos,
    update
  };
}

export async function createGrinchCharacter(scene) {
  // Flip to true if you drop a custom rigged model at assets/models/grinch.glb
  const USE_CUSTOM_GLB = false;

  const procedural = buildArticulatedGrinch();
  procedural.group.visible = false;
  scene.add(procedural.group);

  if (!USE_CUSTOM_GLB) return procedural;

  try {
    const res = await fetch('assets/models/grinch.glb', { method: 'HEAD' });
    if (res.ok) {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync('assets/models/grinch.glb');
      const model = gltf.scene;

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = 2.45 / Math.max(size.y, 0.01);
      model.scale.setScalar(scale);
      box.setFromObject(model);
      model.position.y = -box.min.y;

      model.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });

      const wrapper = new THREE.Group();
      wrapper.visible = false;
      wrapper.add(model);
      scene.remove(procedural.group);
      scene.add(wrapper);

      const mixer = new THREE.AnimationMixer(model);
      const findClip = (keys) =>
        gltf.animations.find((c) => keys.some((k) => c.name.toLowerCase().includes(k))) ||
        gltf.animations[0];

      const actions = {
        idle: findClip(['idle']),
        sneak: findClip(['sneak', 'walk']),
        grab: findClip(['grab', 'pick']),
        gloat: findClip(['taunt', 'laugh', 'idle']),
        hint: findClip(['idle']),
        defeat: findClip(['defeat', 'lose', 'shock', 'idle']),
        run: findClip(['run', 'sprint'])
      };

      let activeAction = null;
      return {
        group: wrapper,
        setState(name) {
          const clip = actions[name] || actions.idle;
          if (!clip) return;
          const next = mixer.clipAction(clip);
          if (activeAction === next) return;
          next.reset().fadeIn(0.22).play();
          if (activeAction) activeAction.fadeOut(0.22);
          activeAction = next;
        },
        setExpression() {},
        addGiftToSack() {},
        popTopGiftFromSack() {},
        resetSack() {},
        setHeadLook() {},
        getSackMouthWorldPos(target = new THREE.Vector3()) {
          return target.set(wrapper.position.x, wrapper.position.y + 1.65, wrapper.position.z);
        },
        update(dt) {
          mixer.update(dt);
        }
      };
    }
  } catch {
    // Fallback cleanly to articulated 3D Grinch rig.
  }

  return procedural;
}
