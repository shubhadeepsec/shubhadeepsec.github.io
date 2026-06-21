/* VOIDSEC portfolio — plain HTML/CSS/JS */

(function () {
  "use strict";

  const MOBILE = window.innerWidth <= 768;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lenis = null;
  let loadPct = 0;
  let loadingFinishStarted = false;

  function revealStaticUI() {
    document.querySelectorAll(".journey__item, .social-dock, .nav-fade").forEach((el) => {
      el.style.opacity = "1";
    });
  }

  // ── TextSplitter ──────────────────────────────────────────────
  class TextSplitter {
    constructor(target, vars = {}) {
      const type = vars.type || "chars,words,lines";
      const linesClass = vars.linesClass || "split-line";
      this.chars = [];
      this.words = [];
      this.elements = [];

      const elements =
        typeof target === "string"
          ? [...document.querySelectorAll(target)]
          : Array.isArray(target)
            ? target
            : [target];

      elements.forEach((el) => {
        if (!el) return;
        this.elements.push(el);
        const html = el.innerHTML;

        if (type.includes("words")) {
          el.innerHTML = (el.textContent || "")
            .split(/(\s+)/)
            .map((w) => (w.trim() ? `<span class="split-word">${w}</span>` : w))
            .join("");
          this.words.push(...el.querySelectorAll(".split-word"));
        }

        if (type.includes("chars")) {
          const wordEls = el.querySelectorAll(".split-word");
          const targets = wordEls.length ? wordEls : [el];
          targets.forEach((node) => {
            const text = node === el ? node.textContent : node.textContent;
            const chars = (text || "").split("");
            node.innerHTML = chars.map((c) => `<span class="split-char">${c}</span>`).join("");
            this.chars.push(...node.querySelectorAll(".split-char"));
          });
          if (!wordEls.length && !type.includes("words")) {
            this.chars.push(...el.querySelectorAll(".split-char"));
          }
        }
      });
    }
  }

  // ── Loader ────────────────────────────────────────────────────
  function setLoadPct(n) {
    loadPct = Math.min(100, Math.max(loadPct, Math.round(n)));
    const el = document.getElementById("loadPct");
    if (el) el.textContent = String(loadPct);
    if (loadPct >= 100) onLoadReady();
  }

  function onLoadReady() {
    const btn = document.getElementById("loaderBtn");
    const label = document.getElementById("loaderLabel");
    const wrap = document.getElementById("loaderWrap");
    btn?.classList.add("loading-complete");
    if (label) label.textContent = "Click to Enter";
    if (wrap) wrap.setAttribute("aria-label", "Click to enter portfolio");
  }

  function startLoader() {
    if (MOBILE) {
      document.getElementById("loader")?.remove();
      document.body.style.overflow = "";
      initSite();
      return;
    }

    document.body.style.overflow = "hidden";
    const boot = setInterval(() => {
      if (loadPct < 50) setLoadPct(loadPct + 5 + Math.random() * 5);
      else clearInterval(boot);
    }, 55);

    const img = new Image();
    img.src = "favicon.svg";
    const finish = () => {
      if (loadingFinishStarted) return;
      loadingFinishStarted = true;
      const fin = setInterval(() => {
        if (loadPct < 100) setLoadPct(loadPct + 12);
        else clearInterval(fin);
      }, 25);
    };
    img.onload = finish;
    img.onerror = finish;
    setTimeout(finish, 1000);

    const wrap = document.getElementById("loaderWrap");
    wrap?.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      wrap.style.setProperty("--mouse-x", `${e.clientX - r.left}px`);
      wrap.style.setProperty("--mouse-y", `${e.clientY - r.top}px`);
    });

    const enter = () => {
      if (loadPct < 100 || wrap?.classList.contains("loading-clicked")) return;
      wrap.classList.add("loading-clicked");
      setTimeout(() => {
        document.getElementById("loader")?.remove();
        document.body.style.overflow = "";
        initSite();
      }, 500);
    };

    wrap?.addEventListener("click", enter);
    wrap?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") enter();
    });
  }

  // ── Lenis ─────────────────────────────────────────────────────
  function initLenis() {
    if (MOBILE || REDUCED || typeof Lenis === "undefined") return;

    lenis = new Lenis({
      duration: 1.6,
      smoothWheel: true,
      wheelMultiplier: 1.5,
    });

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll("[data-scroll]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const href = link.getAttribute("data-scroll");
        const target = href && document.querySelector(href);
        if (target && lenis) lenis.scrollTo(target, { duration: 1.4 });
      });
    });
  }

  // ── Initial FX (hero on enter) ────────────────────────────────
  function runInitialFX() {
    const main = document.getElementById("main");
    main?.classList.add("main-active");
    document.getElementById("header")?.classList.add("header--visible");

    if (REDUCED || typeof gsap === "undefined") {
      revealStaticUI();
      return;
    }

    lenis?.start();

    gsap.to("body", { backgroundColor: "#07050c", duration: 0.6, delay: 0.4 });

    const introH2 = document.querySelector(".landing-intro h2");
    if (introH2) {
      const intro = new TextSplitter(introH2, { type: "chars" });
      gsap.fromTo(
        intro.chars,
        { opacity: 0, y: 70, filter: "blur(6px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "power3.inOut", stagger: 0.022, delay: 0.2 }
      );
    }

    gsap.fromTo(
      ".landing-name__line",
      { opacity: 0, y: 60, filter: "blur(4px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.inOut", stagger: 0.12, delay: 0.28 }
    );

    const roleA = new TextSplitter(".landing-role-a", { type: "words" });
    const roleB = new TextSplitter(".landing-role-b", { type: "words" });
    gsap.set(roleB.words, { opacity: 0, y: 70 });
    gsap.fromTo(roleA.words, { opacity: 0, y: 60 }, { opacity: 1, y: 0, stagger: 0.06, duration: 1, delay: 0.45, ease: "power3.inOut" });

    gsap.fromTo([".header", ".social-dock", ".nav-fade"], { opacity: 0 }, { opacity: 1, duration: 1, delay: 0.1 });

    if (!REDUCED && roleA.words.length && roleB.words.length) {
      const d = 3.2;
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
      tl.fromTo(roleB.words, { opacity: 0, y: 70 }, { opacity: 1, y: 0, stagger: 0.08, duration: 1, delay: d }, 0)
        .to(roleA.words, { y: -70, opacity: 0, stagger: 0.08, duration: 1, delay: d }, 0)
        .fromTo(roleA.words, { y: 70, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 1, delay: d * 2 + 0.5 }, 1)
        .to(roleB.words, { y: -70, opacity: 0, stagger: 0.08, duration: 1, delay: d * 2 + 0.5 }, 1);
    }

    setTimeout(() => {
      initSplitText();
      initScrollFX();
      if (MOBILE) revealStaticUI();
    }, 700);
  }

  // ── Scroll split text ─────────────────────────────────────────
  function initSplitText() {
    if (MOBILE || REDUCED || typeof gsap === "undefined") return;

    const start = window.innerWidth <= 1024 ? "top 65%" : "top 70%";
    const toggle = "play pause resume reverse";

    document.querySelectorAll(".para").forEach((para) => {
      const split = new TextSplitter(para, { type: "words" });
      gsap.fromTo(split.words, { autoAlpha: 0, y: 60 }, {
        autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.02,
        scrollTrigger: { trigger: para.closest(".section") || para, start, toggleActions: toggle },
      });
    });

    document.querySelectorAll(".title:not(.contact-name), .split-heading").forEach((title) => {
      const split = new TextSplitter(title, { type: "chars" });
      gsap.fromTo(split.chars, { autoAlpha: 0, y: 70, rotate: 8 }, {
        autoAlpha: 1, y: 0, rotate: 0, duration: 0.75, ease: "power2.inOut", stagger: 0.025,
        scrollTrigger: { trigger: title.closest(".section") || title, start, toggleActions: toggle },
      });
    });
  }

  // ── Scroll FX ─────────────────────────────────────────────────
  function initScrollFX() {
    if (MOBILE || REDUCED || typeof gsap === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    const visual = document.querySelector(".hero__visual");
    if (visual) {
      gsap.to(visual, {
        y: -80, ease: "none",
        scrollTrigger: { trigger: ".landing-section", start: "top top", end: "bottom top", scrub: 1 },
      });
      gsap.to(".hero__content", {
        opacity: 0, y: 60, ease: "none",
        scrollTrigger: { trigger: ".landing-section", start: "top top", end: "60% top", scrub: 1 },
      });
    }

    if (window.innerWidth > 768) {
      const calcX = () => {
        const track = document.querySelector(".work-flex");
        const viewport = document.querySelector(".work-viewport");
        if (!track || !viewport) return 0;
        return Math.max(0, track.scrollWidth - viewport.clientWidth);
      };

      gsap.set(".work-flex", { x: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".work-section", start: "top top",
          end: () => `+=${calcX()}`,
          scrub: 1, pin: true, pinSpacing: true,
          anticipatePin: 1, invalidateOnRefresh: true,
        },
      });
      tl.to(".work-flex", { x: () => -calcX(), ease: "none" });
    }

    gsap.timeline({
      scrollTrigger: { trigger: ".journey-section", start: "top 55%", end: "bottom 35%", scrub: 1.2 },
    })
      .fromTo(".journey__track-fill", { scaleY: 0 }, { scaleY: 1, ease: "none" })
      .fromTo(".journey__item", { opacity: 0, x: -24 }, { opacity: 1, x: 0, stagger: 0.12, ease: "power2.out" }, 0);

    gsap.timeline({
      scrollTrigger: { trigger: ".contact-section", start: "top 78%", toggleActions: "play none none none" },
    })
      .fromTo(".contact-name", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" })
      .fromTo(".contact-block", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: "power3.out" }, "-=0.4");

    gsap.fromTo(".skills__card", { opacity: 0, y: 40, scale: 0.96 }, {
      opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.06, ease: "power3.out",
      scrollTrigger: { trigger: ".skills-section", start: "top 70%", toggleActions: "play none none none" },
    });

    ScrollTrigger.refresh();
  }

  // ── Cursor ────────────────────────────────────────────────────
  function initCursor() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    if (!dot || !ring) return;

    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    (function tick() {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    })();

    document.body.addEventListener("mouseover", (e) => {
      if (e.target.closest("a, button, [role='button'], input")) ring.classList.add("cursor-ring--hover");
    });
    document.body.addEventListener("mouseout", (e) => {
      if (e.target.closest("a, button, [role='button'], input")) ring.classList.remove("cursor-ring--hover");
    });
  }

  // ── Work flip cards (touch) ───────────────────────────────────
  function initWorkFlip() {
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    document.querySelectorAll(".work-box").forEach((box) => {
      box.addEventListener("click", (e) => {
        if (!coarse || e.target.closest("a")) return;
        e.stopPropagation();
        const flip = !box.classList.contains("work-box--flipped");
        document.querySelectorAll(".work-box").forEach((b) => b.classList.remove("work-box--flipped"));
        if (flip) box.classList.add("work-box--flipped");
      });

      box.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        box.classList.toggle("work-box--flipped");
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".work-box")) {
        document.querySelectorAll(".work-box").forEach((b) => b.classList.remove("work-box--flipped"));
      }
    });
  }

  // ── Terminal ──────────────────────────────────────────────────
  function initTerminal() {
    const form = document.getElementById("termForm");
    const input = document.getElementById("termInput");
    const body = document.getElementById("termBody");
    if (!form || !input || !body) return;

    const cmds = {
      help: () => "help · whoami · github · linkedin · email · clear",
      whoami: () => "Shubhadeep Mahapatra — Cybersecurity Researcher",
      github: () => "https://github.com/malrobust",
      linkedin: () => "https://linkedin.com/in/shubhadeep-sec",
      email: () => "subhadip.sec@gmail.com",
    };

    const print = (cmd, out) => {
      const line = document.createElement("div");
      line.className = "contact__line";
      if (cmd) line.innerHTML = `<span class="contact__prompt">$ ${cmd}</span><span class="contact__out">${out}</span>`;
      else line.innerHTML = `<span class="contact__out">${out}</span>`;
      body.insertBefore(line, form);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const cmd = input.value.trim().toLowerCase();
      if (!cmd) return;
      if (cmd === "clear") {
        body.querySelectorAll(".contact__line").forEach((l) => l.remove());
      } else {
        print(cmd, cmds[cmd] ? cmds[cmd]() : `not found: ${cmd}`);
      }
      input.value = "";
    });
  }

  // ── Init ──────────────────────────────────────────────────────
  function initSite() {
    document.getElementById("year").textContent = String(new Date().getFullYear());
    initLenis();
    initCursor();
    initTerminal();
    initWorkFlip();
    runInitialFX();
  }

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  document.addEventListener("DOMContentLoaded", startLoader);
})();
