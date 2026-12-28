/* VOIDSEC — chibi anime 3D background character
   Stylized anime character built from primitives.
   Big head, large eyes, hair, simple body. Scroll-driven poses.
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
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xffd4b8,
    metalness: 0.1,
    roughness: 0.8,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    metalness: 0.6,
    roughness: 0.4,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    emissive: 0xff7a1a,
    emissiveIntensity: 1.5,
    metalness: 0.3,
    roughness: 0.5,
  });
  const pupilMat = new THREE.MeshBasicMaterial({
    color: 0x0a0a0a,
  });
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    metalness: 0.7,
    roughness: 0.5,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x1a0d02,
    emissive: 0xff7a1a,
    emissiveIntensity: 2.2,
    metalness: 0.4,
    roughness: 0.4,
  });

  // ── Chibi Anime Character ───────────────────────────────────
  const character = new THREE.Group();
  const headGroup = new THREE.Group();

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = character) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // ── Body (small, chibi proportions) ─────────────────────────
  // Torso
  add(new THREE.CapsuleGeometry(0.45, 0.6, 8, 16), bodyMat, 0, 0.8, 0);
  // Legs (short)
  const legGeo = new THREE.CapsuleGeometry(0.12, 0.3, 6, 12);
  add(legGeo, bodyMat, -0.2, 0.2, 0);
  add(legGeo, bodyMat, 0.2, 0.2, 0);
  // Shoes
  const shoeGeo = new THREE.BoxGeometry(0.25, 0.15, 0.4);
  add(shoeGeo, darkMatSafe(), -0.2, 0.05, 0.1);
  add(shoeGeo, darkMatSafe(), 0.2, 0.05, 0.1);

  function darkMatSafe() {
    return new THREE.MeshStandardMaterial({ color: 0x0c0c0c, metalness: 0.6, roughness: 0.6 });
  }

  // Arms (thin, hanging)
  const armGeo = new THREE.CapsuleGeometry(0.08, 0.4, 6, 12);
  const armL = add(armGeo, bodyMat, -0.55, 0.9, 0);
  const armR = add(armGeo, bodyMat, 0.55, 0.9, 0);
  armL.rotation.z = 0.3;
  armR.rotation.z = -0.3;
  // Hands
  add(new THREE.SphereGeometry(0.1, 12, 12), skinMat, -0.7, 0.6, 0);
  add(new THREE.SphereGeometry(0.1, 12, 12), skinMat, 0.7, 0.6, 0);

  // ── Head (large, chibi) ─────────────────────────────────────
  headGroup.position.set(0, 1.6, 0);
  character.add(headGroup);

  // Face base (skin)
  add(new THREE.SphereGeometry(0.7, 32, 32), skinMat, 0, 0, 0, headGroup);

  // Hair (top and sides)
  const hairTop = add(new THREE.SphereGeometry(0.72, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat, 0, 0.1, -0.05, headGroup);
  hairTop.scale.set(1, 0.9, 1);
  // Hair bangs (front)
  const bangs = add(new THREE.SphereGeometry(0.65, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.3), hairMat, 0, 0.25, 0.15, headGroup);
  bangs.scale.set(1, 0.7, 0.8);
  // Side hair
  const sideHairL = add(new THREE.BoxGeometry(0.15, 0.6, 0.5), hairMat, -0.6, 0, 0.1, headGroup);
  const sideHairR = add(new THREE.BoxGeometry(0.15, 0.6, 0.5), hairMat, 0.6, 0, 0.1, headGroup);
  sideHairL.rotation.z = 0.2;
  sideHairR.rotation.z = -0.2;

  // ── Face features ───────────────────────────────────────────
  // Eyes (large, anime-style)
  const eyeWhiteGeo = new THREE.SphereGeometry(0.18, 16, 16);
  const eyeL = add(eyeWhiteGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 }), -0.25, 0.05, 0.55, headGroup);
  const eyeR = add(eyeWhiteGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 }), 0.25, 0.05, 0.55, headGroup);
  eyeL.scale.set(1, 1.3, 0.5);
  eyeR.scale.set(1, 1.3, 0.5);

  // Pupils (large, colored)
  const pupilGeo = new THREE.SphereGeometry(0.12, 16, 16);
  const pupilL = add(pupilGeo, eyeMat, -0.25, 0.05, 0.65, headGroup);
  const pupilR = add(pupilGeo, eyeMat, 0.25, 0.05, 0.65, headGroup);
  pupilL.scale.set(1, 1.2, 0.6);
  pupilR.scale.set(1, 1.2, 0.6);

  // Eyelashes (upper)
  const lashGeo = new THREE.BoxGeometry(0.2, 0.03, 0.05);
  const lashMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
  add(lashGeo, lashMat, -0.25, 0.2, 0.6, headGroup);
  add(lashGeo, lashMat, 0.25, 0.2, 0.6, headGroup);

  // Eyebrows
  const browGeo = new THREE.BoxGeometry(0.2, 0.04, 0.05);
  const browMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
  const browL = add(browGeo, browMat, -0.25, 0.3, 0.55, headGroup);
  const browR = add(browGeo, browMat, 0.25, 0.3, 0.55, headGroup);
  browL.rotation.z = -0.1;
  browR.rotation.z = 0.1;

  // Nose (small)
  add(new THREE.SphereGeometry(0.04, 8, 8), skinMat, 0, -0.1, 0.65, headGroup);

  // Mouth (small smile)
  const mouth = add(new THREE.TorusGeometry(0.08, 0.015, 8, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0x8a4a3a }), 0, -0.25, 0.6, headGroup);
  mouth.rotation.x = Math.PI;
  mouth.rotation.z = Math.PI;

  // Blush (optional)
  const blushGeo = new THREE.SphereGeometry(0.08, 8, 8);
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xffb6c1, transparent: true, opacity: 0.4 });
  add(blushGeo, blushMat, -0.4, -0.1, 0.5, headGroup);
  add(blushGeo, blushMat, 0.4, -0.1, 0.5, headGroup);

  // ── Accessories ─────────────────────────────────────────────
  // Headphones (tech vibe)
  const headphoneBand = add(new THREE.TorusGeometry(0.65, 0.05, 8, 32, Math.PI), accentMat, 0, 0.2, 0, headGroup);
  headphoneBand.rotation.x = Math.PI / 2;
  const earL = add(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 16), accentMat, -0.65, 0, 0, headGroup);
  const earR = add(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 16), accentMat, 0.65, 0, 0, headGroup);
  earL.rotation.z = Math.PI / 2;
  earR.rotation.z = Math.PI / 2;

  // ── Add to scene ────────────────────────────────────────────
  scene.add(character);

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
    { x: 1.85, y: 0.35, z: 0, ry: 0.55, s: 1.0, cam: 6.6, glow: 1.0, ps: 1.0 },  // hero: right side
    { x: -1.9, y: 0.1, z: -0.5, ry: -0.9, s: 0.95, cam: 6.8, glow: 1.1, ps: 1.2 }, // about: left, turned
    { x: 0.0, y: 0.6, z: -1.2, ry: Math.PI * 0.5, s: 1.1, cam: 6.3, glow: 1.6, ps: 1.8 }, // stats: center
    { x: 0.0, y: 1.1, z: -1.5, ry: Math.PI, s: 0.85, cam: 6.2, glow: 1.4, ps: 1.6 }, // skills: back turned
    { x: 0.0, y: 0.0, z: -0.8, ry: Math.PI * 2, s: 1.3, cam: 4.9, glow: 1.8, ps: 2.2 }, // work: zoom in
    { x: 0.0, y: -0.35, z: -0.4, ry: Math.PI * 2 + 0.5, s: 0.8, cam: 7.4, glow: 0.9, ps: 0.8 }, // contact: small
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
  let nextBlink = 2 + Math.random() * 3;
  let blinkT = 0;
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
    tmpColor.setHex(target.accent);
    accentMat.emissive.lerp(tmpColor, k);
    accentMat.emissiveIntensity = lerp(accentMat.emissiveIntensity, 1.6 + cur.glow * 0.9 + clickAnim * 2, k);
    keyLight.color.lerp(tmpColor, k * 0.5);
    rimLight.color.lerp(tmpColor, k * 0.3);

    // mouse parallax
    mouse.x = lerp(mouse.x, mouse.tx, 0.04);
    mouse.y = lerp(mouse.y, mouse.ty, 0.04);

    // idle motion
    character.position.set(
      cur.x + mouse.x * 0.25,
      cur.y + Math.sin(t * 1.4) * 0.14 + mouse.y * -0.12,
      cur.z
    );
    character.rotation.y = cur.ry + mouse.x * 0.35;
    character.rotation.z = Math.sin(t * 0.9) * 0.05 + mouse.x * 0.05;
    const sc = cur.s * (MOBILE ? 0.72 : 1);
    character.scale.setScalar(sc);

    // head idle motion
    headGroup.rotation.y = Math.sin(t * 0.7) * 0.18;
    headGroup.rotation.x = Math.sin(t * 1.1) * 0.06;

    // arm idle motion
    armL.rotation.x = Math.sin(t * 1.6) * 0.25;
    armR.rotation.x = -Math.sin(t * 1.6) * 0.25;

    // blink
    nextBlink -= dt;
    if (nextBlink <= 0 && blinkT <= 0) {
      blinkT = 0.14;
      nextBlink = 2 + Math.random() * 4;
    }
    if (blinkT > 0) {
      blinkT -= dt;
      const b = Math.max(0.08, Math.abs(Math.sin((blinkT / 0.14) * Math.PI)));
      pupilL.scale.y = b * 1.2;
      pupilR.scale.y = b * 1.2;
    } else {
      pupilL.scale.y = 1.2;
      pupilR.scale.y = 1.2;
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
      character.rotation.y += k * 0.5;
      character.scale.setScalar(sc * (1 + k * 0.2));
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
    camera.lookAt(character.position.x * 0.4, character.position.y * 0.4, 0);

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
