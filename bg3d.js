/* VOIDSEC — humanoid robot → satellite 3D background
   Human-like robot that transforms into a satellite on scroll.
   Metallic body, glowing eyes, smooth transformation.
   Pure Three.js, no assets, no interactivity. */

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
  scene.fog = new THREE.FogExp2(0x0a0a0a, 0.055);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0, 6.4);

  // ── Lights ───────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x333340, 1.4));
  const keyLight = new THREE.PointLight(0xff7a1a, 60, 20);
  keyLight.position.set(3, 4, 4);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0xffb020, 30, 15);
  rimLight.position.set(-4, 1, -2);
  scene.add(rimLight);

  // ── Materials ────────────────────────────────────────────────
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x2a2a2e,
    metalness: 0.9,
    roughness: 0.3,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1e,
    metalness: 0.8,
    roughness: 0.4,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0x4a4a4e,
    metalness: 1.0,
    roughness: 0.1,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x1a0d02,
    emissive: 0xff7a1a,
    emissiveIntensity: 2.5,
    metalness: 0.3,
    roughness: 0.5,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x1a0d02,
    emissive: 0xff7a1a,
    emissiveIntensity: 2.0,
    metalness: 0.5,
    roughness: 0.4,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x1a0d02,
    emissive: 0xff7a1a,
    emissiveIntensity: 2.2,
    metalness: 0.4,
    roughness: 0.4,
  });

  // ── Humanoid Robot ──────────────────────────────────────────
  const robot = new THREE.Group();
  const headGroup = new THREE.Group();

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = robot) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // ── Body (humanoid proportions) ─────────────────────────────
  // Torso (smooth, human-like)
  add(new THREE.CapsuleGeometry(0.35, 0.7, 8, 16), metalMat, 0, 1.2, 0);
  // Chest plate (subtle)
  const chest = add(new THREE.BoxGeometry(0.5, 0.4, 0.1), chromeMat, 0, 1.4, 0.3);
  chest.rotation.x = 0.1;
  // Exposed core (glowing)
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), coreMat, 0, 1.4, 0.38)
    .rotation.x = Math.PI / 2;

  // Shoulders (smooth, not spiky)
  const shoulderGeo = new THREE.SphereGeometry(0.15, 16, 16);
  add(shoulderGeo, darkMetalMat, -0.45, 1.6, 0);
  add(shoulderGeo, darkMetalMat, 0.45, 1.6, 0);

  // Arms (human-like, segmented)
  const upperArmGeo = new THREE.CapsuleGeometry(0.07, 0.4, 6, 12);
  const forearmGeo = new THREE.CapsuleGeometry(0.06, 0.35, 6, 12);
  const handGeo = new THREE.SphereGeometry(0.08, 12, 12);

  const armL = new THREE.Group();
  armL.position.set(-0.55, 1.5, 0);
  const upperArmL = new THREE.Mesh(upperArmGeo, metalMat);
  upperArmL.position.y = -0.2;
  armL.add(upperArmL);
  const forearmL = new THREE.Mesh(forearmGeo, darkMetalMat);
  forearmL.position.y = -0.5;
  armL.add(forearmL);
  const handL = new THREE.Mesh(handGeo, chromeMat);
  handL.position.y = -0.75;
  armL.add(handL);
  robot.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.55, 1.5, 0);
  const upperArmR = new THREE.Mesh(upperArmGeo, metalMat);
  upperArmR.position.y = -0.2;
  armR.add(upperArmR);
  const forearmR = new THREE.Mesh(forearmGeo, darkMetalMat);
  forearmR.position.y = -0.5;
  armR.add(forearmR);
  const handR = new THREE.Mesh(handGeo, chromeMat);
  handR.position.y = -0.75;
  armR.add(handR);
  robot.add(armR);

  // Legs (human-like)
  const thighGeo = new THREE.CapsuleGeometry(0.1, 0.4, 6, 12);
  const shinGeo = new THREE.CapsuleGeometry(0.08, 0.35, 6, 12);
  const footGeo = new THREE.BoxGeometry(0.18, 0.1, 0.3);

  const legL = new THREE.Group();
  legL.position.set(-0.2, 0.6, 0);
  const thighL = new THREE.Mesh(thighGeo, metalMat);
  thighL.position.y = -0.2;
  legL.add(thighL);
  const shinL = new THREE.Mesh(shinGeo, darkMetalMat);
  shinL.position.y = -0.5;
  legL.add(shinL);
  const footL = new THREE.Mesh(footGeo, chromeMat);
  footL.position.set(0, -0.75, 0.05);
  legL.add(footL);
  robot.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.2, 0.6, 0);
  const thighR = new THREE.Mesh(thighGeo, metalMat);
  thighR.position.y = -0.2;
  legR.add(thighR);
  const shinR = new THREE.Mesh(shinGeo, darkMetalMat);
  shinR.position.y = -0.5;
  legR.add(shinR);
  const footR = new THREE.Mesh(footGeo, chromeMat);
  footR.position.set(0, -0.75, 0.05);
  legR.add(footR);
  robot.add(legR);

  // ── Head (human-like) ────────────────────────────────────────
  headGroup.position.set(0, 2.2, 0);
  robot.add(headGroup);

  // Skull (smooth, human-like)
  add(new THREE.SphereGeometry(0.4, 32, 32), metalMat, 0, 0, 0, headGroup);
  // Face plate (subtle)
  add(new THREE.SphereGeometry(0.35, 32, 16, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.4), darkMetalMat, 0, -0.05, 0.1, headGroup);

  // Eyes (glowing, human-like)
  const eyeGeo = new THREE.SphereGeometry(0.06, 12, 12);
  add(eyeGeo, eyeMat, -0.15, 0.05, 0.35, headGroup);
  add(eyeGeo, eyeMat, 0.15, 0.05, 0.35, headGroup);

  // Eyebrows (subtle)
  const browGeo = new THREE.BoxGeometry(0.12, 0.02, 0.03);
  add(browGeo, darkMetalMat, -0.15, 0.15, 0.33, headGroup);
  add(browGeo, darkMetalMat, 0.15, 0.15, 0.33, headGroup);

  // Nose (small)
  add(new THREE.SphereGeometry(0.02, 8, 8), chromeMat, 0, -0.05, 0.38, headGroup);

  // Mouth (thin line)
  add(new THREE.BoxGeometry(0.08, 0.01, 0.02), darkMetalMat, 0, -0.15, 0.36, headGroup);

  // Hair (sleek, robot-style)
  const hairGeo = new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.4);
  const hair = add(hairGeo, darkMetalMat, 0, 0.15, -0.05, headGroup);
  hair.scale.set(1, 0.8, 1);

  // ── Satellite parts (hidden until transformation) ───────────
  // Solar panels
  const panelGeo = new THREE.BoxGeometry(3.0, 0.02, 1.0);
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x1a3a5c,
    metalness: 0.9,
    roughness: 0.2,
    emissive: 0x0066cc,
    emissiveIntensity: 0.5,
  });
  const panelL = add(panelGeo, panelMat, -1.8, 0, 0);
  const panelR = add(panelGeo, panelMat, 1.8, 0, 0);
  panelL.visible = false;
  panelR.visible = false;

  // Satellite body
  const satBody = add(new THREE.CylinderGeometry(0.3, 0.3, 1.5, 16), darkMetalMat, 0, 0, 0);
  satBody.rotation.z = Math.PI / 2;
  satBody.visible = false;

  // Dish (communication antenna)
  const dishGroup = new THREE.Group();
  dishGroup.position.set(0, 0.5, 0.6);
  const dishGeo = new THREE.SphereGeometry(0.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0x888888,
    metalness: 0.95,
    roughness: 0.1,
    side: THREE.DoubleSide,
  });
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.rotation.x = Math.PI / 2;
  dishGroup.add(dish);
  const dishArm = add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), darkMetalMat, 0, 0.4, 0.2, dishGroup);
  dishGroup.visible = false;
  robot.add(dishGroup);

  // Antenna mast
  const mast = add(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 8), darkMetalMat, 0, 1.3, -0.4);
  const mastTip = add(new THREE.SphereGeometry(0.05, 12, 12), accentMat, 0, 1.8, -0.4);
  mast.visible = false;
  mastTip.visible = false;

  // ── Add to scene ────────────────────────────────────────────
  scene.add(robot);

  // ── Particle field ───────────────────────────────────────────
  const COUNT = MOBILE ? 350 : 900;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const r = 3.5 + Math.random() * 7;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi) * 0.7;
    pos[i * 3 + 2] = -2 - Math.random() * 8;
    seed[i] = Math.random() * Math.PI * 2;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0xff8a3d,
      size: MOBILE ? 0.035 : 0.05,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  scene.add(particles);

  // ── Floating geometric shapes ───────────────────────────────
  const shapeCount = MOBILE ? 20 : 45;
  const shapes = [];
  const shapeGeos = [
    new THREE.BoxGeometry(0.25, 0.25, 0.25),
    new THREE.OctahedronGeometry(0.2),
    new THREE.TetrahedronGeometry(0.22),
  ];
  const shapeMat = new THREE.MeshStandardMaterial({
    color: 0xff7a1a,
    metalness: 0.7,
    roughness: 0.4,
    transparent: true,
    opacity: 0.5,
  });

  for (let i = 0; i < shapeCount; i++) {
    const geo = shapeGeos[Math.floor(Math.random() * shapeGeos.length)];
    const mesh = new THREE.Mesh(geo, shapeMat);
    mesh.position.set(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 10 - 2,
      -2 - Math.random() * 10
    );
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    mesh.userData = {
      speed: 0.2 + Math.random() * 0.4,
      rotSpeed: (Math.random() - 0.5) * 1.5,
      amp: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    };
    scene.add(mesh);
    shapes.push(mesh);
  }

  // ── Scroll poses ─────────────────────────────────────────────
  const sectionSel = ["#top", "#about", "#stats", "#skills", "#work", "#contact"];
  const poses = [
    { x: 1.85, y: 0.35, z: 0, ry: 0.55, s: 1.0, cam: 6.6, glow: 1.0, ps: 1.0, drone: 0.0 },  // hero: robot mode
    { x: -1.9, y: 0.1, z: -0.5, ry: -0.9, s: 0.95, cam: 6.8, glow: 1.1, ps: 1.2, drone: 0.3 }, // about: partial transform
    { x: 0.0, y: 0.6, z: -1.2, ry: Math.PI * 0.5, s: 1.1, cam: 6.3, glow: 1.6, ps: 1.8, drone: 0.6 }, // stats: transforming
    { x: 0.0, y: 1.1, z: -1.5, ry: Math.PI, s: 0.85, cam: 6.2, glow: 1.4, ps: 1.6, drone: 0.8 }, // skills: mostly satellite
    { x: 0.0, y: 0.3, z: -0.8, ry: Math.PI * 2, s: 1.3, cam: 4.9, glow: 1.8, ps: 2.2, drone: 1.0 }, // work: full satellite mode
    { x: 0.0, y: -0.35, z: -0.4, ry: Math.PI * 2 + 0.5, s: 0.8, cam: 7.4, glow: 0.9, ps: 0.8, drone: 0.5 }, // contact: partial
  ];
  const accentStops = [0xff7a1a, 0xffb020, 0xff7a1a, 0xff5a1a, 0xff7a1a, 0xffb020];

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
      accent: lerp(a.accent, b.accent, t) | 0,
    };
  }

  // ── Background scan line ─────────────────────────────────────
  const scanLine = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 0.3),
    new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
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
  });

  // ── Idle animation state ─────────────────────────────────────
  let lastFrame = performance.now();
  let spin = 0;
  let droneMode = 0;
  const cur = { ...poses[0] };
  const tmpColor = new THREE.Color();
  const bgBase = new THREE.Color(0x0a0a0a);

  function tick() {
    const now = performance.now();
    const t = now / 1000;
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    // scroll velocity → extra spin, decays
    spin += vel * 0.00035;
    vel *= 0.9;

    const target = samplePose(scrollP);
    const k = 1 - Math.pow(0.0015, dt);
    for (const key of ["x", "y", "z", "s", "cam", "glow", "ps"]) {
      cur[key] = lerp(cur[key], target[key], k);
    }
    cur.ry = lerpAngle(cur.ry, target.ry + spin, k);
    droneMode = lerp(droneMode, target.drone, k * 0.5);
    tmpColor.setHex(target.accent);
    eyeMat.emissive.lerp(tmpColor, k);
    eyeMat.emissiveIntensity = lerp(eyeMat.emissiveIntensity, 2.0 + cur.glow * 1.2 + droneMode * 0.8 + clickAnim * 3, k);
    coreMat.emissive.lerp(tmpColor, k);
    coreMat.emissiveIntensity = lerp(coreMat.emissiveIntensity, 1.8 + cur.glow * 1.0 + droneMode * 0.6 + clickAnim * 2, k);
    accentMat.emissive.lerp(tmpColor, k);
    accentMat.emissiveIntensity = lerp(accentMat.emissiveIntensity, 1.6 + cur.glow * 0.9 + droneMode * 0.5 + clickAnim * 2, k);
    keyLight.color.lerp(tmpColor, k * 0.5);
    rimLight.color.lerp(tmpColor, k * 0.3);

    // mouse parallax
    mouse.x = lerp(mouse.x, mouse.tx, 0.04);
    mouse.y = lerp(mouse.y, mouse.ty, 0.04);

    // idle motion
    robot.position.set(
      cur.x + mouse.x * 0.25,
      cur.y + Math.sin(t * 1.3) * 0.12 + mouse.y * -0.1,
      cur.z
    );
    robot.rotation.y = cur.ry + mouse.x * 0.35;
    robot.rotation.z = Math.sin(t * 0.8) * 0.04 + mouse.x * 0.05;
    const sc = cur.s * (MOBILE ? 0.72 : 1);
    robot.scale.setScalar(sc);

    // head idle motion (human-like)
    headGroup.rotation.y = Math.sin(t * 0.6) * 0.2;
    headGroup.rotation.x = Math.sin(t * 1.0) * 0.06;

    // arm idle motion (human-like)
    armL.rotation.x = Math.sin(t * 1.4) * 0.2 * (1 - droneMode);
    armR.rotation.x = -Math.sin(t * 1.4) * 0.2 * (1 - droneMode);

    // satellite transformation
    if (droneMode > 0.01) {
      panelL.visible = true;
      panelR.visible = true;
      satBody.visible = true;
      dishGroup.visible = true;
      mast.visible = true;
      mastTip.visible = true;

      const ds = droneMode;
      panelL.scale.setScalar(ds);
      panelR.scale.setScalar(ds);
      satBody.scale.setScalar(ds);
      dishGroup.scale.setScalar(ds);
      mast.scale.setScalar(ds);
      mastTip.scale.setScalar(ds);

      panelL.rotation.z = Math.sin(t * 2) * 0.1 * droneMode;
      panelR.rotation.z = -Math.sin(t * 2) * 0.1 * droneMode;
      dishGroup.rotation.y = t * 0.5;
      mastTip.scale.setScalar(ds * (1 + Math.sin(t * 4) * 0.3));

      // Arms fold inward
      armL.rotation.x = -Math.PI * 0.5 * droneMode;
      armR.rotation.x = Math.PI * 0.5 * droneMode;
    } else {
      panelL.visible = false;
      panelR.visible = false;
      satBody.visible = false;
      dishGroup.visible = false;
      mast.visible = false;
      mastTip.visible = false;
    }

    // particles drift
    particles.rotation.y = t * 0.03 * cur.ps + spin * 0.4;
    particles.rotation.x = Math.sin(t * 0.11) * 0.08;

    // floating shapes
    shapes.forEach((mesh) => {
      mesh.rotation.x += mesh.userData.rotSpeed * dt;
      mesh.rotation.y += mesh.userData.rotSpeed * 0.7 * dt;
      mesh.position.y += Math.sin(t * mesh.userData.speed + mesh.userData.phase) * mesh.userData.amp * dt;
    });

    // scan line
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
      robot.rotation.y += k * 0.5;
      robot.scale.setScalar(sc * (1 + k * 0.2));
    }

    // background color pulse
    const pulse = Math.sin(t * 0.8) * 0.02;
    const baseR = 10 + ((cur.accent >> 16) & 255) * 0.008;
    const baseG = 10 + pulse * 3;
    const baseB = 10 + pulse * 3;
    renderer.setClearColor(new THREE.Color(baseR / 255, baseG / 255, baseB / 255), 0);

    camera.position.z = lerp(camera.position.z, cur.cam, k);
    camera.position.x = mouse.x * 0.4;
    camera.position.y = -mouse.y * 0.25;
    camera.lookAt(robot.position.x * 0.4, robot.position.y * 0.4, 0);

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
