/* VOIDSEC — interactive 3D background entity
   Bot/satellite that talks, reacts to clicks, and responds to commands.
   Speech bubbles, mood system, contextual dialogue per section. */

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

  // ── Speech bubble system ────────────────────────────────────
  const speechBubble = document.getElementById("botSpeech");

  const botMessages = {
    hero: [
      "Hello! I'm VOID-1, your security assistant",
      "Scroll to see me transform into a satellite",
      "Click me to see what I can do",
      "Top 1% on TryHackMe — not bad, huh?",
    ],
    about: [
      "I break things so others can build better",
      "Bug bounty hunting is my cardio",
      "VDP programs are my playground",
    ],
    stats: [
      "Top 1% — that's not a typo",
      "100+ labs completed, and counting",
      "TryHackMe profile: tryhackme.com/p/malrobust",
    ],
    skills: [
      "I know Python, Bash, and how to break things",
      "OWASP Top 10 is my bedtime reading",
      "LLM security is the future — I'm building for it",
    ],
    work: [
      "Satellite mode activated — scanning for projects",
      "BreakBot: 13 OWASP LLM levels, fully local",
      "alert-correlate: 3247 alerts → 47 incidents",
      "These aren't just projects, they're weapons",
    ],
    contact: [
      "Ready to work together? Let's talk security",
      "Email: subhadip.sec@gmail.com",
      "Or just click the terminal and type 'help'",
    ],
    idle: [
      "*beeps* Did someone say security?",
      "*whirs* I'm always watching (defensively)",
      "*clicks* That button does nothing, but I do",
      "*hums* Frequency 440Hz... just kidding, I'm a bot",
    ],
    click: [
      "*beep* Did you need something?",
      "*whir* Transformation sequence initiated",
      "*click* That's a nice click you got there",
      "*scan* Analyzing your cursor... just kidding",
    ],
    satellite: [
      "Satellite mode: orbital scan complete",
      "Solar panels: 100% efficient (probably)",
      "Dish alignment: optimal for communication",
      "I'm basically a spy satellite now",
    ],
  };

  let currentSection = "hero";
  let lastMessageTime = 0;
  const messageCooldown = 3000; // 3 seconds between messages

  function showMessage(text, duration = 4000) {
    const now = Date.now();
    if (now - lastMessageTime < messageCooldown) return;
    lastMessageTime = now;

    speechBubble.textContent = text;
    speechBubble.style.opacity = "1";
    speechBubble.style.transform = "translateY(0)";

    // Position bubble near bot
    const rect = canvas.getBoundingClientRect();
    const botScreenX = (bot.position.x * 0.5 + 0.5) * rect.width;
    const botScreenY = (0.5 - bot.position.y * 0.3) * rect.height;
    speechBubble.style.left = `${Math.min(Math.max(botScreenX + 50, 20), window.innerWidth - 300)}px`;
    speechBubble.style.top = `${Math.min(Math.max(botScreenY - 40, 100), window.innerHeight - 150)}px`;

    setTimeout(() => {
      speechBubble.style.opacity = "0";
      speechBubble.style.transform = "translateY(10px)";
    }, duration);
  }

  function getRandomMessage(category) {
    const msgs = botMessages[category] || botMessages.idle;
    return msgs[Math.floor(Math.random() * msgs.length)];
  }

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
    emissiveIntensity: 2.2,
    metalness: 0.4,
    roughness: 0.4,
  });

  // ── The entity: hovering security bot ────────────────────────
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
  // visor slit
  const visor = add(new THREE.BoxGeometry(1.02, 0.3, 0.06), accentMat, 0, 1.38, 0.46, headGroup);
  // eyes (blink targets)
  const eyeGeo = new THREE.BoxGeometry(0.14, 0.16, 0.08);
  const eyeL = add(eyeGeo, accentMat, -0.28, 1.38, 0.5, headGroup);
  const eyeR = add(eyeGeo, accentMat, 0.28, 1.38, 0.5, headGroup);
  // antenna + tip
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), darkMat, 0, 2.15, 0, headGroup);
  const antTip = add(new THREE.SphereGeometry(0.09, 16, 16), accentMat, 0, 2.44, 0, headGroup);
  // neck
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 12), darkMat, 0, 0.82, 0);
  // torso
  add(new THREE.BoxGeometry(1.15, 1.05, 0.75), bodyMat, 0, 0.15, 0);
  // chest core
  add(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 24), accentMat, 0, 0.32, 0.4)
    .rotation.x = Math.PI / 2;
  // shoulder pads
  add(new THREE.BoxGeometry(0.35, 0.22, 0.6), darkMat, -0.78, 0.62, 0);
  add(new THREE.BoxGeometry(0.35, 0.22, 0.6), darkMat, 0.78, 0.62, 0);
  // arms
  const armGeo = new THREE.CapsuleGeometry(0.11, 0.55, 6, 12);
  const armL = add(armGeo, bodyMat, -0.85, 0.15, 0);
  const armR = add(armGeo, bodyMat, 0.85, 0.15, 0);
  armL.rotation.z = 0.35;
  armR.rotation.z = -0.35;
  add(new THREE.SphereGeometry(0.13, 12, 12), accentMat, -1.05, -0.28, 0);
  add(new THREE.SphereGeometry(0.13, 12, 12), accentMat, 1.05, -0.28, 0);
  // hover ring + underglow
  const ring = add(new THREE.TorusGeometry(0.62, 0.035, 12, 48), accentMat, 0, -0.85, 0);
  ring.rotation.x = Math.PI / 2;
  const underglow = new THREE.PointLight(0xff7a1a, 8, 4);
  underglow.position.set(0, -0.9, 0);
  bot.add(underglow);

  // Satellite parts (hidden until transformation)
  // Solar panels (wings become panels)
  const panelGeo = new THREE.BoxGeometry(3.5, 0.02, 1.2);
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x1a3a5c,
    metalness: 0.9,
    roughness: 0.2,
    emissive: 0x0066cc,
    emissiveIntensity: 0.5,
  });
  const panelL = add(panelGeo, panelMat, -2.2, 0, 0);
  const panelR = add(panelGeo, panelMat, 2.2, 0, 0);
  panelL.visible = false;
  panelR.visible = false;

  // Satellite body (extends from torso)
  const satBody = add(new THREE.CylinderGeometry(0.4, 0.4, 1.8, 16), darkMat, 0, 0, 0);
  satBody.rotation.z = Math.PI / 2;
  satBody.visible = false;

  // Dish (communication antenna)
  const dishGroup = new THREE.Group();
  dishGroup.position.set(0, 0.5, 0.8);
  const dishGeo = new THREE.SphereGeometry(0.6, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0x888888,
    metalness: 0.95,
    roughness: 0.1,
    side: THREE.DoubleSide,
  });
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.rotation.x = Math.PI / 2;
  dishGroup.add(dish);
  const dishArm = add(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), darkMat, 0, 0.5, 0.3, dishGroup);
  dishGroup.visible = false;
  bot.add(dishGroup);

  // Antenna mast
  const mast = add(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8), darkMat, 0, 1.5, -0.5);
  const mastTip = add(new THREE.SphereGeometry(0.06, 12, 12), accentMat, 0, 2.1, -0.5);
  mast.visible = false;
  mastTip.visible = false;

  bot.add(headGroup);
  scene.add(bot);

  // ── Particle field ───────────────────────────────────────────
  const isMobile = MOBILE;
  const COUNT = isMobile ? 350 : 900;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    // shell distribution
    const r = 3.2 + Math.random() * 7;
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
      size: isMobile ? 0.035 : 0.05,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  scene.add(particles);

  // ── Floating geometric shapes ───────────────────────────────
  const shapeCount = isMobile ? 20 : 45;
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

  // Scroll poses ─────────────────────────────────────────────
  // One pose per section: hero, about, stats, skills, work, contact.
  // p = normalized scroll position of the section center.
  const sectionSel = ["#top", "#about", "#stats", "#skills", "#work", "#contact"];
  const sectionNames = ["hero", "about", "stats", "skills", "work", "contact"];
  const poses = [
    { x: 1.85, y: 0.35, z: 0, ry: 0.55, s: 1.0, cam: 6.6, glow: 1.0, ps: 1.0, drone: 0.0 },  // hero: bot mode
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
      keys.push({ 
        p: Math.min(0.999, Math.max(0.001, center / Math.max(1, max))), 
        pose: poses[i], 
        accent: accentStops[i],
        section: sectionNames[i]
      });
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
    if (!keys.length) return { ...poses[0], accent: accentStops[0], section: sectionNames[0] };
    if (p <= keys[0].p) return { ...keys[0].pose, accent: keys[0].accent, section: keys[0].section };
    if (p >= keys[keys.length - 1].p) return { ...keys[keys.length - 1].pose, accent: keys[keys.length - 1].accent, section: keys[keys.length - 1].section };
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
      section: t < 0.5 ? a.section : b.section,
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

  // ── Click interaction ───────────────────────────────────────
  canvas.addEventListener("click", (e) => {
    clickAnim = 1;
    showMessage(getRandomMessage("click"), 3000);
  });

  // ── Scroll interaction ─────────────────────────────────────
  let lastScrollP = 0;
  window.addEventListener("scroll", () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const newP = max > 0 ? window.scrollY / max : 0;
    if (Math.abs(newP - lastScrollP) > 0.05) {
      const target = samplePose(newP);
      if (target.section !== currentSection) {
        currentSection = target.section;
        showMessage(getRandomMessage(target.section), 3500);
      }
      lastScrollP = newP;
    }
  }, { passive: true });

  // ── Idle animation state ─────────────────────────────────────
  let lastFrame = performance.now();
  let spin = 0;
  let nextBlink = 2 + Math.random() * 3;
  let blinkT = 0;
  let clickAnim = 0;
  let droneMode = 0;
  let lastIdleMessage = 0;
  const idleMessageInterval = 15000; // 15 seconds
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
    const k = 1 - Math.pow(0.0015, dt); // frame-rate independent damp
    for (const key of ["x", "y", "z", "s", "cam", "glow", "ps"]) {
      cur[key] = lerp(cur[key], target[key], k);
    }
    cur.ry = lerpAngle(cur.ry, target.ry + spin, k);
    droneMode = lerp(droneMode, target.drone, k * 0.5);
    tmpColor.setHex(target.accent);
    accentMat.emissive.lerp(tmpColor, k);
    accentMat.emissiveIntensity = lerp(accentMat.emissiveIntensity, 1.6 + cur.glow * 0.9 + droneMode * 0.8, k);
    keyLight.color.lerp(tmpColor, k * 0.5);
    underglow.color.lerp(tmpColor, k * 0.5);

    // mouse parallax
    mouse.x = lerp(mouse.x, mouse.tx, 0.04);
    mouse.y = lerp(mouse.y, mouse.ty, 0.04);

    // idle message (every 15s if no interaction)
    if (t * 1000 - lastIdleMessage > idleMessageInterval && !speechBubble.style.opacity) {
      lastIdleMessage = t * 1000;
      showMessage(getRandomMessage("idle"), 3000);
    }

    // idle motion
    bot.position.set(
      cur.x + mouse.x * 0.25,
      cur.y + Math.sin(t * 1.4) * 0.14 + mouse.y * -0.12,
      cur.z
    );
    bot.rotation.y = cur.ry + mouse.x * 0.35;
    bot.rotation.z = Math.sin(t * 0.9) * 0.05 + mouse.x * 0.05;
    const sc = cur.s * (MOBILE ? 0.72 : 1);
    bot.scale.setScalar(sc);

    // satellite transformation
    const satMode = droneMode; // renamed for clarity
    if (satMode > 0.5) {
      // Full satellite mode - show satellite messages occasionally
      if (Math.random() < 0.005 && !speechBubble.style.opacity) {
        showMessage(getRandomMessage("satellite"), 3000);
      }
    }

    if (satMode > 0.01) {
      // Hide bot parts, show satellite parts
      panelL.visible = true;
      panelR.visible = true;
      satBody.visible = true;
      dishGroup.visible = true;
      mast.visible = true;
      mastTip.visible = true;

      // Scale satellite parts based on transformation progress
      panelL.scale.setScalar(satMode);
      panelR.scale.setScalar(satMode);
      satBody.scale.setScalar(satMode);
      dishGroup.scale.setScalar(satMode);
      mast.scale.setScalar(satMode);
      mastTip.scale.setScalar(satMode);

      // Animate panels unfolding
      panelL.rotation.z = Math.sin(t * 2) * 0.1 * satMode;
      panelR.rotation.z = -Math.sin(t * 2) * 0.1 * satMode;

      // Dish rotates slowly
      dishGroup.rotation.y = t * 0.5;

      // Antenna mast tip blinks
      mastTip.scale.setScalar(satMode * (1 + Math.sin(t * 4) * 0.3));

      // Arms fold inward (bot limbs retract)
      armL.rotation.x = -Math.PI * 0.5 * satMode;
      armR.rotation.x = Math.PI * 0.5 * satMode;
    } else {
      // Hide satellite parts, show bot parts
      panelL.visible = false;
      panelR.visible = false;
      satBody.visible = false;
      dishGroup.visible = false;
      mast.visible = false;
      mastTip.visible = false;
    }

    // limbs / head life
    headGroup.rotation.y = Math.sin(t * 0.7) * 0.18;
    headGroup.rotation.x = Math.sin(t * 1.1) * 0.06;
    armL.rotation.x += Math.sin(t * 1.6) * 0.1 * (1 - droneMode);
    armR.rotation.x -= Math.sin(t * 1.6) * 0.1 * (1 - droneMode);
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

    // particles drift + scroll-speed response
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
      clickAnim -= dt * 3;
      if (clickAnim < 0) clickAnim = 0;
      const k = Math.max(0, clickAnim);
      bot.rotation.y += k * 0.5;
      bot.scale.setScalar(sc * (1 + k * 0.15));
      accentMat.emissiveIntensity = 1.6 + cur.glow * 0.9 + k * 2;
    }

    // background color pulse per section
    const pulse = Math.sin(t * 0.8) * 0.02;
    const baseR = 10 + ((cur.accent >> 16) & 255) * 0.008;
    const baseG = 10 + pulse * 3;
    const baseB = 10 + pulse * 3;
    renderer.setClearColor(new THREE.Color(baseR / 255, baseG / 255, baseB / 255), 0);

    camera.position.z = lerp(camera.position.z, cur.cam, k);
    camera.position.x = mouse.x * 0.4;
    camera.position.y = -mouse.y * 0.25;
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
