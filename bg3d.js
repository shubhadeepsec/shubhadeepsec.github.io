/* VOIDSEC — mind-blowing cyberpunk 3D background
   Procedural wireframe city, rain, post-processing (bloom/chromatic/film grain),
   bot transforms into drone mode on scroll. Pure Three.js, no assets. */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { FilmPass } from "three/addons/postprocessing/FilmPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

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
  renderer.setClearColor(0x050505, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050505, 0.035);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 2, 8);

  // ── Post-processing ────────────────────────────────────────
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
  bloom.threshold = 0.1;
  bloom.strength = 1.8;
  bloom.radius = 0.5;
  composer.addPass(bloom);

  const film = new FilmPass(0.35, 0.025, 648, false);
  composer.addPass(film);

  // Chromatic aberration shader
  const chromaticShader = {
    uniforms: {
      tDiffuse: { value: null },
      amount: { value: 0.002 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float amount;
      varying vec2 vUv;
      void main() {
        vec2 offset = amount * vec2(1.0, 0.0);
        vec4 cr = texture2D(tDiffuse, vUv + offset);
        vec4 cg = texture2D(tDiffuse, vUv);
        vec4 cb = texture2D(tDiffuse, vUv - offset);
        gl_FragColor = vec4(cr.r, cg.g, cb.b, cg.a);
      }
    `,
  };
  const chromaticPass = new ShaderPass(chromaticShader);
  composer.addPass(chromaticPass);

  // ── Lights ───────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x1a1a2e, 0.8));
  const keyLight = new THREE.PointLight(0xff6600, 50, 30);
  keyLight.position.set(5, 8, 5);
  scene.add(keyLight);
  const neonLight = new THREE.PointLight(0x00ffff, 30, 25);
  neonLight.position.set(-5, 4, -3);
  scene.add(neonLight);
  const pinkLight = new THREE.PointLight(0xff00ff, 25, 20);
  pinkLight.position.set(0, 2, -5);
  scene.add(pinkLight);

  // ── Materials ────────────────────────────────────────────────
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    metalness: 0.9,
    roughness: 0.3,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f0f1a,
    metalness: 0.8,
    roughness: 0.4,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x0a0502,
    emissive: 0xff6600,
    emissiveIntensity: 3,
    metalness: 0.5,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x00ffff,
    emissive: 0x00ffff,
    emissiveIntensity: 2,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0.7,
  });

  // ── Procedural wireframe city ───────────────────────────────
  const cityGroup = new THREE.Group();
  const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
  const neonMat = new THREE.MeshBasicMaterial({
    color: 0xff00ff,
    wireframe: true,
    transparent: true,
    opacity: 0.6,
  });
  const windowMat = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    wireframe: true,
    transparent: true,
    opacity: 0.4,
  });

  const gridSize = 20;
  for (let x = -gridSize; x <= gridSize; x += 2) {
    for (let z = -gridSize; z <= gridSize; z += 2) {
      if (Math.abs(x) < 3 && Math.abs(z) < 3) continue; // center cleared
      const height = 2 + Math.random() * 8;
      const building = new THREE.Mesh(buildingGeo, Math.random() > 0.7 ? neonMat : windowMat);
      building.position.set(x, height / 2 - 2, z - 5);
      building.scale.set(1.5 + Math.random(), height, 1.5 + Math.random());
      cityGroup.add(building);
    }
  }
  scene.add(cityGroup);

  // ── Rain particles ─────────────────────────────────────────
  const rainCount = MOBILE ? 2000 : 5000;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(rainCount * 3);
  const rainVel = new Float32Array(rainCount);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 50;
    rainPos[i * 3 + 1] = Math.random() * 30 - 10;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 50 - 5;
    rainVel[i] = 8 + Math.random() * 4;
  }
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({
      color: 0x666688,
      size: 0.05,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(rain);

  // ── The entity: transformable bot/drone ───────────────────────
  const bot = new THREE.Group();
  const headGroup = new THREE.Group();
  const droneMode = { active: false, t: 0 };

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = bot) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // head
  add(new THREE.BoxGeometry(1.3, 0.9, 0.9), bodyMat, 0, 1.35, 0, headGroup);
  const visor = add(new THREE.BoxGeometry(1.02, 0.3, 0.06), accentMat, 0, 1.38, 0.46, headGroup);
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
  const underglow = new THREE.PointLight(0xff6600, 8, 4);
  underglow.position.set(0, -0.9, 0);
  bot.add(underglow);

  // Drone parts (initially hidden)
  const wingGeo = new THREE.BoxGeometry(2.5, 0.05, 0.6);
  const wingL = add(wingGeo, glassMat, -1.8, 0, 0);
  const wingR = add(wingGeo, glassMat, 1.8, 0, 0);
  wingL.visible = false;
  wingR.visible = false;
  const thrusterGeo = new THREE.CylinderGeometry(0.15, 0.1, 0.4, 12);
  const thrusterL = add(thrusterGeo, accentMat, -1.8, -0.3, 0);
  const thrusterR = add(thrusterGeo, accentMat, 1.8, -0.3, 0);
  thrusterL.visible = false;
  thrusterR.visible = false;

  bot.add(headGroup);
  scene.add(bot);

  // ── Scroll poses ─────────────────────────────────────────────
  const sectionSel = ["#top", "#about", "#stats", "#skills", "#work", "#contact"];
  const poses = [
    { x: 2, y: 0.5, z: 0, ry: 0.5, s: 1, cam: 7, glow: 1, drone: 0 }, // hero
    { x: -2, y: 0.2, z: -0.5, ry: -0.8, s: 0.95, cam: 7.2, glow: 1.1, drone: 0.2 }, // about
    { x: 0, y: 0.8, z: -1, ry: Math.PI * 0.5, s: 1.1, cam: 6.8, glow: 1.5, drone: 0.4 }, // stats
    { x: 0, y: 1.2, z: -1.5, ry: Math.PI, s: 0.9, cam: 6.5, glow: 1.6, drone: 0.6 }, // skills
    { x: 0, y: 0, z: -1, ry: Math.PI * 2, s: 1.4, cam: 5, glow: 2, drone: 0.9 }, // work
    { x: 0, y: -0.3, z: -0.5, ry: Math.PI * 2 + 0.5, s: 0.85, cam: 7.5, glow: 1, drone: 0.3 }, // contact
  ];
  const accentStops = [0xff6600, 0xff00ff, 0x00ffff, 0xff00ff, 0xff6600, 0x00ffff];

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
      drone: lerp(a.pose.drone, b.pose.drone, t),
      accent: lerp(a.accent, b.accent, t) | 0,
    };
  }

  // ── Input / scroll state ─────────────────────────────────────
  let scrollP = 0;
  let vel = 0;
  let lastY = window.scrollY;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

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
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  // ── Idle animation state ─────────────────────────────────────
  let lastFrame = performance.now();
  let spin = 0;
  let nextBlink = 2 + Math.random() * 3;
  let blinkT = 0;
  let clickAnim = 0;
  const cur = { ...poses[0] };
  const tmpColor = new THREE.Color();

  function tick() {
    const now = performance.now();
    const t = now / 1000;
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    // scroll velocity → extra spin, decays
    spin += vel * 0.0005;
    vel *= 0.9;

    const target = samplePose(scrollP);
    const k = 1 - Math.pow(0.0015, dt);
    for (const key of ["x", "y", "z", "s", "cam", "glow"]) {
      cur[key] = lerp(cur[key], target[key], k);
    }
    cur.ry = lerpAngle(cur.ry, target.ry + spin, k);
    cur.drone = lerp(cur.drone, target.drone, k);
    tmpColor.setHex(target.accent);
    accentMat.emissive.lerp(tmpColor, k);
    accentMat.emissiveIntensity = lerp(accentMat.emissiveIntensity, 2 + cur.glow * 1.5, k);
    keyLight.color.lerp(tmpColor, k * 0.5);
    underglow.color.lerp(tmpColor, k * 0.5);

    // mouse parallax
    mouse.x = lerp(mouse.x, mouse.tx, 0.04);
    mouse.y = lerp(mouse.y, mouse.ty, 0.04);

    // idle motion
    bot.position.set(
      cur.x + mouse.x * 0.3,
      cur.y + Math.sin(t * 1.4) * 0.12 + mouse.y * -0.1,
      cur.z
    );
    bot.rotation.y = cur.ry + mouse.x * 0.4;
    bot.rotation.z = Math.sin(t * 0.9) * 0.05 + mouse.x * 0.05;
    const sc = cur.s * (MOBILE ? 0.7 : 1);
    bot.scale.setScalar(sc);

    // drone transformation
    droneMode.t = lerp(droneMode.t, cur.drone, k * 0.5);
    if (droneMode.t > 0.01) {
      wingL.visible = true;
      wingR.visible = true;
      thrusterL.visible = true;
      thrusterR.visible = true;
      const droneScale = droneMode.t;
      wingL.scale.setScalar(droneScale);
      wingR.scale.setScalar(droneScale);
      thrusterL.scale.setScalar(droneScale);
      thrusterR.scale.setScalar(droneScale);
      wingL.rotation.z = Math.sin(t * 4) * 0.2 * droneMode.t;
      wingR.rotation.z = -Math.sin(t * 4) * 0.2 * droneMode.t;
      armL.rotation.x = -Math.PI * 0.5 * droneMode.t;
      armR.rotation.x = Math.PI * 0.5 * droneMode.t;
    } else {
      wingL.visible = false;
      wingR.visible = false;
      thrusterL.visible = false;
      thrusterR.visible = false;
    }

    // limbs / head life
    headGroup.rotation.y = Math.sin(t * 0.7) * 0.18;
    headGroup.rotation.x = Math.sin(t * 1.1) * 0.06;
    armL.rotation.x += Math.sin(t * 1.6) * 0.1 * (1 - droneMode.t);
    armR.rotation.x -= Math.sin(t * 1.6) * 0.1 * (1 - droneMode.t);
    ring.rotation.z = t * 1.5;
    antTip.scale.setScalar(1 + Math.sin(t * 3) * 0.15);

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

    // rain update
    const pos = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      pos[i * 3 + 1] -= rainVel[i] * dt;
      if (pos[i * 3 + 1] < -10) {
        pos[i * 3 + 1] = 20;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;

    // city drift
    cityGroup.rotation.y = t * 0.01;

    // click animation
    if (clickAnim > 0) {
      clickAnim -= dt * 3;
      if (clickAnim < 0) clickAnim = 0;
      const k = Math.max(0, clickAnim);
      bot.rotation.y += k * 0.8;
      bot.scale.setScalar(sc * (1 + k * 0.2));
      accentMat.emissiveIntensity = 2 + cur.glow * 1.5 + k * 3;
      bloom.strength = 1.8 + k * 2;
    } else {
      bloom.strength = lerp(bloom.strength, 1.8 + cur.glow * 0.3, k);
    }

    // chromatic aberration pulse
    chromaticShader.uniforms.amount.value = 0.002 + Math.sin(t * 2) * 0.001 + cur.drone * 0.003;

    camera.position.z = lerp(camera.position.z, cur.cam, k);
    camera.position.x = mouse.x * 0.5;
    camera.position.y = -mouse.y * 0.3;
    camera.lookAt(bot.position.x * 0.4, bot.position.y * 0.4, 0);

    composer.render();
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

  canvas.addEventListener("click", () => {
    clickAnim = 1;
  });

  loop();
})();
