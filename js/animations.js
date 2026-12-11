import * as THREE from 'three';
import { createGiftBox } from './scenes.js';

function lerpAngle(current, target, alpha) {
  const diff = ((target - current + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return current + diff * alpha;
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function createCheerStarMesh() {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.36 : 0.16;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2
  });
  geo.center();

  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: 0xffe67a,
      emissive: 0xffc632,
      emissiveIntensity: 2.5,
      roughness: 0.15,
      metalness: 0.6
    })
  );
  const glow = new THREE.PointLight(0xffd25a, 7.0, 10.5, 1.45);
  group.add(mesh, glow);
  group.visible = false;
  return group;
}

/**
 * Scene 7: Magical 3D Golden Burst + Expanding Shockwave Ring when Siya's Christmas Cheer hits!
 */
function createShowdownBurstFX(scene, glowTex) {
  // 1) Grinch's glowing emerald mischief shield (cracks & shrinks on each hit)
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0x5ee846,
    transparent: true,
    opacity: 0.24,
    wireframe: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(1.58, 1), shieldMat);
  shield.visible = false;
  scene.add(shield);

  // 2) Expanding golden snow shockwave ring
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffe07d,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.72, 42), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  scene.add(ring);

  // 3) 72-particle 3D golden star explosion pool
  const count = 72;
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: glowTex,
    color: 0xffe484,
    size: 0.34,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const points = new THREE.Points(geo, mat);
  points.visible = false;
  scene.add(points);

  let activeTime = -1;
  let duration = 1.0;

  function trigger(origin, isFinal = false) {
    activeTime = 0;
    duration = isFinal ? 1.45 : 0.95;
    ring.position.set(origin.x, 0.08, origin.z);
    ring.scale.setScalar(0.5);
    ring.visible = true;
    ringMat.opacity = 0.85;

    const speedMul = isFinal ? 6.2 : 4.2;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = origin.x;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = (0.45 + Math.random() * 0.85) * speedMul;
      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * spd;
      vel[i * 3 + 1] = Math.abs(Math.cos(phi)) * spd + 1.4;
      vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
    }
    geo.attributes.position.needsUpdate = true;
    points.visible = true;
    mat.opacity = 1.0;
  }

  function update(dt) {
    if (activeTime < 0) return;
    activeTime += dt;
    const p = Math.min(activeTime / duration, 1);

    // Expand & fade ground shockwave
    const rScale = 0.5 + p * 6.8;
    ring.scale.setScalar(rScale);
    ringMat.opacity = (1 - p) * 0.78;

    // Gravity arc on burst sparkles
    for (let i = 0; i < count; i++) {
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      vel[i * 3 + 1] -= 6.5 * dt;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, 1 - p * 1.05);

    if (p >= 1) {
      activeTime = -1;
      ring.visible = false;
      points.visible = false;
    }
  }

  function hideAll() {
    activeTime = -1;
    shield.visible = false;
    ring.visible = false;
    points.visible = false;
  }

  return { shield, shieldMat, trigger, update, hideAll };
}

