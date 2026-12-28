/* VOIDSEC — epic 3D background entity
   Nebula particles, energy shield, orbit rings, click explosions,
   bot drone transformation. Emissive-driven, minimal lighting. */

import * as THREE from "three";

(function initBG3D() {
  "use strict";

  const canvas = document.getElementById("bg3d");
  if (!canvas) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  const MOBILE = window.innerWidth <= 768;
  const DPR = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 2);

  // ── Renderer / scene / camera ────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(DPR);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0a0a, 0.05);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0, 6.4);

  // ── Minimal lighting: ambient + one emissive-driven point ────
  scene.add(new THREE.AmbientLight(0x404050, 1.2));
  const accentLight = new THREE.PointLight(0xff7a1a, 50, 25);
  accentLight.position.set(3, 4, 4);
  scene.add(accentLight);

  // ── Materials ────────────────────────────────────────────────
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x161616,
    metalness: 0.85,
    roughness: 0.35,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0c0c0c,
    metalness: 0.7,
    roughness: 0.5,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x1a0d02,
    emissive: 0xff7a1a,
    emissiveIntensity: 2.5,
    metalness: 0.4,
    roughness: 0.4,
  });
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0xff7a1a,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ringMatCyan = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ringMatMagenta = new THREE.MeshBasicMaterial({
    color: 0xff00ff,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // ── The entity: bot with drone transformation ────────────────
  const bot = new THREE.Group();
  const headGroup = new THREE.Group();

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = bot) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // head
  add(new THREE.BoxGeometry(1.3, 0.9, 0.9), bodyMat, 0, 1.35, 0, headGroup);
  add(new THREE.BoxGeometry(1.02, 0.3, 0.06), accentMat, 0, 1.38, 0.46, headGroup);
  const eyeGeo = new THREE.BoxGeometry(0.14, 0.16, 0.08);
  const eyeL = add(eyeGeo, accentMat, -0.28, 1.38, 0.5, headGroup);
  const eyeR = add(eyeGeo, accentMat, 0.28, 1.38, 0.5, headGroup);
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), darkMat, 0, 2.15, 0, headGroup);
  const antTip = add(new THREE.SphereGeometry(0.09, 16, 16), accentMat, 0, 2.44, 0, headGroup);
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 12), darkMat, 0, 0.82, 0);
  add(new THREE.BoxGeometry(1.15, 1.05, 0.75), bodyMat, 0, 0.15, 0);
  add(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 24), accentMat, 0, 0.32, 0.4)
    .rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(0.35, 0.22, 0.6), darkMat, -0.78, 0.62, 0);
  add(new THREE.BoxGeometry(0.35, 0.22, 0.6), darkMat, 0.78, 0.62, 0);
  const armGeo = new THREE.CapsuleGeometry(0.11, 0.55, 6, 12);
  const armL = add(armGeo, bodyMat, -0.85, 0.15, 0);
  const armR = add(armGeo, bodyMat, 0.85, 0.15, 0);
  armL.rotation.z = 0.35;
  armR.rotation.z = -0.35;
  add(new THREE.SphereGeometry(0.13, 12, 12), accentMat, -1.05, -0.28, 0);
  add(new THREE.SphereGeometry(0.13, 12, 12), accentMat, 1.05, -0.28, 0);
  const ring = add(new THREE.TorusGeometry(0.62, 0.035, 12, 48), accentMat, 0, -0.85, 0);
  ring.rotation.x = Math.PI / 2;

  // Energy shield bubble (pulses with glow)
  const shield = add(new THREE.SphereGeometry(1.8, 32, 32), shieldMat, 0, 0.4, 0);
  shield.visible = false;

  // Orbit rings (epic halo)
  const orbit1 = add(new THREE.TorusGeometry(2.2, 0.015, 8, 64), ringMatCyan, 0, 0.4, 0);
  const orbit2 = add(new THREE.TorusGeometry(2.6, 0.015, 8, 64), ringMatMagenta, 0, 0.4, 0);
  orbit1.rotation.x = Math.PI / 2.3;
  orbit2.rotation.x = -Math.PI / 2.7;
  orbit1.rotation.y = 0.3;
  orbit2.rotation.y = -0.3;

  // Drone parts
  const wingGeo = new THREE.BoxGeometry(2.5, 0.05, 0.6);
  const wingL = add(wingGeo, accentMat, -1.8, 0, 0);
  const wingR = add(wingGeo, accentMat, 1.8, 0, 0);
  wingL.visible = false;
  wingR.visible = false;
  const thrusterGeo = new THREE.CylinderGeometry(0.15, 0.1, 0.4, 12);
  const thrusterL = add(thrusterGeo, accentMat, -1.8, -0.3, 0);
  const thrusterR = add(thrusterGeo, accentMat, 1.8, -0.3, 0);
  thrusterL.visible = false;
  thrusterR.visible = false;

  bot.add(headGroup);
  scene.add(bot);

  // ── Nebula particle field (multi-color, vertex-colored) ──────
  const COUNT = MOBILE ? 400 : 1200;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const colorPalette = [
    new THREE.Color(0xff7a1a), // orange
    new THREE.Color(0x00ffff), // cyan
    new THREE.Color(0xff00ff), // magenta
    new THREE.Color(0xffb020), // amber
  ];
  for (let i = 0; i < COUNT; i++) {
    const r = 3.5 + Math.random() * 10;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi) * 0.6 - 1;
    pos[i * 3 + 2] = -3 - Math.random() * 10;
    const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: MOBILE ? 0.04 : 0.06,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
      vertexColors: true,
    })
  );
  scene.add(particles);

  // ── Floating geometric shapes (multi-color) ─────────────────
  const shapeCount = MOBILE ? 25 : 60;
  const shapes = [];
  const shapeGeos = [
    new THREE.BoxGeometry(0.3, 0.3, 0.3),
    new THREE.OctahedronGeometry(0.25),
    new THREE.TetrahedronGeometry(0.28),
    new THREE.IcosahedronGeometry(0.22),
  ];
  const shapeColors = [0xff7a1a, 0x00ffff, 0xff00ff, 0xffb020];
  const shapeMats = shapeColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        metalness: 0.8,
        roughness: 0.3,
        transparent: true,
        opacity: 0.6,
        emissive: c,
        emissiveIntensity: 0.3,
      })
  );

  for (let i = 0; i < shapeCount; i++) {
    const geo = shapeGeos[Math.floor(Math.random() * shapeGeos.length)];
    const mat = shapeMats[Math.floor(Math.random() * shapeMats.length)];
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 16,
      (Math.random() - 0.5) * 12 - 2,
      -2 - Math.random() * 12
    );
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    mesh.userData = {
      speed: 0.2 + Math.random() * 0.5,
      rotSpeed: (Math.random() - 0.5) * 2,
      amp: 0.3 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    };
    scene.add(mesh);
    shapes.push(mesh);
  }

  // ── Explosion particle pool (click bursts) ───────────────────
  const EXPLOSION_COUNT = 200;
  const expGeo = new THREE.BufferGeometry();
  const expPos = new Float32Array(EXPLOSION_COUNT * 3);
  const expVel = new Float32Array(EXPLOSION_COUNT * 3);
  const expLife = new Float32Array(EXPLOSION_COUNT);
  const expColors = new Float32Array(EXPLOSION_COUNT * 3);
  expGeo.setAttribute("position", new THREE.BufferAttribute(expPos, 3));
  expGeo.setAttribute("color", new THREE.BufferAttribute(expColors, 3));
  const explosion = new THREE.Points(
    expGeo,
    new THREE.PointsMaterial({
      size: 0.08,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    })
  );
  explosion.visible = false;
  scene.add(explosion);

  function spawnExplosion(x, y, z) {
    const palette = [0xff7a1a, 0x00ffff, 0xff00ff, 0xffb020, 0xffffff];
    for (let i = 0; i < EXPLOSION_COUNT; i++) {
      expPos[i * 3] = x;
      expPos[i * 3 + 1] = y;
      expPos[i * 3 + 2] = z;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2 + Math.random() * 4;
      expVel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      expVel[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      expVel[i * 3 + 2] = Math.cos(phi) * speed;
      expLife[i] = 1;
      const c = palette[Math.floor(Math.random() * palette.length)];
      expColors[i * 3] = ((c >> 16) & 255) / 255;
      expColors[i * 3 + 1] = ((c >> 8) & 255) / 255;
      expColors[i * 3 + 2] = (c & 255) / 255;
    }
    explosion.visible = true;
  }

  // ── Scroll poses ─────────────────────────────────────────────
  const sectionSel = ["#top", "#about", "#stats", "#skills", "#work", "#contact"];
  const poses = [
    { x: 2.2, y: 0.4, z: 0, ry: 0.5, s: 1.0, cam: 6.8, glow: 1.2, ps: 1.2, drone: 0.0, shield: 0.3 },  // hero
    { x: -2.0, y: 0.2, z: -0.5, ry: -0.8, s: 0.95, cam: 7.0, glow: 1.3, ps: 1.4, drone: 0.2, shield: 0.5 }, // about
    { x: 0.0, y: 0.7, z: -1.2, ry: Math.PI * 0.5, s: 1.15, cam: 6.5, glow: 1.8, ps: 2.0, drone: 0.4, shield: 0.7 }, // stats
    { x: 0.0, y: 1.2, z: -1.5, ry: Math.PI, s: 0.85, cam: 6.3, glow: 1.6, ps: 1.8, drone: 0.6, shield: 0.8 }, // skills
    { x: 0.0, y: 0.1, z: -0.8, ry: Math.PI * 2, s: 1.35, cam: 5.0, glow: 2.2, ps: 2.5, drone: 1.0, shield: 1.0 }, // work: drone mode + shield
    { x: 0.0, y: -0.3, z: -0.4, ry: Math.PI * 2 + 0.5, s: 0.8, cam: 7.6, glow: 1.0, ps: 1.0, drone: 0.3, shield: 0.2 }, // contact
  ];
  const accentStops = [0xff7a1a, 0xffb020, 0xff00ff, 0x00ffff, 0xff7a1a, 0xff00ff];

  const keys = [];
  function buildKeys() {
    keys.length = 0;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    sectionSel.forEach((sel, i) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const center = rect.top + window.scrollY + rect.height / 2;
      keys.push({ p: Math.min(0.999, Math.max(0.001, center / Math.max(1, max))), pose: poses[i], accent: accentStops[i] });
    });
    keys.sort((a, b) => a.p - b.p);
  }
  buildKeys();
  window.addEventListener("resize", buildKeys);
  window.addEventListener("load", buildKeys);
  if (window.ScrollTrigger && window.ScrollTrigger.addEventListener) {
    window.ScrollTrigger.addEventListener("refresh", buildKeys);
  }

  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpAngle = (a, b, t) => {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  };

  function samplePose(p) {
    if (!keys.length) return poses[0];
    if (p <= keys[0].p) return { ...keys[0].pose, accent: keys[0].accent };
    if (p >= keys[keys.length - 1].p) return { ...keys[keys.length - 1].pose, accent: keys[keys.length - 1].accent };
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1].p < p) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const t = ease((p - a.p) / Math.max(0.0001, b.p - a.p));
    return {
      x: lerp(a.pose.x, b.pose.x, t),
      y: lerp(a.pose.y, b.pose.y, t),
      z: lerp(a.pose.z, b.pose.z, t),
      ry: lerpAngle(a.pose.ry, b.pose.ry, t),
      s: lerp(a.pose.s, b.pose.s, t),
      cam: lerp(a.pose.cam, b.pose.cam, t),
      glow: lerp(a.pose.glow, b.pose.glow, t),
      ps: lerp(a.pose.ps, b.pose.ps, t),
      drone: lerp(a.pose.drone, b.pose.drone, t),
      shield: lerp(a.pose.shield, b.pose.shield, t),
      accent: lerp(a.accent, b.accent, t) | 0,
    };
  }

  // ── Input / scroll state ─────────────────────────────────────
  let scrollP = 0;
  let vel = 0;
  let lastY = window.scrollY;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let clickAnim = 0;

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      scrollP = max > 0 ? y / max : 0;
      vel = y - lastY;
      lastY = y;
    },
    { passive: true }
  );

  window.addEventListener("mousemove", (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  canvas.addEventListener("click", () => {
    clickAnim = 1;
    spawnExplosion(bot.position.x, bot.position.y + 0.5, bot.position.z);
  });

  // ── Background scan line ─────────────────────────────────────
  const scanLine = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 0.3),
    new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
    })
  );
  scanLine.position.z = -5;
  scene.add(scanLine);

  let scanY = -4;
  let scanActive = false;
  let scanNext = 3 + Math.random() * 4;

  // ── Idle animation state ─────────────────────────────────────
  let lastFrame = performance.now();
  let spin = 0;
  let nextBlink = 2 + Math.random() * 3;
  let blinkT = 0;
  let droneMode = 0;
  const cur = { ...poses[0] };
  const tmpColor = new THREE.Color();
  const bgBase = new THREE.Color(0x0a0a0a);

  function tick() {
    const now = performance.now();
    const t = now / 1000;
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    spin += vel * 0.0005;
    vel *= 0.9;

    const target = samplePose(scrollP);
    const k = 1 - Math.pow(0.0012, dt);
    for (const key of ["x", "y", "z", "s", "cam", "glow", "ps", "drone", "shield"]) {
      cur[key] = lerp(cur[key], target[key], k);
    }
    cur.ry = lerpAngle(cur.ry, target.ry + spin, k);
    tmpColor.setHex(target.accent);
    accentMat.emissive.lerp(tmpColor, k);
    accentMat.emissiveIntensity = lerp(
      accentMat.emissiveIntensity,
      2.2 + cur.glow * 1.2 + cur.drone * 0.8 + clickAnim * 2,
      k
    );
    accentLight.color.lerp(tmpColor, k * 0.5);

    // Shield material color follows accent
    shieldMat.color.lerp(tmpColor, k * 0.3);
    shieldMat.opacity = 0.05 + cur.shield * 0.08 + clickAnim * 0.15;

    mouse.x = lerp(mouse.x, mouse.tx, 0.04);
    mouse.y = lerp(mouse.y, mouse.ty, 0.04);

    bot.position.set(
      cur.x + mouse.x * 0.3,
      cur.y + Math.sin(t * 1.4) * 0.14 + mouse.y * -0.12,
      cur.z
    );
    bot.rotation.y = cur.ry + mouse.x * 0.4;
    bot.rotation.z = Math.sin(t * 0.9) * 0.05 + mouse.x * 0.05;
    const sc = cur.s * (MOBILE ? 0.72 : 1);
    bot.scale.setScalar(sc);

    // shield pulse
    shield.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
    shield.rotation.y = t * 0.5;
    shield.rotation.z = t * 0.3;

    // orbit rings spin
    orbit1.rotation.z = t * 0.8;
    orbit2.rotation.z = -t * 0.6;
    orbit1.rotation.x = Math.PI / 2.3 + Math.sin(t * 0.3) * 0.2;
    orbit2.rotation.x = -Math.PI / 2.7 + Math.cos(t * 0.3) * 0.2;

    // drone transformation
    droneMode = lerp(droneMode, cur.drone, k * 0.5);
    if (droneMode > 0.01) {
      wingL.visible = true;
      wingR.visible = true;
      thrusterL.visible = true;
      thrusterR.visible = true;
      const ds = droneMode;
      wingL.scale.setScalar(ds);
      wingR.scale.setScalar(ds);
      thrusterL.scale.setScalar(ds);
      thrusterR.scale.setScalar(ds);
      wingL.rotation.z = Math.sin(t * 4) * 0.25 * droneMode;
      wingR.rotation.z = -Math.sin(t * 4) * 0.25 * droneMode;
      armL.rotation.x = -Math.PI * 0.5 * droneMode;
      armR.rotation.x = Math.PI * 0.5 * droneMode;
    } else {
      wingL.visible = false;
      wingR.visible = false;
      thrusterL.visible = false;
      thrusterR.visible = false;
    }

    // limbs / head life
    headGroup.rotation.y = Math.sin(t * 0.7) * 0.18;
    headGroup.rotation.x = Math.sin(t * 1.1) * 0.06;
    armL.rotation.x += Math.sin(t * 1.6) * 0.1 * (1 - droneMode);
    armR.rotation.x -= Math.sin(t * 1.6) * 0.1 * (1 - droneMode);
    ring.rotation.z = t * 1.5;
    antTip.scale.setScalar(1 + Math.sin(t * 3) * 0.2);

    // blink
    nextBlink -= dt;
    if (nextBlink <= 0 && blinkT <= 0) {
      blinkT = 0.14;
      nextBlink = 2 + Math.random() * 4;
    }
    if (blinkT > 0) {
      blinkT -= dt;
      const b = Math.max(0.08, Math.abs(Math.sin((blinkT / 0.14) * Math.PI)));
      eyeL.scale.y = b;
      eyeR.scale.y = b;
    } else {
      eyeL.scale.y = 1;
      eyeR.scale.y = 1;
    }

    // particles drift + color rotation
    particles.rotation.y = t * 0.02 * cur.ps + spin * 0.3;
    particles.rotation.x = Math.sin(t * 0.08) * 0.1;

    // shapes drift (multi-color)
    shapes.forEach((mesh) => {
      mesh.rotation.x += mesh.userData.rotSpeed * dt;
      mesh.rotation.y += mesh.userData.rotSpeed * 0.7 * dt;
      mesh.position.y += Math.sin(t * mesh.userData.speed + mesh.userData.phase) * mesh.userData.amp * dt;
      mesh.position.x += Math.cos(t * mesh.userData.speed * 0.5 + mesh.userData.phase) * mesh.userData.amp * dt * 0.3;
    });

    // explosion particles update
    if (explosion.visible) {
      const ePos = expGeo.attributes.position.array;
      let alive = false;
      for (let i = 0; i < EXPLOSION_COUNT; i++) {
        if (expLife[i] <= 0) continue;
        alive = true;
        expLife[i] -= dt * 2;
        ePos[i * 3] += expVel[i * 3] * dt;
        ePos[i * 3 + 1] += expVel[i * 3 + 1] * dt;
        ePos[i * 3 + 2] += expVel[i * 3 + 2] * dt;
        expVel[i * 3 + 1] -= 3 * dt; // gravity
        if (expLife[i] <= 0) {
          ePos[i * 3] = 0;
          ePos[i * 3 + 1] = -100;
          ePos[i * 3 + 2] = 0;
        }
      }
      expGeo.attributes.position.needsUpdate = true;
      if (!alive) explosion.visible = false;
    }

    // scan line (cyan now)
    scanNext -= dt;
    if (scanNext <= 0 && !scanActive) {
      scanActive = true;
      scanY = -4;
    }
    if (scanActive) {
      scanY += 4 * dt;
      scanLine.position.y = scanY;
      scanLine.material.opacity = Math.max(0, 0.5 - Math.abs(scanY) * 0.12);
      if (scanY > 4) {
        scanActive = false;
        scanLine.material.opacity = 0;
        scanNext = 4 + Math.random() * 5;
      }
    }

    // click animation
    if (clickAnim > 0) {
      clickAnim -= dt * 2;
      if (clickAnim < 0) clickAnim = 0;
      const k = Math.max(0, clickAnim);
      bot.rotation.y += k * 0.6;
      bot.scale.setScalar(sc * (1 + k * 0.25));
    }

    // background color pulse with multi-hue shifts
    const pulse = Math.sin(t * 0.8) * 0.025;
    const hue = (t * 0.1 + scrollP * 0.3) % 1;
    const bgColor = new THREE.Color().setHSL(hue * 0.1 + 0.05, 0.3, 0.04 + pulse);
    renderer.setClearColor(bgColor, 0);

    camera.position.z = lerp(camera.position.z, cur.cam, k);
    camera.position.x = mouse.x * 0.5;
    camera.position.y = -mouse.y * 0.3;
    camera.lookAt(bot.position.x * 0.4, bot.position.y * 0.4, 0);

    renderer.render(scene, camera);
  }

  let raf = null;
  function loop() {
    raf = requestAnimationFrame(loop);
    tick();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = null;
    } else if (!raf) {
      lastFrame = performance.now();
      loop();
    }
  });

  loop();
})();
