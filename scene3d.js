import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = { x: 0, y: 0, clientX: window.innerWidth * 0.5, clientY: window.innerHeight * 0.5, active: false };

window.addEventListener("pointermove", (e) => {
  mouse.clientX = e.clientX;
  mouse.clientY = e.clientY;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  mouse.active = true;
}, { passive: true });

/* =========================================================
   1. REAL 3D WEBGL INTERACTIVE BACKGROUND (Wave Terrain + Floating Prisms)
   ========================================================= */
const bgCanvas = document.getElementById("bg-canvas");
if (bgCanvas && !reducedMotion) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 2.8, 9);

  const renderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Undulating 3D wireframe terrain
  const planeGeo = new THREE.PlaneGeometry(36, 22, 44, 28);
  planeGeo.rotateX(-Math.PI / 2.25);
  const posAttr = planeGeo.attributes.position;
  const baseZ = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    baseZ[i] = posAttr.getY(i);
  }

  const planeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.16
  });
  const terrain = new THREE.Mesh(planeGeo, planeMat);
  terrain.position.set(0, -2.5, -3);
  scene.add(terrain);

  // Floating 3D geometric prisms that react to cursor
  const shapes = [];
  const geoTypes = [
    new THREE.IcosahedronGeometry(0.65, 0),
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.TorusKnotGeometry(0.42, 0.12, 48, 8)
  ];

  for (let i = 0; i < 9; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x38bdf8 : 0xa78bfa,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const mesh = new THREE.Mesh(geoTypes[i % geoTypes.length], mat);
    mesh.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.3) * 6, -2 - Math.random() * 6);
    mesh.userData = {
      baseX: mesh.position.x,
      baseY: mesh.position.y,
      speed: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2
    };
    scene.add(mesh);
    shapes.push(mesh);
  }

  let clickPulse = 0;
  window.addEventListener("pointerdown", () => { clickPulse = 1; }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  const animateBg = () => {
    const t = clock.getElapsedTime();
    clickPulse *= 0.94;

    // Adapt opacity slightly for light/dark theme
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    planeMat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
    planeMat.opacity = isLight ? 0.14 : 0.18;

    // Wave terrain vertices + cursor ripple
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const distCursor = Math.hypot(vx - mouse.x * 10, vz + mouse.y * 6);
      const cursorLift = Math.max(0, 1 - distCursor / 5.5) * (0.85 + clickPulse * 1.4);
      const wave = Math.sin(vx * 0.45 + t * 1.1) * 0.35 + Math.cos(vz * 0.5 + t * 0.9) * 0.3;
      posAttr.setY(i, baseZ[i] + wave + cursorLift);
    }
    posAttr.needsUpdate = true;

    // Rotate floating 3D prisms & parallax with cursor
    shapes.forEach((s) => {
      s.rotation.x += 0.005 * s.userData.speed;
      s.rotation.y += 0.008 * s.userData.speed;
      s.position.x = s.userData.baseX + mouse.x * 0.9;
      s.position.y = s.userData.baseY + Math.sin(t * s.userData.speed + s.userData.phase) * 0.35 + mouse.y * 0.6;
    });

    camera.position.x += (mouse.x * 0.85 - camera.position.x) * 0.05;
    camera.position.y += (2.8 + mouse.y * 0.45 - camera.position.y) * 0.05;
    camera.lookAt(0, -0.4, -2);

    renderer.render(scene, camera);
    requestAnimationFrame(animateBg);
  };
  animateBg();
}

/* =========================================================
   2. 3D ROBOT MASCOT MATCHING REFERENCE DESIGN (Three.js + Roaming & Drag)
   ========================================================= */
const mascotCanvas = document.getElementById("mascot-canvas");
const mascotDock = document.getElementById("mascot-dock");
const mascotTrigger = document.getElementById("mascot-trigger");
const mascotBubble = document.getElementById("mascot-bubble");
const mascotPanel = document.getElementById("mascot-panel");
const mascotClose = document.getElementById("mascot-close");

