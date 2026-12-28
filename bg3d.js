/* VOIDSEC — shader background
   Domain-warped orange plasma nebula (fbm noise) on a fullscreen
   WebGL quad. Reacts to mouse position and scroll velocity.
   No libraries — raw WebGL. */

(function initBG() {
  "use strict";

  const canvas = document.getElementById("bg3d");
  if (!canvas) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MOBILE = window.innerWidth <= 768;

  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) {
    canvas.style.display = "none";
    return;
  }

  // ── Shaders ──────────────────────────────────────────────────
  const VERT = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  const FRAG = `
    precision highp float;

    uniform vec2  u_res;
    uniform float u_time;
    uniform vec2  u_mouse;   // -1..1
    uniform float u_scroll;  // 0..1 page progress
    uniform float u_vel;     // smoothed scroll velocity
    uniform float u_energy;  // click pulse 0..1
    uniform float u_intensity; // per-section plasma intensity

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i),               hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = p * 2.03 + vec2(17.3, 9.1);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;

      // time flows faster with scroll; velocity adds turbulence
      float t = u_time * 0.07 + u_scroll * 2.5 + u_vel * 0.012;
      float energy = (0.6 + u_vel * 0.02 + u_energy * 0.8) * u_intensity;

      // domain-warped fbm — the plasma look
      vec2 p = uv * 1.7;
      vec2 q = vec2(
        fbm(p + vec2(0.0, t)),
        fbm(p + vec2(5.2, 1.3) - t * 0.8)
      );
      vec2 r = vec2(
        fbm(p + 2.2 * q + vec2(1.7, 9.2) + 0.12 * t),
        fbm(p + 2.2 * q + vec2(8.3, 2.8) - 0.09 * t)
      );
      float f = fbm(p + 2.4 * r);

      // ember palette: near-black -> deep orange -> bright amber -> hot core
      vec3 col = vec3(0.016, 0.010, 0.006);
      col = mix(col, vec3(0.38, 0.12, 0.02), smoothstep(0.25, 0.62, f));
      col = mix(col, vec3(0.95, 0.42, 0.08), smoothstep(0.60, 0.82, f));
      col += vec3(1.0, 0.72, 0.25) * pow(max(f - 0.80, 0.0), 2.0) * 2.2 * energy;

      // faint hot filaments
      float filament = pow(max(0.0, fbm(p * 2.0 + r * 1.5 + t * 0.5) - 0.55), 3.0);
      col += vec3(1.0, 0.5, 0.12) * filament * 1.4 * energy;

      // mouse glow — warm light that follows the cursor
      vec2 m = u_mouse * vec2(u_res.x / u_res.y, 1.0) * 0.55;
      float md = length(uv - m);
      col += vec3(0.9, 0.38, 0.08) * exp(-md * md * 5.0) * 0.35;

      // subtle grid hint, barely there
      vec2 g = abs(fract(uv * 6.0) - 0.5);
      float grid = smoothstep(0.48, 0.5, max(g.x, g.y));
      col += vec3(0.9, 0.4, 0.1) * grid * 0.018;

      // vignette keeps edges dark for text readability
      col *= 1.0 - dot(uv, uv) * 0.6;

      // faint scanlines
      col *= 0.96 + 0.04 * sin(gl_FragCoord.y * 1.2);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    canvas.style.display = "none";
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.style.display = "none";
    return;
  }
  gl.useProgram(prog);

  // fullscreen triangle
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  for (const name of ["u_res", "u_time", "u_mouse", "u_scroll", "u_vel", "u_energy", "u_intensity"]) {
    U[name] = gl.getUniformLocation(prog, name);
  }

  // ── State ────────────────────────────────────────────────────
  let scrollP = 0;
  let vel = 0;
  let velSmooth = 0;
  let lastY = window.scrollY;
  let energy = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function resize() {
    const dpr = MOBILE ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      scrollP = max > 0 ? y / max : 0;
      vel = Math.max(-60, Math.min(60, y - lastY));
      lastY = y;
    },
    { passive: true }
  );

  window.addEventListener(
    "mousemove",
    (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );

  canvas.addEventListener("click", () => {
    energy = 1;
  });

  // ── Section intensity zones ──────────────────────────────────
  const zones = [
    { sel: "#top", w: 0.55 },
    { sel: "#about", w: 0.7 },
    { sel: "#skills", w: 0.85 },
    { sel: "#stats", w: 1.0 },
    { sel: "#work", w: 1.35 },
    { sel: "#writeups", w: 0.9 },
    { sel: "#contact", w: 0.55 },
  ]
    .map((z) => ({ ...z, el: document.querySelector(z.sel) }))
    .filter((z) => z.el);

  let zoneTarget = 1;
  let zone = 1;

  function updateZone() {
    if (!zones.length) return;
    const mid = window.innerHeight * 0.5;
    let best = zones[0];
    for (const z of zones) {
      const r = z.el.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) {
        best = z;
        break;
      }
      if (r.top < mid) best = z;
    }
    zoneTarget = best.w;
  }
  updateZone();
  window.addEventListener("scroll", updateZone, { passive: true });
  window.addEventListener("resize", updateZone);
  window.addEventListener("load", updateZone);

  // ── Loop ─────────────────────────────────────────────────────
  let lastFrame = performance.now();
  let raf = null;

  function frame() {
    const now = performance.now();
    const dt = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;

    velSmooth += (vel - velSmooth) * 0.08;
    vel *= 0.9;
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    energy = Math.max(0, energy - dt * 1.2);
    zone += (zoneTarget - zone) * 0.05;

    gl.uniform2f(U.u_res, canvas.width, canvas.height);
    gl.uniform1f(U.u_time, now / 1000);
    gl.uniform2f(U.u_mouse, mouse.x, mouse.y);
    gl.uniform1f(U.u_scroll, scrollP);
    gl.uniform1f(U.u_vel, velSmooth);
    gl.uniform1f(U.u_energy, energy);
    gl.uniform1f(U.u_intensity, zone);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    frame();
  }

  function renderOnce() {
    frame();
  }

  if (reduced) {
    renderOnce();
    return;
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