export function createRoomAnimator(ctx) {
  const clock = new THREE.Clock();
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pre-allocated scratch vectors (zero per-frame GC churn!)
  const tmpVecA = new THREE.Vector3();
  const tmpVecB = new THREE.Vector3();
  const tmpScale = new THREE.Vector3();
  const camTargetChallengeDesktop = new THREE.Vector3(1.15, 2.05, -6.4);
  const camTargetChallengeMobile = new THREE.Vector3(0.0, 2.35, -5.8);
  const lookTargetChallengeDesktop = new THREE.Vector3(1.85, 1.55, -13.4);
  const lookTargetChallengeMobile = new THREE.Vector3(-0.3, 0.95, -13.4);
  const camTargetShowdown = new THREE.Vector3(0.05, 2.05, -6.05);
  const lookTargetShowdown = new THREE.Vector3(-0.22, 1.48, -13.2);
  const camTargetClearing = new THREE.Vector3(0.18, 2.25, -4.6);
  const lookTargetClearing = new THREE.Vector3(-0.3, 1.85, -13.4);

  let grinch = null;
  let forest = null;
  let activeEnv = 'room';

  const cheerStar = createCheerStarMesh();
  ctx.scene.add(cheerStar);
  const showdownFX = createShowdownBurstFX(ctx.scene, ctx.glowTex);

  const forestReturnedGifts = [
    createGiftBox({
      width: 0.74, height: 0.64, depth: 0.74,
      boxColor: 0xb9273a, ribbonColor: 0xf0c965,
      name: 'Forest_Gift_Crimson', pattern: 'dots'
    }),
    createGiftBox({
      width: 0.68, height: 0.78, depth: 0.68,
      boxColor: 0x1d6b57, ribbonColor: 0xe34545,
      name: 'Forest_Gift_Emerald', pattern: 'plaid'
    })
  ];
  forestReturnedGifts.forEach((g) => {
    g.visible = false;
    ctx.scene.add(g);
  });

  const state = {
    doorAngle: 0,
    targetDoorAngle: 0,
    doorSpeed: 3.0,
    camOffsetX: 0,
    camOffsetY: 0,
    camOffsetZ: 0,
    targetCamX: 0,
    targetCamY: 0,
    targetCamZ: 0,
    lookX: ctx.cameraBase.lookX,
    lookY: ctx.cameraBase.lookY,
    targetLookX: ctx.cameraBase.lookX,
    targetLookY: ctx.cameraBase.lookY,
    shakeTime: 0
  };

  let heist = null;
  let giftPickup = null;
  let indoorTrailTimer = null;
  let forestWalk = null;
  let forestView = 'clearing';
  const forestCamPos = new THREE.Vector3(0.18, 2.25, -4.6);
  const forestLookPos = new THREE.Vector3(-0.3, 1.85, -13.4);

  const grinchHomeForest = new THREE.Vector3(-0.35, 0.02, -13.4);
  let grinchReaction = null;
  let cheerShot = null;
  let defeatSequence = null;
  let shieldStrength = 0;

  let pickupReady = false;
  let pickupHover = false;
  let onPickupCallback = null;

  let unwrapReady = false;
  let unwrapHover = false;
  let onUnwrapCallback = null;
  let unwrapAnim = null;

  // Pause clock delta cleanly when tab is backgrounded (saves battery & prevents jumps)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) clock.getDelta();
  });

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;

    if (activeEnv === 'room' && (pickupReady || unwrapReady)) {
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, ctx.camera);
      if (pickupReady) {
        pickupHover = raycaster.intersectObject(ctx.gifts[0], true).length > 0;
        ctx.renderer.domElement.style.cursor = pickupHover ? 'pointer' : 'default';
      } else if (unwrapReady) {
        unwrapHover = raycaster.intersectObjects(ctx.gifts, true).length > 0;
        ctx.renderer.domElement.style.cursor = unwrapHover ? 'pointer' : 'default';
      }
    }
  }, { passive: true });

  ctx.renderer.domElement.addEventListener('pointerdown', (e) => {
    if (activeEnv !== 'room') return;
    if (pickupReady) {
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, ctx.camera);
      if (raycaster.intersectObject(ctx.gifts[0], true).length > 0) {
        triggerGiftPickup();
      }
    } else if (unwrapReady) {
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, ctx.camera);
      if (raycaster.intersectObjects(ctx.gifts, true).length > 0) {
        triggerUnwrapAll();
      }
    }
  });

  function attachGrinch(grinchController) { grinch = grinchController; }
  function attachForest(forestController) { forest = forestController; }

  function setDoorOpen(radians, speed = 3.0) {
    state.targetDoorAngle = radians;
    state.doorSpeed = speed;
  }

  function setCameraFocus({ x = 0, y = 0, z = 0, lookX = ctx.cameraBase.lookX, lookY = ctx.cameraBase.lookY }) {
    state.targetCamX = x;
    state.targetCamY = y;
    state.targetCamZ = z;
    state.targetLookX = lookX;
    state.targetLookY = lookY;
  }

  function setForestView(mode) { forestView = mode; }

  function triggerGrinchReaction(type) {
    if (!grinch) return;
    grinchReaction = { type, t: 0, duration: type === 'shock' ? 1.75 : 1.55 };
    if (type === 'taunt') {
      grinch.setState('gloat');
      grinch.setExpression('smug');
      grinch.setHeadLook(0);
    } else if (type === 'hint') {
      grinch.setState('hint');
      grinch.setExpression('reluctant');
      grinch.setHeadLook(0.28);
    } else if (type === 'shock') {
      grinch.setState('gloat');
      grinch.setExpression('shock');
      grinch.setHeadLook(0);
    }
  }

  function resetGiftBoxVisuals(gift) {
    const ud = gift.userData;
    if (!ud || !ud.lidGroup) return;
    ud.lidGroup.position.set(0, ud.lidHomeY, 0);
    ud.lidGroup.rotation.set(0, 0, 0);
    ud.innerGlow.visible = false;
    ud.glowBeam.visible = false;
    ud.glowBeamMat.opacity = 0;
    if (ud.mysteryStar) {
      ud.mysteryStar.visible = false;
      ud.mysteryStar.position.y = ud.lidHomeY * 0.55;
      ud.mysteryStar.scale.setScalar(0.1);
    }
  }

  function resetIndoorFootprints() {
    indoorTrailTimer = null;
    ctx.indoorFootprints.forEach((fp) => {
      fp.revealed = false;
      fp.revealAge = 0;
      fp.group.visible = false;
      fp.group.scale.setScalar(0.001);
    });
  }

  function switchEnvironment(env) {
    activeEnv = env;
    if (env === 'room') {
      ctx.roomGroup.visible = true;
      if (forest) forest.group.visible = false;
      cheerStar.visible = false;
      showdownFX.hideAll();
      forestReturnedGifts.forEach((g) => { g.visible = false; });
      ctx.scene.background.set(0x0f2024);
      ctx.scene.fog = new THREE.FogExp2(0x102326, 0.015);
      ctx.scene.environmentIntensity = 0.65;
    } else {
      ctx.roomGroup.visible = false;
      if (forest) forest.group.visible = true;
      ctx.scene.background.set(0x08152b);
      ctx.scene.fog = new THREE.FogExp2(0x0b1b35, 0.024);
      ctx.scene.environmentIntensity = 0.35;
    }
  }

  function resetScene() {
    heist = null;
    giftPickup = null;
    forestWalk = null;
    grinchReaction = null;
    cheerShot = null;
    defeatSequence = null;
    unwrapAnim = null;
    shieldStrength = 0;
    forestView = 'clearing';

    pickupReady = false;
    pickupHover = false;
    onPickupCallback = null;
    unwrapReady = false;
    unwrapHover = false;
    onUnwrapCallback = null;
    ctx.renderer.domElement.style.cursor = 'default';

    switchEnvironment('room');
    resetIndoorFootprints();
    if (forest) forest.resetFootprints();

    setDoorOpen(0, 5.0);
    setCameraFocus({ x: 0, y: 0, z: 0, lookX: ctx.cameraBase.lookX, lookY: ctx.cameraBase.lookY });
    ctx.droppedSparkle.group.visible = false;
    ctx.finaleSparkles.points.visible = false;

    ctx.gifts.forEach((g, idx) => {
      g.visible = true;
      g.position.copy(ctx.giftHomes[idx].pos);
      g.rotation.set(0, ctx.giftHomes[idx].rotY, 0);
      g.scale.setScalar(1);
      resetGiftBoxVisuals(g);
    });

    if (grinch) {
      grinch.group.visible = false;
      grinch.group.position.set(4.85, 0, -5.2);
      grinch.group.rotation.set(0, 0, 0);
      grinch.resetSack();
      grinch.setState('idle');
      grinch.setExpression('mischief');
    }
  }

  /* ---------- Scene 2: The Grinch Heist ---------- */
  function playHeistSequence(callbacks = {}) {
    if (!grinch) return;
    resetScene();

    const sneakCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.85, 0, -5.2),
      new THREE.Vector3(4.75, 0, -3.15),
      new THREE.Vector3(2.45, 0, -1.25),
      new THREE.Vector3(0.25, 0, 0.75),
      new THREE.Vector3(-2.35, 0, 1.72)
    ]);

    const escapeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, 0, 1.25),
      new THREE.Vector3(0.95, 0, 0.35),
      new THREE.Vector3(3.15, 0, -1.45),
      new THREE.Vector3(4.75, 0, -3.25),
      new THREE.Vector3(4.85, 0, -5.45)
    ]);

    const stealTargets = [
      { giftIndex: 2, standPos: new THREE.Vector3(-2.35, 0, 1.72), started: false, packed: false },
      { giftIndex: 1, standPos: new THREE.Vector3(-1.32, 0, 1.62), started: false, packed: false },
      { giftIndex: 0, standPos: new THREE.Vector3(-0.35, 0, 1.25), started: false, packed: false }
    ];

    grinch.group.position.set(4.85, 0, -5.2);
    grinch.group.rotation.y = 0;
    grinch.group.visible = true;
    grinch.setState('idle');
    grinch.setExpression('mischief');

    heist = {
      t: 0,
      sneakCurve,
      escapeCurve,
      stealTargets,
      callbacks,
      cues: new Set(),
      dropStartPos: new THREE.Vector3(),
      dropLandPos: new THREE.Vector3(-0.42, 0.04, 0.92),
      dropActive: false,
      dropTime: 0,
      dropDone: false
    };
  }

  /* ---------- Scene 3: Gift Pickup & Forest Walk ---------- */
  function enableGiftPickup(callback) {
    pickupReady = true;
    pickupHover = false;
    onPickupCallback = callback;
    setCameraFocus({ x: -0.22, y: -0.22, z: -1.4, lookX: -0.42, lookY: 1.15 });
  }

  function triggerGiftPickup() {
    if (!pickupReady) return;
    pickupReady = false;
    pickupHover = false;
    ctx.renderer.domElement.style.cursor = 'default';

    const orangeGift = ctx.gifts[0];
    giftPickup = {
      t: 0,
      startPos: orangeGift.position.clone(),
      callback: onPickupCallback
    };
  }

  function revealIndoorFootprints() {
    setDoorOpen(0.95, 2.2);
    setCameraFocus({ x: 0.75, y: 0.05, z: -0.75, lookX: 2.35, lookY: 1.35 });
    indoorTrailTimer = { t: 0, revealedCount: 0 };
  }

  function beginDoorwayGlide() {
    setDoorOpen(1.38, 3.0);
    setCameraFocus({ x: 3.15, y: -0.15, z: -4.1, lookX: 4.95, lookY: 2.15 });
  }

  function enterSnowyForest(callbacks = {}) {
    heist = null;
    giftPickup = null;
    indoorTrailTimer = null;
    grinchReaction = null;
    cheerShot = null;
    defeatSequence = null;
    shieldStrength = 0;
    showdownFX.hideAll();
    forestView = 'clearing';
    switchEnvironment('forest');

    if (forest) forest.resetFootprints();

    if (grinch) {
      grinch.group.visible = true;
      grinch.group.position.copy(grinchHomeForest);
      grinch.group.rotation.set(0, 0.14, 0);
      grinch.addGiftToSack(2);
      grinch.setState('idle');
      grinch.setExpression('mischief');
      grinch.setHeadLook(0);
    }

    forestCamPos.set(0.35, 2.65, 11.4);
    forestLookPos.set(0.0, 1.35, 1.5);
    ctx.camera.position.copy(forestCamPos);
    ctx.camera.lookAt(forestLookPos);

    forestWalk = {
      t: 0,
      duration: 6.2,
      callbacks,
      cues: new Set(),
      startCam: new THREE.Vector3(0.35, 2.65, 11.4),
      endCam: new THREE.Vector3(0.18, 2.25, -4.6),
      startLook: new THREE.Vector3(0.0, 1.35, 1.5),
      endLook: new THREE.Vector3(-0.3, 1.85, -13.4)
    };
  }

  /* ---------- Scene 7: Final Showdown with 3D Mischief Shield & Shockwave FX ---------- */
  function startFinalShowdown() {
    forestView = 'showdown';
    defeatSequence = null;
    cheerShot = null;
    shieldStrength = 3;
    forestReturnedGifts.forEach((g) => { g.visible = false; });

    showdownFX.shield.position.set(grinchHomeForest.x, 1.35, grinchHomeForest.z);
    showdownFX.shield.scale.setScalar(1.0);
    showdownFX.shieldMat.opacity = 0.28;
    showdownFX.shieldMat.color.setHex(0x63f046);
    showdownFX.shield.visible = true;

    if (grinch) {
      grinch.group.visible = true;
      grinch.group.position.copy(grinchHomeForest);
      grinch.group.rotation.set(0, 0.08, 0);
      grinch.addGiftToSack(2);
      grinch.setState('gloat');
      grinch.setExpression('smug');
      grinch.setHeadLook(0);
    }
  }

  function triggerShowdownStrike(stepNum, callbacks = {}) {
    if (!grinch) return;

    const startPos = ctx.camera.position.clone().add(new THREE.Vector3(0, -0.35, -1.4));
    const targetPos = grinch.group.position.clone().add(new THREE.Vector3(0, 1.5, 0.25));

    cheerStar.position.copy(startPos);
    cheerStar.scale.setScalar(stepNum === 3 ? 1.55 : 1.05);
    cheerStar.visible = true;

    cheerShot = {
      t: 0,
      duration: 0.56,
      startPos,
      targetPos,
      stepNum,
      callbacks
    };
  }

  function beginGrinchDefeatSequence(callbacks = {}) {
    if (!grinch) return;
    shieldStrength = 0;
    showdownFX.shield.visible = false;
    grinch.setState('defeat');
    grinch.setExpression('defeat');
    grinch.resetSack();

    const sackOrigin = grinch.getSackMouthWorldPos(new THREE.Vector3());
    const landings = [
      new THREE.Vector3(-1.15, 0.04, -10.8),
      new THREE.Vector3(0.82, 0.04, -10.65)
    ];

    forestReturnedGifts.forEach((g, idx) => {
      g.visible = true;
      g.position.copy(sackOrigin);
      g.rotation.set(0, 0, 0);
      g.scale.setScalar(0.35);
      g.userData.startPos = sackOrigin.clone();
      g.userData.landPos = landings[idx];
    });

    defeatSequence = {
      t: 0,
      callbacks,
      cues: new Set(),
      fleeStart: grinch.group.position.clone(),
      fleeEnd: new THREE.Vector3(6.8, 0.02, -24.5)
    };
  }

  /* ---------- Scene 8: Christmas Finale ---------- */
  function enterChristmasFinale(onUnwrapCb) {
    heist = null;
    giftPickup = null;
    forestWalk = null;
    defeatSequence = null;
    cheerShot = null;
    grinchReaction = null;
    unwrapAnim = null;

    switchEnvironment('room');
    resetIndoorFootprints();
    setDoorOpen(0, 8.0);
    if (grinch) grinch.group.visible = false;
    ctx.droppedSparkle.group.visible = false;
    ctx.finaleSparkles.points.visible = false;

    const finaleSpots = [
      { x: -1.48, y: 0.04, z: 0.85, rotY: 0.28 },
      { x: -0.22, y: 0.04, z: 1.05, rotY: 0.02 },
      { x: 1.02, y: 0.04, z: 0.82, rotY: -0.26 }
    ];

    ctx.gifts.forEach((g, idx) => {
      g.visible = true;
      g.position.set(finaleSpots[idx].x, finaleSpots[idx].y, finaleSpots[idx].z);
      g.rotation.set(0, finaleSpots[idx].rotY, 0);
      g.scale.setScalar(1.08);
      resetGiftBoxVisuals(g);
    });

    setCameraFocus({ x: -0.1, y: -0.18, z: -1.55, lookX: -0.22, lookY: 1.38 });

    unwrapReady = true;
    unwrapHover = false;
    onUnwrapCallback = onUnwrapCb;
  }

  function triggerUnwrapAll() {
    if (!unwrapReady) return;
    unwrapReady = false;
    unwrapHover = false;
    ctx.renderer.domElement.style.cursor = 'default';

    ctx.gifts.forEach((g) => {
      const ud = g.userData;
      ud.innerGlow.visible = true;
      ud.glowBeam.visible = true;
      if (ud.mysteryStar) ud.mysteryStar.visible = true;
    });
    ctx.finaleSparkles.points.visible = true;

    setCameraFocus({ x: -0.05, y: 0.08, z: -0.65, lookX: -0.18, lookY: 1.95 });

    unwrapAnim = {
      t: 0,
      notified: false,
      callback: onUnwrapCallback
    };
  }

  /* ---------- Per-Frame Directors ---------- */
  function fireHeistCue(name) {
    if (!heist || heist.cues.has(name)) return;
    heist.cues.add(name);
    if (heist.callbacks.onCue) heist.callbacks.onCue(name);
  }

  function updateHeist(dt) {
    if (!heist || !grinch) return;
    heist.t += dt;
    const t = heist.t;

    if (t < 1.7) {
      if (t > 0.25) {
        fireHeistCue('doorOpen');
        setDoorOpen(1.26, 2.2);
      }
      setCameraFocus({ x: 1.05, y: 0.05, z: -0.95, lookX: 2.35, lookY: 2.35 });
      grinch.setState('idle');
    } else if (t < 5.4) {
      fireHeistCue('sneakStart');
      const u = easeInOutCubic((t - 1.7) / 3.7);
      heist.sneakCurve.getPointAt(u, tmpVecA);
      heist.sneakCurve.getPointAt(Math.min(u + 0.03, 1), tmpVecB);
      grinch.group.position.copy(tmpVecA);

      const angle = Math.atan2(tmpVecB.x - tmpVecA.x, tmpVecB.z - tmpVecA.z);
      grinch.group.rotation.y = lerpAngle(grinch.group.rotation.y, angle, 1 - Math.exp(-8 * dt));
      grinch.setState('sneak');
      grinch.setHeadLook(u < 0.6 ? -0.35 : 0.15);

      setCameraFocus({
        x: THREE.MathUtils.lerp(1.05, -0.75, u),
        y: -0.1,
        z: -1.15,
        lookX: THREE.MathUtils.lerp(2.35, -1.65, u),
        lookY: 1.95
      });
    } else if (t < 9.6) {
      const local = t - 5.4;
      const idx = Math.min(Math.floor(local / 1.4), 2);
      const sub = local - idx * 1.4;
      const item = heist.stealTargets[idx];
      const gift = ctx.gifts[item.giftIndex];
      const homePos = ctx.giftHomes[item.giftIndex].pos;

      if (sub < 0.38) {
        grinch.setState('sneak');
        grinch.group.position.lerp(item.standPos, 1 - Math.exp(-10 * dt));
      } else {
        if (!item.started) {
          item.started = true;
          grinch.setState('grab');
          fireHeistCue(`grab_${idx}`);
        }
        if (sub >= 0.55 && sub <= 1.25) {
          const p = easeInOutCubic((sub - 0.55) / 0.7);
          grinch.getSackMouthWorldPos(tmpVecA);
          gift.position.lerpVectors(homePos, tmpVecA, p);
          gift.position.y += Math.sin(p * Math.PI) * 0.95;
          gift.rotation.x = p * Math.PI * 1.4;
          gift.rotation.z = p * Math.PI * 0.8;
          gift.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.22, p));
        } else if (sub > 1.25 && !item.packed) {
          item.packed = true;
          gift.visible = false;
          grinch.addGiftToSack(idx + 1);
          fireHeistCue(`pack_${idx}`);
        }
      }

      const lookAngle = Math.atan2(homePos.x - grinch.group.position.x, homePos.z - grinch.group.position.z);
      grinch.group.rotation.y = lerpAngle(grinch.group.rotation.y, lookAngle, 1 - Math.exp(-10 * dt));
      grinch.setHeadLook(0);

      setCameraFocus({ x: -0.65, y: -0.15, z: -1.25, lookX: -1.45, lookY: 1.65 });
    } else if (t < 11.15) {
      if (!heist.cues.has('gloat')) {
        fireHeistCue('gloat');
        grinch.setExpression('smug');
        if (heist.callbacks.onSpeech) {
          heist.callbacks.onSpeech('Hehehe! All three Christmas presents are MINE!');
        }
      }
      grinch.setState('gloat');
      grinch.group.rotation.y = lerpAngle(grinch.group.rotation.y, 0.25, 1 - Math.exp(-8 * dt));
      grinch.setHeadLook(0);
      setCameraFocus({ x: -0.35, y: -0.05, z: -1.35, lookX: -0.35, lookY: 1.85 });
    } else if (t < 14.3) {
      if (!heist.cues.has('escapeStart')) {
        fireHeistCue('escapeStart');
        grinch.setExpression('mischief');
        if (heist.callbacks.onSpeech) heist.callbacks.onSpeech(null);
      }

      const u = Math.min((t - 11.15) / 2.85, 1);
      heist.escapeCurve.getPointAt(u, tmpVecA);
      heist.escapeCurve.getPointAt(Math.min(u + 0.04, 1), tmpVecB);
      grinch.group.position.copy(tmpVecA);

      const angle = Math.atan2(tmpVecB.x - tmpVecA.x, tmpVecB.z - tmpVecA.z);
      grinch.group.rotation.y = lerpAngle(grinch.group.rotation.y, angle, 1 - Math.exp(-12 * dt));
      grinch.setState('run');
      grinch.setHeadLook(0);

      if (u > 0.24 && !heist.dropActive) {
        heist.dropActive = true;
        heist.dropTime = 0;
        grinch.popTopGiftFromSack();
        grinch.getSackMouthWorldPos(heist.dropStartPos);

        const orangeGift = ctx.gifts[0];
        orangeGift.visible = true;
        orangeGift.position.copy(heist.dropStartPos);
        orangeGift.scale.setScalar(0.55);
        fireHeistCue('giftDrop');
      }

      if (u >= 0.96 && !heist.cues.has('doorSlam')) {
        fireHeistCue('doorSlam');
        grinch.group.visible = false;
        setDoorOpen(0, 14.0);
        state.shakeTime = 0.35;
      }

      setCameraFocus({
        x: THREE.MathUtils.lerp(-0.35, 0.65, u),
        y: 0.0,
        z: -0.75,
        lookX: THREE.MathUtils.lerp(-0.2, 1.55, u),
        lookY: 1.9
      });
    } else {
      setCameraFocus({ x: -0.15, y: -0.15, z: -1.15, lookX: -0.45, lookY: 1.45 });
      if (!heist.cues.has('complete') && t > 15.1) {
        fireHeistCue('complete');
        if (heist.callbacks.onComplete) heist.callbacks.onComplete();
      }
    }

    if (heist.dropActive && !heist.dropDone) {
      heist.dropTime += dt;
      const orangeGift = ctx.gifts[0];
      const total = 1.25;
      const p = Math.min(heist.dropTime / total, 1);

      if (p < 0.62) {
        const a = p / 0.62;
        orangeGift.position.x = THREE.MathUtils.lerp(heist.dropStartPos.x, heist.dropLandPos.x + 0.16, a);
        orangeGift.position.z = THREE.MathUtils.lerp(heist.dropStartPos.z, heist.dropLandPos.z - 0.12, a);
        const arc = Math.sin(a * Math.PI) * 0.65;
        orangeGift.position.y = THREE.MathUtils.lerp(heist.dropStartPos.y, heist.dropLandPos.y, a * a) + arc;
        orangeGift.scale.setScalar(THREE.MathUtils.lerp(0.55, 1.0, Math.min(a * 1.6, 1)));
        orangeGift.rotation.set(a * Math.PI * 1.8, a * 2.2, a * Math.PI * 1.2);
      } else if (p < 0.86) {
        if (!heist.cues.has('bounce1')) fireHeistCue('bounce1');
        const b = (p - 0.62) / 0.24;
        orangeGift.position.x = THREE.MathUtils.lerp(heist.dropLandPos.x + 0.16, heist.dropLandPos.x + 0.04, b);
        orangeGift.position.z = THREE.MathUtils.lerp(heist.dropLandPos.z - 0.12, heist.dropLandPos.z - 0.03, b);
        orangeGift.position.y = heist.dropLandPos.y + Math.sin(b * Math.PI) * 0.42;
        orangeGift.rotation.x = THREE.MathUtils.lerp(orangeGift.rotation.x, 0, b);
        orangeGift.rotation.z = THREE.MathUtils.lerp(orangeGift.rotation.z, 0, b);
        orangeGift.rotation.y = THREE.MathUtils.lerp(orangeGift.rotation.y, 0.26, b);
      } else {
        const c = (p - 0.86) / 0.14;
        orangeGift.position.x = THREE.MathUtils.lerp(heist.dropLandPos.x + 0.04, heist.dropLandPos.x, c);
        orangeGift.position.z = THREE.MathUtils.lerp(heist.dropLandPos.z - 0.03, heist.dropLandPos.z, c);
        orangeGift.position.y = heist.dropLandPos.y + Math.sin(c * Math.PI) * 0.11;
        orangeGift.rotation.set(0, 0.26, 0);
      }

      if (p >= 1) {
        heist.dropDone = true;
        orangeGift.position.copy(heist.dropLandPos);
        orangeGift.rotation.set(0, 0.26, 0);
        orangeGift.scale.setScalar(1);
        ctx.droppedSparkle.group.position.set(heist.dropLandPos.x, 0, heist.dropLandPos.z);
        ctx.droppedSparkle.group.visible = true;
      }
    }
  }

  function updateGiftPickupAndUnwrap(dt, t) {
    const orangeGift = ctx.gifts[0];

    if (pickupReady && orangeGift.visible) {
      const s = pickupHover ? 1.12 : 1.0 + Math.sin(t * 3.6) * 0.03;
      tmpScale.set(s, s, s);
      orangeGift.scale.lerp(tmpScale, 1 - Math.exp(-10 * dt));
      orangeGift.position.y = 0.04 + (pickupHover ? 0.14 : Math.max(0, Math.sin(t * 3.2)) * 0.06);
      orangeGift.rotation.y = 0.26 + Math.sin(t * 1.8) * 0.08;
    }

    if (giftPickup) {
      giftPickup.t += dt;
      const p = Math.min(giftPickup.t / 1.05, 1);
      const e = easeInOutCubic(p);

      orangeGift.position.set(
        THREE.MathUtils.lerp(giftPickup.startPos.x, giftPickup.startPos.x + 1.8, e),
        giftPickup.startPos.y + Math.sin(p * Math.PI * 0.85) * 2.4 + e * 1.8,
        THREE.MathUtils.lerp(giftPickup.startPos.z, giftPickup.startPos.z + 2.2, e)
      );
      orangeGift.rotation.y += dt * 7.5;
      orangeGift.scale.setScalar(THREE.MathUtils.lerp(1.08, 0.05, Math.pow(p, 1.6)));
      ctx.droppedSparkle.ring.scale.setScalar(1 + e * 1.6);
      ctx.droppedSparkle.ring.material.opacity = Math.max(0, 0.55 * (1 - e));

      if (p >= 1) {
        orangeGift.visible = false;
        ctx.droppedSparkle.group.visible = false;
        const cb = giftPickup.callback;
        giftPickup = null;
        if (cb) cb();
      }
    }

    if (unwrapReady) {
      ctx.gifts.forEach((g, idx) => {
        const hop = Math.max(0, Math.sin(t * 3.4 - idx * 0.55)) * 0.065;
        g.position.y = 0.04 + hop + (unwrapHover ? 0.05 : 0);
        const s = (unwrapHover ? 1.13 : 1.08) + hop * 0.35;
        tmpScale.set(s, s, s);
        g.scale.lerp(tmpScale, 1 - Math.exp(-10 * dt));
      });
    }

    if (unwrapAnim) {
      unwrapAnim.t += dt;
      const p = Math.min(unwrapAnim.t / 1.1, 1);
      const e = easeInOutCubic(p);

      ctx.gifts.forEach((g, idx) => {
        const ud = g.userData;
        const sideDir = idx === 0 ? -1 : idx === 2 ? 1 : 0.35;
        const floatY = Math.sin(t * 2.4 + idx) * 0.06;

        ud.lidGroup.position.set(
          sideDir * 0.52 * e,
          ud.lidHomeY + 0.85 * e + Math.sin(p * Math.PI) * 0.45 + (p >= 1 ? floatY : 0),
          -0.38 * e
        );
        ud.lidGroup.rotation.set(-0.55 * e, sideDir * 0.4 * e, -sideDir * 0.42 * e);

        ud.glowBeamMat.opacity = e * (0.28 + Math.sin(t * 4.2 + idx * 1.1) * 0.08);
        ud.glowBeam.scale.set(1 + Math.sin(t * 3 + idx) * 0.06, 0.5 + e * 0.65, 1 + Math.sin(t * 3 + idx) * 0.06);

        if (ud.mysteryStar) {
          ud.mysteryStar.position.y = ud.lidHomeY + 0.58 * e + Math.sin(t * 2.8 + idx * 1.2) * 0.08;
          ud.mysteryStar.rotation.y = t * 1.8 + idx;
          ud.mysteryStar.scale.setScalar(0.15 + 0.9 * e);
        }
      });

      const spArr = ctx.finaleSparkles.points.geometry.attributes.position.array;
      const vel = ctx.finaleSparkles.velocities;
      for (let i = 0; i < spArr.length; i += 3) {
        spArr[i] += vel[i] * dt;
        spArr[i + 1] += vel[i + 1] * dt;
        spArr[i + 2] += vel[i + 2] * dt;
        if (spArr[i + 1] > 5.4) {
          spArr[i] = -0.22 + (Math.random() - 0.5) * 3.1;
          spArr[i + 1] = 0.65 + Math.random() * 0.3;
          spArr[i + 2] = 0.88 + (Math.random() - 0.5) * 0.6;
        }
      }
      ctx.finaleSparkles.points.geometry.attributes.position.needsUpdate = true;

      if (!unwrapAnim.notified && unwrapAnim.t >= 1.55) {
        unwrapAnim.notified = true;
        if (unwrapAnim.callback) unwrapAnim.callback();
      }
    }
  }

  function updateIndoorFootprints(dt, t) {
    if (indoorTrailTimer) {
      indoorTrailTimer.t += dt;
      const shouldReveal = Math.min(
        ctx.indoorFootprints.length,
        Math.floor(indoorTrailTimer.t / 0.16) + 1
      );
      while (indoorTrailTimer.revealedCount < shouldReveal) {
        const fp = ctx.indoorFootprints[indoorTrailTimer.revealedCount];
        fp.revealed = true;
        fp.group.visible = true;
        indoorTrailTimer.revealedCount++;
      }
    }

    ctx.indoorFootprints.forEach((fp, idx) => {
      if (!fp.revealed) return;
      fp.revealAge += dt;
      const pop = Math.min(fp.revealAge / 0.32, 1);
      const elastic = 1 - Math.pow(1 - pop, 3);
      const pulse = 1 + Math.sin(t * 3.5 - idx * 0.45) * 0.06;
      fp.group.scale.setScalar(fp.targetScale * elastic * pulse);
      fp.printMat.emissiveIntensity = 1.05 + Math.sin(t * 3.5 - idx * 0.45) * 0.4;
    });
  }

  function updateShowdownEffects(dt, t) {
    showdownFX.update(dt);

    // Animate Grinch's emerald mischief shield while active
    if (showdownFX.shield.visible && shieldStrength > 0) {
      showdownFX.shield.rotation.y = t * (0.9 + (3 - shieldStrength) * 0.7);
      showdownFX.shield.rotation.x = Math.sin(t * 1.4) * 0.25;
      const pulse = (0.78 + shieldStrength * 0.08) + Math.sin(t * 6.0) * 0.035;
      showdownFX.shield.scale.setScalar(pulse);
    }

    if (cheerShot) {
      cheerShot.t += dt;
      const p = Math.min(cheerShot.t / cheerShot.duration, 1);
      const e = easeInOutCubic(p);

      cheerStar.position.lerpVectors(cheerShot.startPos, cheerShot.targetPos, e);
      cheerStar.position.y += Math.sin(p * Math.PI) * 0.9;
      cheerStar.rotation.z += dt * 11;
      cheerStar.rotation.y += dt * 7;

      if (p >= 1) {
        cheerStar.visible = false;
        const shot = cheerShot;
        cheerShot = null;
        state.shakeTime = shot.stepNum === 3 ? 0.45 : 0.24;

        // Fire 3D golden starburst + snow shockwave!
        showdownFX.trigger(shot.targetPos, shot.stepNum === 3);

        if (shot.stepNum < 3) {
          shieldStrength = 3 - shot.stepNum;
          showdownFX.shieldMat.opacity = 0.14 + shieldStrength * 0.06;
          if (shieldStrength === 1) showdownFX.shieldMat.color.setHex(0xffc952);
          triggerGrinchReaction('shock');
          if (shot.callbacks.onHit) shot.callbacks.onHit(shot.stepNum);
        } else {
          if (shot.callbacks.onHit) shot.callbacks.onHit(3);
          beginGrinchDefeatSequence(shot.callbacks);
        }
      }
    }

    if (defeatSequence && grinch) {
      defeatSequence.t += dt;
      const dtTime = defeatSequence.t;

      if (dtTime <= 1.45) {
        const p = Math.min(dtTime / 1.25, 1);
        forestReturnedGifts.forEach((g, idx) => {
          const start = g.userData.startPos;
          const end = g.userData.landPos;
          if (p < 0.72) {
            const a = p / 0.72;
            g.position.lerpVectors(start, end, a);
            g.position.y = THREE.MathUtils.lerp(start.y, end.y, a * a) + Math.sin(a * Math.PI) * (1.85 + idx * 0.35);
            g.scale.setScalar(THREE.MathUtils.lerp(0.35, 1.05, Math.min(a * 1.5, 1)));
            g.rotation.set(a * Math.PI * 2, a * 2.4, (idx === 0 ? 1 : -1) * a * Math.PI * 1.4);
          } else {
            const b = (p - 0.72) / 0.28;
            g.position.x = end.x;
            g.position.z = end.z;
            g.position.y = end.y + Math.sin(b * Math.PI) * 0.38;
            g.rotation.set(0, idx === 0 ? 0.32 : -0.28, 0);
            g.scale.setScalar(1.05);
          }
        });
        if (p >= 0.72 && !defeatSequence.cues.has('giftsLanded')) {
          defeatSequence.cues.add('giftsLanded');
          if (defeatSequence.callbacks.onGiftsReturned) defeatSequence.callbacks.onGiftsReturned();
        }
      }

      if (dtTime >= 1.9 && dtTime < 4.4) {
        if (!defeatSequence.cues.has('flee')) {
          defeatSequence.cues.add('flee');
          grinch.setState('run');
        }
        const u = Math.min((dtTime - 1.9) / 2.4, 1);
        grinch.group.position.lerpVectors(defeatSequence.fleeStart, defeatSequence.fleeEnd, u);
        const fleeAngle = Math.atan2(
          defeatSequence.fleeEnd.x - defeatSequence.fleeStart.x,
          defeatSequence.fleeEnd.z - defeatSequence.fleeStart.z
        );
        grinch.group.rotation.y = lerpAngle(grinch.group.rotation.y, fleeAngle, 1 - Math.exp(-10 * dt));
      } else if (dtTime >= 4.4 && !defeatSequence.cues.has('done')) {
        defeatSequence.cues.add('done');
        grinch.group.visible = false;
        const doneCb = defeatSequence.callbacks.onDefeatComplete;
        defeatSequence = null;
        if (doneCb) doneCb();
      }
    }
  }

  function updateForestCameraAndReactions(dt, t) {
    if (!forest) return;

    updateShowdownEffects(dt, t);

    if (grinchReaction && grinch && !defeatSequence) {
      grinchReaction.t += dt;
      const r = grinchReaction;
      if (r.type === 'shock') {
        const hop = Math.abs(Math.sin(r.t * 9.5)) * Math.max(0, 1 - r.t / r.duration) * 0.55;
        grinch.group.position.y = grinchHomeForest.y + hop;
        grinch.group.rotation.y = 0.25 + Math.sin(r.t * 20) * 0.26 * Math.max(0, 1 - r.t / r.duration);
      } else if (r.type === 'taunt') {
        grinch.group.position.y = grinchHomeForest.y;
        grinch.group.rotation.y = 0.22 + Math.sin(r.t * 8) * 0.1;
      }

      if (r.t >= r.duration) {
        grinchReaction = null;
        grinch.group.position.copy(grinchHomeForest);
        grinch.group.rotation.y = 0.18;
        grinch.setState('idle');
        grinch.setExpression('mischief');
        grinch.setHeadLook(0);
      }
    }

    if (forestWalk) {
      forestWalk.t += dt;
      const p = Math.min(forestWalk.t / forestWalk.duration, 1);
      const e = easeInOutCubic(p);

      const totalPrints = forest.footprints.length;
      const targetCount = Math.min(totalPrints, Math.floor(p * (totalPrints + 3)) + 2);
      for (let i = 0; i < targetCount; i++) {
        if (!forest.footprints[i].revealed) {
          forest.footprints[i].revealed = true;
          forest.footprints[i].group.visible = true;
        }
      }

      forestCamPos.lerpVectors(forestWalk.startCam, forestWalk.endCam, e);
      forestLookPos.lerpVectors(forestWalk.startLook, forestWalk.endLook, e);

      const walkBob = p < 0.96 && !prefersReducedMotion ? Math.sin(forestWalk.t * 5.8) * 0.06 * (1 - p * 0.5) : 0;
      const swayX = !prefersReducedMotion ? Math.sin(t * 0.35) * 0.14 : 0;

      ctx.camera.position.set(
        forestCamPos.x + swayX + pointer.smoothX * 0.18,
        forestCamPos.y + walkBob - pointer.smoothY * 0.08,
        forestCamPos.z
      );
      ctx.camera.lookAt(forestLookPos);

      if (p > 0.72 && !forestWalk.cues.has('spotted')) {
        forestWalk.cues.add('spotted');
        if (grinch) {
          grinch.setState('gloat');
          grinch.setExpression('smug');
        }
        if (forestWalk.callbacks.onSpotted) forestWalk.callbacks.onSpotted();
      }

      if (p >= 1) {
        const arrivedCb = forestWalk.callbacks.onArrived;
        forestWalk = null;
        if (grinch) {
          grinch.setState('idle');
          grinch.setExpression('mischief');
        }
        if (arrivedCb) arrivedCb();
      }
      return;
    }

    const isDesktop = window.innerWidth > 860;
    let targetCam;
    let targetLook;

    if (forestView === 'challenge') {
      targetCam = isDesktop ? camTargetChallengeDesktop : camTargetChallengeMobile;
      targetLook = isDesktop ? lookTargetChallengeDesktop : lookTargetChallengeMobile;
    } else if (forestView === 'showdown') {
      targetCam = camTargetShowdown;
      targetLook = lookTargetShowdown;
    } else {
      targetCam = camTargetClearing;
      targetLook = lookTargetClearing;
    }

    const alpha = 1 - Math.exp(-2.8 * dt);
    forestCamPos.lerp(targetCam, alpha);
    forestLookPos.lerp(targetLook, alpha);

    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      const amp = state.shakeTime * 0.25;
      shakeX = (Math.random() - 0.5) * amp;
      shakeY = (Math.random() - 0.5) * amp;
    }

    const swayX = prefersReducedMotion ? 0 : Math.sin(t * 0.35) * 0.1;
    const swayY = prefersReducedMotion ? 0 : Math.cos(t * 0.28) * 0.05;

    ctx.camera.position.set(
      forestCamPos.x + swayX + pointer.smoothX * 0.12 + shakeX,
      forestCamPos.y + swayY - pointer.smoothY * 0.06 + shakeY,
      forestCamPos.z
    );
    ctx.camera.lookAt(forestLookPos);
  }

  function tick() {
    requestAnimationFrame(tick);
    if (document.hidden) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    pointer.smoothX = THREE.MathUtils.lerp(pointer.smoothX, pointer.x, 1 - Math.exp(-3.0 * dt));
    pointer.smoothY = THREE.MathUtils.lerp(pointer.smoothY, pointer.y, 1 - Math.exp(-3.0 * dt));

    if (grinch && grinch.group.visible) {
      grinch.update(dt);
    }

    if (activeEnv === 'room') {
      updateHeist(dt);
      updateGiftPickupAndUnwrap(dt, t);
      updateIndoorFootprints(dt, t);

      const flicker =
        Math.sin(t * 9.5) * 0.45 +
        Math.sin(t * 17.3 + 1.4) * 0.25 +
        Math.cos(t * 5.2) * 0.3;
      ctx.fireLight.intensity = 7.1 + flicker * 1.25;
      ctx.fireLight.position.x = 2.0 + Math.sin(t * 7.1) * 0.05;

      ctx.flames.forEach((f) => {
        const wave = Math.sin(t * f.speed + f.phase);
        const wave2 = Math.cos(t * (f.speed * 0.7) + f.phase);
        f.mesh.scale.set(0.92 + wave2 * 0.12, 0.9 + wave * 0.16, 1);
        f.mesh.position.y = f.baseY + wave * 0.04;
        f.mesh.position.x = f.baseX + wave2 * 0.025;
      });

      if (ctx.fireSparks) {
        const sArr = ctx.fireSparks.geometry.attributes.position.array;
        for (let i = 0; i < sArr.length; i += 3) {
          sArr[i + 1] += dt * (0.45 + (i % 5) * 0.1);
          sArr[i] += Math.sin(t * 4.0 + i) * dt * 0.16;
          if (sArr[i + 1] > 1.55) {
            sArr[i + 1] = 0.28;
            sArr[i] = (Math.random() - 0.5) * 0.65;
          }
        }
        ctx.fireSparks.geometry.attributes.position.needsUpdate = true;
      }

      const twinkleBoost = unwrapAnim ? 1.35 : 1.0;
      ctx.twinkleLights.forEach((light) => {
        light.material.emissiveIntensity =
          light.base * twinkleBoost + Math.sin(t * light.speed * twinkleBoost + light.phase) * 0.48;
      });
      ctx.treeLight.intensity = (unwrapAnim ? 5.2 : 3.6) + Math.sin(t * 2.1) * 0.3;
      ctx.star.rotation.y = Math.sin(t * 0.85) * 0.14;

      const snowArr = ctx.snowOutside.geometry.attributes.position.array;
      for (let i = 0; i < snowArr.length; i += 3) {
        snowArr[i + 1] -= dt * (0.48 + (i % 5) * 0.08);
        snowArr[i] += Math.sin(t * 0.9 + i) * dt * 0.12;
        if (snowArr[i + 1] < 2.85) {
          snowArr[i + 1] = 5.75;
          snowArr[i] = -2.35 + (Math.random() - 0.5) * 3.55;
        }
      }
      ctx.snowOutside.geometry.attributes.position.needsUpdate = true;

      const dustArr = ctx.dustMotes.geometry.attributes.position.array;
      for (let i = 0; i < dustArr.length; i += 3) {
        dustArr[i + 1] += dt * 0.07;
        dustArr[i] += Math.sin(t * 0.5 + i) * dt * 0.05;
        if (dustArr[i + 1] > 5.8) dustArr[i + 1] = 0.4;
      }
      ctx.dustMotes.geometry.attributes.position.needsUpdate = true;

      if (ctx.droppedSparkle.group.visible && !giftPickup) {
        ctx.droppedSparkle.ring.scale.setScalar(0.95 + Math.sin(t * 3.4) * 0.08);
        ctx.droppedSparkle.ring.material.opacity = 0.36 + Math.sin(t * 3.4) * 0.18;
        ctx.droppedSparkle.points.rotation.y = t * 0.65;
      }

      state.doorAngle = THREE.MathUtils.lerp(
        state.doorAngle,
        state.targetDoorAngle,
        1 - Math.exp(-state.doorSpeed * dt)
      );
      ctx.doorPivot.rotation.y = state.doorAngle;

      const camLerp = 1 - Math.exp(-2.2 * dt);
      state.camOffsetX = THREE.MathUtils.lerp(state.camOffsetX, state.targetCamX, camLerp);
      state.camOffsetY = THREE.MathUtils.lerp(state.camOffsetY, state.targetCamY, camLerp);
      state.camOffsetZ = THREE.MathUtils.lerp(state.camOffsetZ, state.targetCamZ, camLerp);
      state.lookX = THREE.MathUtils.lerp(state.lookX, state.targetLookX, camLerp);
      state.lookY = THREE.MathUtils.lerp(state.lookY, state.targetLookY, camLerp);

      let shakeX = 0;
      let shakeY = 0;
      if (state.shakeTime > 0) {
        state.shakeTime = Math.max(0, state.shakeTime - dt);
        const amp = state.shakeTime * 0.24;
        shakeX = (Math.random() - 0.5) * amp;
        shakeY = (Math.random() - 0.5) * amp;
      }

      const driftScale = heist ? 0.3 : 1.0;
      const driftX = prefersReducedMotion ? 0 : Math.sin(t * 0.28) * 0.16 * driftScale;
      const driftY = prefersReducedMotion ? 0 : Math.cos(t * 0.22) * 0.06 * driftScale;
      const parallaxX = prefersReducedMotion ? 0 : pointer.smoothX * 0.18 * driftScale;
      const parallaxY = prefersReducedMotion ? 0 : -pointer.smoothY * 0.08 * driftScale;

      ctx.camera.position.set(
        ctx.cameraBase.x + state.camOffsetX + driftX + parallaxX + shakeX,
        ctx.cameraBase.y + state.camOffsetY + driftY + parallaxY + shakeY,
        ctx.cameraBase.z + state.camOffsetZ
      );
      ctx.camera.lookAt(state.lookX, state.lookY, -1.2);
    } else if (activeEnv === 'forest' && forest) {
      forest.update(dt, t);
      updateForestCameraAndReactions(dt, t);
    }

    ctx.composer.render();
  }

  tick();

  return {
    attachGrinch,
    attachForest,
    setDoorOpen,
    setCameraFocus,
    setForestView,
    triggerGrinchReaction,
    playHeistSequence,
    enableGiftPickup,
    triggerGiftPickup,
    revealIndoorFootprints,
    beginDoorwayGlide,
    enterSnowyForest,
    startFinalShowdown,
    triggerShowdownStrike,
    enterChristmasFinale,
    triggerUnwrapAll,
    resetScene
  };
}