if (mascotCanvas && mascotDock && mascotTrigger && mascotPanel) {
  const mScene = new THREE.Scene();
  const mCamera = new THREE.PerspectiveCamera(34, 120 / 136, 0.1, 30);
  mCamera.position.set(0, 0.08, 4.9);

  const mRenderer = new THREE.WebGLRenderer({ canvas: mascotCanvas, alpha: true, antialias: true });
  mRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  mRenderer.setSize(120, 136, false);
  mRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  mRenderer.toneMappingExposure = 1.15;

  // Soft studio lighting matching the reference render
  mScene.add(new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 1.15));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(2.5, 4.5, 5);
  mScene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.3);
  rimLight.position.set(-4, 2, -2);
  mScene.add(rimLight);
  const fillLight = new THREE.PointLight(0x38bdf8, 0.8, 8);
  fillLight.position.set(2, 0.2, 3);
  mScene.add(fillLight);

  // Materials matching the reference robot
  const whiteShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    metalness: 0.12,
    roughness: 0.22,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15
  });
  const navyArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0x243b55,
    metalness: 0.3,
    roughness: 0.36,
    clearcoat: 0.35
  });
  const darkJointMat = new THREE.MeshStandardMaterial({
    color: 0x132030,
    metalness: 0.45,
    roughness: 0.45
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x070d18,
    metalness: 0.15,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04
  });
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x7be8ff });

  // Helper: CanvasTexture for glowing </> chest emblem
  const makeCodeTexture = () => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#8be9ff";
    ctx.font = "bold 54px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("</>", 64, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  };

  // Helper: CanvasTexture for floating holographic UI wireframe
  const makeHoloTexture = () => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.strokeStyle = "#7be8ff";
    ctx.fillStyle = "rgba(123, 232, 255, 0.16)";
    ctx.lineWidth = 4;
    // Main browser card
    ctx.fillRect(14, 18, 96, 68);
    ctx.strokeRect(14, 18, 96, 68);
    ctx.beginPath();
    ctx.moveTo(14, 34);
    ctx.lineTo(110, 34);
    ctx.stroke();
    // Mobile wireframe overlay
    ctx.fillStyle = "rgba(123, 232, 255, 0.22)";
    ctx.fillRect(8, 52, 46, 62);
    ctx.strokeRect(8, 52, 46, 62);
    ctx.beginPath();
    ctx.moveTo(16, 64);
    ctx.lineTo(46, 92);
    ctx.moveTo(46, 64);
    ctx.lineTo(16, 92);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  };

  const robot = new THREE.Group();
  mScene.add(robot);

  /* ---- HEAD + HEADSET ---- */
  const head = new THREE.Group();
  head.position.y = 0.66;
  robot.add(head);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.64, 32, 26), whiteShellMat);
  helmet.scale.set(1.12, 0.94, 0.96);
  head.add(helmet);

  // Top navy cap
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), navyArmorMat);
  topCap.position.set(0, 0.46, 0.02);
  topCap.scale.set(1.05, 0.48, 0.95);
  head.add(topCap);

  // Rounded glossy black visor screen
  const visorBezel = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 22), darkJointMat);
  visorBezel.scale.set(1.04, 0.78, 0.6);
  visorBezel.position.set(0, -0.02, 0.28);
  head.add(visorBezel);

  const visorScreen = new THREE.Mesh(new THREE.SphereGeometry(0.53, 28, 22), visorMat);
  visorScreen.scale.set(1.0, 0.73, 0.58);
  visorScreen.position.set(0, -0.02, 0.31);
  head.add(visorScreen);

  // Happy curved cyan eyes (^ ^) + smile
  const eyeCurveGeo = new THREE.TorusGeometry(0.095, 0.028, 12, 20, Math.PI * 0.85);
  const eyeL = new THREE.Mesh(eyeCurveGeo, cyanGlowMat);
  eyeL.position.set(-0.18, 0.03, 0.61);
  eyeL.rotation.z = 0.22;
  const eyeR = new THREE.Mesh(eyeCurveGeo, cyanGlowMat);
  eyeR.position.set(0.18, 0.03, 0.61);
  eyeR.rotation.z = 0.22;

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.028, 12, 20, Math.PI * 0.85), cyanGlowMat);
  smile.position.set(0, -0.08, 0.61);
  smile.rotation.z = Math.PI + 0.22;
  head.add(eyeL, eyeR, smile);

  // Headset headband + earcups + boom mic
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.068, 14, 36, Math.PI), whiteShellMat);
  headband.position.y = 0.05;
  head.add(headband);

  const headbandPad = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 12, 32, Math.PI * 0.88), navyArmorMat);
  headbandPad.position.y = 0.05;
  headbandPad.rotation.z = Math.PI * 0.06;
  head.add(headbandPad);

  const buildEarCup = (side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.72, 0.0, 0);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 24), navyArmorMat);
    pad.rotation.z = Math.PI / 2;
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.1, 24), whiteShellMat);
    shell.rotation.z = Math.PI / 2;
    shell.position.x = side * 0.06;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.015, 10, 28), cyanGlowMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = side * 0.07;
    ear.add(pad, shell, ring);
    return ear;
  };
  head.add(buildEarCup(-1), buildEarCup(1));

  // Curved glowing cyan boom microphone from right earcup
  const micCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.7, -0.06, 0.12),
    new THREE.Vector3(0.56, -0.36, 0.48),
    new THREE.Vector3(0.22, -0.34, 0.56)
  );
  const micBoom = new THREE.Mesh(new THREE.TubeGeometry(micCurve, 18, 0.022, 10, false), cyanGlowMat);
  const micTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.06, 8, 12), navyArmorMat);
  micTip.rotation.z = Math.PI / 2;
  micTip.position.set(0.2, -0.34, 0.56);
  head.add(micBoom, micTip);

  /* ---- TORSO WITH </> EMBLEM ---- */
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 20), darkJointMat);
  neck.position.y = 0.2;
  robot.add(neck);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.35, 0.62, 26), whiteShellMat);
  torso.position.y = -0.14;
  robot.add(torso);

  const chestPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.395, 0.355, 0.5, 24, 1, false, -Math.PI * 0.32, Math.PI * 0.64), navyArmorMat);
  chestPlate.position.set(0, -0.12, 0.02);
  robot.add(chestPlate);

  const codePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.38),
    new THREE.MeshBasicMaterial({ map: makeCodeTexture(), transparent: true })
  );
  codePlane.position.set(0, -0.1, 0.41);
  robot.add(codePlane);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.14, 24), darkJointMat);
  waist.position.y = -0.46;
  robot.add(waist);

  /* ---- ARTICULATED ARMS + HOLOGRAM ---- */
  const buildArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.46, 0.02, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), navyArmorMat);
    const shoulderRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 8, 20), cyanGlowMat);
    shoulderRing.rotation.y = Math.PI / 2;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 8, 14), whiteShellMat);
    upper.position.y = -0.16;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), darkJointMat);
    elbow.position.y = -0.3;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 8, 14), whiteShellMat);
    forearm.position.y = -0.45;
    const wristRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 20), cyanGlowMat);
    wristRing.rotation.x = Math.PI / 2;
    wristRing.position.y = -0.57;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), whiteShellMat);
    palm.scale.set(1.0, 0.7, 1.1);
    palm.position.y = -0.66;
    arm.add(shoulder, shoulderRing, upper, elbow, forearm, wristRing, palm);
    return arm;
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);
  // Left arm raised waving; right arm holding hologram
  armL.rotation.z = -2.2;
  armR.rotation.z = 1.15;
  armR.rotation.x = -0.35;
  robot.add(armL, armR);

  // Floating holographic UI wireframe above right hand
  const holoCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.56),
    new THREE.MeshBasicMaterial({ map: makeHoloTexture(), transparent: true, side: THREE.DoubleSide })
  );
  holoCard.position.set(0.92, 0.16, 0.42);
  robot.add(holoCard);

  /* ---- CHUNKY LEGS & BOOTS ---- */
  const buildLeg = (side) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.2, -0.54, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.14, 8, 16), whiteShellMat);
    thigh.position.y = -0.12;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 14), navyArmorMat);
    knee.position.set(0, -0.25, 0.04);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.14, 8, 16), whiteShellMat);
    shin.position.y = -0.38;
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 14), whiteShellMat);
    boot.scale.set(1.0, 0.62, 1.35);
    boot.position.set(0, -0.52, 0.05);
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.05, 18), navyArmorMat);
    sole.scale.set(1.0, 1.0, 1.35);
    sole.position.set(0, -0.57, 0.05);
    leg.add(thigh, knee, shin, boot, sole);
    return leg;
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  robot.add(legL, legR);

  // Roaming & Drag Physics (stay neatly docked on small mobile screens)
  const isMobileScreen = () => window.innerWidth <= 640;
  const pad = 14;
  const getSize = () => (isMobileScreen() ? { w: 84, h: 98 } : { w: 120, h: 145 });
  let posX = Math.max(pad, window.innerWidth - getSize().w - 18);
  let posY = Math.max(84, window.innerHeight - getSize().h - 16);
  let destX = posX;
  let destY = posY;
  let isDragging = false;
  let movedDuringDrag = false;
  let dragOffX = 0;
  let dragOffY = 0;
  let isWalking = false;

  const bubbles = [
    "Hai! Aku robot 3D, klik atau geser aku",
    "Mau lihat proyek Sandi?",
    "Coba tarik kartu lanyard!",
    "Tanya FAQ? Klik aku ya!"
  ];
  let bubbleIdx = 0;

  const clampPos = (x, y) => {
    const { w, h } = getSize();
    return {
      x: Math.max(pad, Math.min(window.innerWidth - w - pad, x)),
      y: Math.max(76, Math.min(window.innerHeight - h - pad, y))
    };
  };

  const updatePanelPlacement = () => {
    if (isMobileScreen()) return;
    const { w, h } = getSize();
    const panelW = Math.min(296, window.innerWidth - 28);
    const panelH = mascotPanel.offsetHeight || 310;
    const left = Math.max(14, Math.min(window.innerWidth - panelW - 14, posX + w / 2 - panelW / 2));
    const placeBelow = posY < panelH + 24;
    const top = placeBelow
      ? Math.min(window.innerHeight - panelH - 14, posY + h + 10)
      : Math.max(76, posY - panelH - 10);

    mascotPanel.style.left = `${left.toFixed(0)}px`;
    mascotPanel.style.top = `${top.toFixed(0)}px`;
  };

  const pickNewSpot = () => {
    if (isDragging || !mascotPanel.hidden || isMobileScreen()) return;
    const { w, h } = getSize();
    const zones = [
      { x: window.innerWidth - w - 24, y: window.innerHeight - h - 20 },
      { x: 24, y: window.innerHeight - h - 20 },
      { x: window.innerWidth - w - 24, y: 100 },
      { x: 24, y: 100 },
      { x: Math.random() * (window.innerWidth - w - 48) + 24, y: Math.random() * (window.innerHeight - h - 200) + 95 }
    ];
    const next = zones[Math.floor(Math.random() * zones.length)];
    const clamped = clampPos(next.x, next.y);
    destX = clamped.x;
    destY = clamped.y;
    if (mascotBubble) {
      bubbleIdx = (bubbleIdx + 1) % bubbles.length;
      mascotBubble.textContent = bubbles[bubbleIdx];
    }
  };

  const mClock = new THREE.Clock();
  const animateRobot = () => {
    const t = mClock.getElapsedTime();

    if (!isDragging && !reducedMotion) {
      const dx = destX - posX;
      const dy = destY - posY;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.5) {
        posX += dx * 0.032;
        posY += dy * 0.032;
        isWalking = true;
      } else {
        isWalking = false;
      }
    } else {
      isWalking = false;
    }

    mascotDock.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
    updatePanelPlacement();

    // 3D Robot Character Animation
    const { w, h } = getSize();
    const cx = posX + w / 2;
    const cy = posY + h / 2;
    const lookY = mouse.active ? Math.max(-0.55, Math.min(0.55, (mouse.clientX - cx) * 0.0025)) : 0;
    const lookX = mouse.active ? Math.max(-0.35, Math.min(0.35, (mouse.clientY - cy) * 0.002)) : 0;

    robot.rotation.y += (lookY - robot.rotation.y) * 0.1;
    head.rotation.x += (lookX - head.rotation.x) * 0.12;

    if (isWalking) {
      robot.position.y = Math.abs(Math.sin(t * 10)) * 0.09;
      legL.rotation.x = Math.sin(t * 10) * 0.48;
      legR.rotation.x = -Math.sin(t * 10) * 0.48;
      armL.rotation.z = -0.35;
      armL.rotation.x = -Math.sin(t * 10) * 0.4;
      armR.rotation.z = 0.35;
      armR.rotation.x = Math.sin(t * 10) * 0.4;
    } else {
      robot.position.y = Math.sin(t * 2.2) * 0.045;
      legL.rotation.x *= 0.85;
      legR.rotation.x *= 0.85;
      armL.rotation.x *= 0.85;
      armR.rotation.x *= 0.85;
      // Left arm raised waving gently; right arm holds floating hologram
      armL.rotation.z = -2.2 + Math.sin(t * 4.2) * 0.24;
      armR.rotation.z = 1.15;
    }

    // Floating hologram bobbing
    holoCard.position.y = 0.16 + Math.sin(t * 3.0) * 0.045;
    holoCard.rotation.y = Math.sin(t * 1.6) * 0.18;

    // Blink happy eyes occasionally
    const blink = Math.sin(t * 1.3) > 0.975 ? 0.15 : 1.0;
    eyeL.scale.y = blink;
    eyeR.scale.y = blink;

    mRenderer.render(mScene, mCamera);
    requestAnimationFrame(animateRobot);
  };
  animateRobot();

  if (!reducedMotion) {
    setInterval(pickNewSpot, 8500);
  }

  window.addEventListener("resize", () => {
    const clamped = clampPos(posX, posY);
    posX = destX = clamped.x;
    posY = destY = clamped.y;
  });

  const setMascotOpen = (open) => {
    mascotPanel.hidden = !open;
    mascotDock.classList.toggle("is-open", open);
    mascotTrigger.setAttribute("aria-expanded", String(open));
    if (open) {
      destX = posX;
      destY = posY;
      updatePanelPlacement();
    }
  };

  mascotTrigger.addEventListener("pointerdown", (e) => {
    isDragging = true;
    movedDuringDrag = false;
    dragOffX = e.clientX - posX;
    dragOffY = e.clientY - posY;
    mascotTrigger.setPointerCapture(e.pointerId);
  });

  mascotTrigger.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const clamped = clampPos(e.clientX - dragOffX, e.clientY - dragOffY);
    if (Math.hypot(clamped.x - posX, clamped.y - posY) > 4) {
      movedDuringDrag = true;
    }
    posX = destX = clamped.x;
    posY = destY = clamped.y;
  });

  mascotTrigger.addEventListener("pointerup", () => {
    if (!isDragging) return;
    isDragging = false;
    if (!movedDuringDrag) {
      setMascotOpen(mascotPanel.hidden);
    }
  });

  mascotTrigger.addEventListener("pointercancel", () => {
    isDragging = false;
  });

  mascotClose?.addEventListener("click", () => setMascotOpen(false));

  mascotPanel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMascotOpen(false));
  });

  mascotPanel.querySelectorAll("[data-mascot-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.mascotAction;
      if (action === "cv") document.getElementById("download-cv")?.click();
      if (action === "email") document.getElementById("copy-email")?.click();
      setMascotOpen(false);
      if (action === "roam") pickNewSpot();
    });
  });
}
