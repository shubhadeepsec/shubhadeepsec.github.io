/* VOIDSEC portfolio — plain HTML/CSS/JS */

(function () {
  "use strict";

  const MOBILE = window.innerWidth <= 768;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lenis = null;

  function revealStaticUI() {
    document.querySelectorAll(".social-dock, .nav-fade").forEach((el) => {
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

  // ── Lenis ─────────────────────────────────────────────────────
  function initLenis() {
    const canSmooth = !MOBILE && !REDUCED && typeof Lenis !== "undefined" && typeof gsap !== "undefined";

    if (canSmooth) {
      lenis = new Lenis({
        duration: 1.6,
        smoothWheel: true,
        wheelMultiplier: 1.5,
      });

      if (typeof ScrollTrigger !== "undefined") {
        lenis.on("scroll", ScrollTrigger.update);
      }
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    document.querySelectorAll("[data-scroll]").forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("data-scroll");
        const target = href && document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { duration: 1.4 });
        } else {
          target.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
        }
      });
    });
  }

  // ── Preloader ────────────────────────────────────────────────
  function initPreloader() {
    const pre = document.getElementById("preloader");
    const line = document.getElementById("preLine");
    if (!pre || !line) {
      runInitialFX();
      return;
    }
    if (REDUCED || typeof gsap === "undefined") {
      pre.remove();
      runInitialFX();
      return;
    }

    pre.classList.add("preloader--active");

    const lines = [
      "$ ./voidsec --init",
      "> mounting kernel modules ... ok",
      "> loading exploit db ... ok",
      "> establishing tunnel ... ok",
      "> welcome, guest",
    ];

    let i = 0;
    const step = () => {
      if (i < lines.length) {
        line.textContent += (i ? "\n" : "") + lines[i];
        i++;
        setTimeout(step, i === lines.length ? 400 : 160);
      } else {
        setTimeout(() => {
          pre.classList.add("preloader--done");
          setTimeout(() => {
            pre.remove();
            runInitialFX();
          }, 650);
        }, 250);
      }
    };
    step();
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

    gsap.to("body", { backgroundColor: "#0a0a0a", duration: 0.6, delay: 0.4 });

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

    gsap.fromTo(".hero__eyebrow", { autoAlpha: 0, y: 24 }, {
      autoAlpha: 1, y: 0, duration: 0.7, delay: 0.15, ease: "power3.out",
    });
    gsap.fromTo([".hero__tagline", ".hero__stats", ".hero__actions"], { autoAlpha: 0, y: 42 }, {
      autoAlpha: 1, y: 0, duration: 0.85, delay: 0.75, stagger: 0.1, ease: "power3.out",
    });

    setTimeout(() => {
      initSplitText();
      initScrollFX();
      if (MOBILE) revealStaticUI();
    }, 700);
  }

  // ── Scroll split text ─────────────────────────────────────────
  function initSplitText() {
    if (MOBILE || REDUCED || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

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
    if (REDUCED || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    const progress = document.querySelector(".scroll-progress");
    if (progress) {
      gsap.fromTo(progress, { scaleX: 0 }, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.3,
        },
      });
    }

    gsap.to(".grid-bg", {
      yPercent: 14,
      ease: "none",
      scrollTrigger: { trigger: ".landing-section", start: "top top", end: "bottom top", scrub: 1 },
    });

    gsap.to(".hero__content", {
      opacity: 0,
      y: 80,
      ease: "none",
      scrollTrigger: { trigger: ".landing-section", start: "top top", end: "55% top", scrub: 1 },
    });

    const revealEach = (selector, options = {}) => {
      const { start = "top 82%", y = 44, duration = 0.7, toggleActions = "play none none reverse" } = options;
      gsap.utils.toArray(selector).forEach((el) => {
        gsap.fromTo(el, { autoAlpha: 0, y }, {
          autoAlpha: 1,
          y: 0,
          duration,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el.closest(".section, .work-section, .contact-section") || el,
            start,
            toggleActions,
          },
        });
      });
    };

    const revealGroup = (selector, triggerSelector, options = {}) => {
      const targets = gsap.utils.toArray(selector);
      if (!targets.length) return;

      const {
        start = "top 78%",
        from = {},
        to = {},
        duration = 0.7,
        stagger = 0.08,
        toggleActions = "play none none reverse",
      } = options;

      gsap.fromTo(targets, { autoAlpha: 0, y: 48, ...from }, {
        autoAlpha: 1,
        y: 0,
        ...to,
        duration,
        stagger,
        ease: "power3.out",
        scrollTrigger: {
          trigger: document.querySelector(triggerSelector) || targets[0],
          start,
          toggleActions,
        },
      });
    };

    revealEach(".section__head, .work-head, .marquee", { start: "top 88%", y: 36 });
    revealGroup(".about__grid > *", ".about", { start: "top 76%", stagger: 0.12 });
    revealGroup(".stats__card > *", ".stats-section", { start: "top 72%", stagger: 0.1 });
    revealGroup(".skills__card", ".skills-section", {
      start: "top 72%",
      from: { scale: 0.96 },
      to: { scale: 1 },
      stagger: 0.06,
    });
    revealGroup(".work-box", ".work-section", {
      start: "top 88%",
      from: { y: 72 },
      stagger: 0.08,
      duration: 0.8,
    });
    revealEach(".contact__pitch", { start: "top 82%", y: 36 });
    revealEach(".contact__cta-wrap", { start: "top 82%", y: 36 });
    revealEach(".footer", { start: "top 94%", y: 28, duration: 0.6 });

    gsap.timeline({
      scrollTrigger: { trigger: ".contact-section", start: "top 78%", toggleActions: "play none none reverse" },
    })
      .fromTo(".contact-name", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" })
      .fromTo(".contact-block", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: "power3.out" }, "-=0.4");

    ScrollTrigger.refresh();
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
      help: () => "help · whoami · projects · skills · writeups · github · thm · linkedin · email · resume · clear",
      whoami: () => "Shubhadeep Mahapatra — Cybersecurity Researcher",
      projects: () => "BREAKBOT · ALERT-CORRELATE — jump to #work",
      writeups: () => "https://tryhackme.com/p/malrobust — room walkthroughs",
      skills: () => "pentest · vdp · web exploitation · osint · ai agents · python · burp · kali",
      github: () => "https://github.com/shubhadeepsec",
      thm: () => "https://tryhackme.com/p/malrobust — Top 1%",
      linkedin: () => "https://linkedin.com/in/shubhadeep-sec",
      email: () => "subhadip.sec@gmail.com",
      resume: () => "resume.pdf — grab it while it's hot",
    };

    const history = [];
    let hIdx = -1;

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" && history.length) {
        e.preventDefault();
        hIdx = hIdx < 0 ? history.length - 1 : Math.max(0, hIdx - 1);
        input.value = history[hIdx];
      } else if (e.key === "ArrowDown" && hIdx >= 0) {
        e.preventDefault();
        hIdx += 1;
        if (hIdx >= history.length) { hIdx = -1; input.value = ""; }
        else input.value = history[hIdx];
      }
    });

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
        history.push(cmd);
        hIdx = -1;
      }
      input.value = "";
    });
  }

  // ── Nav scroll-spy ────────────────────────────────────────────
  function initNavSpy() {
    const links = [...document.querySelectorAll(".header__link[data-scroll]")];
    const sections = links
      .map((l) => ({ link: l, sec: document.querySelector(l.dataset.scroll) }))
      .filter((m) => m.sec);
    if (!sections.length) return;

    const onScroll = () => {
      let active = sections[0];
      for (const m of sections) {
        if (m.sec.getBoundingClientRect().top <= 140) active = m;
      }
      sections.forEach((m) => m.link.classList.toggle("header__link--active", m === active));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ── Mobile menu ─────────────────────────────────────────────
  function initMobileMenu() {
    const btn = document.querySelector(".header__menu-btn");
    const nav = document.querySelector(".header__nav");
    if (!btn || !nav) return;

    const toggle = () => {
      const isOpen = nav.classList.toggle("header__nav--open");
      btn.setAttribute("aria-expanded", isOpen);
      document.body.style.overflow = isOpen ? "hidden" : "";
    };

    btn.addEventListener("click", toggle);

    nav.querySelectorAll(".header__link").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("header__nav--open");
        btn.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // ── Magnetic buttons ────────────────────────────────────────
  function initMagneticButtons() {
    document.querySelectorAll(".btn").forEach((btn) => {
      const onMove = (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
      };
      const onLeave = () => {
        btn.style.transform = "";
      };
      btn.addEventListener("mousemove", onMove);
      btn.addEventListener("mouseleave", onLeave);
    });
  }

  // ── Cursor glow + reticle ───────────────────────────────────
  function initCursorGlow() {
    if (REDUCED || window.matchMedia("(pointer: coarse)").matches) return;

    const cursor = document.createElement("div");
    cursor.className = "cursor-glow";
    document.body.appendChild(cursor);

    const reticle = document.createElement("div");
    reticle.className = "cursor-reticle";
    document.body.appendChild(reticle);
    document.body.classList.add("has-custom-cursor");

    const interactive = "a, button, .work-box, input, .header__link, .skills__card";
    document.addEventListener("mouseover", (e) => {
      reticle.classList.toggle("is-active", !!e.target.closest(interactive));
    });

    let x = 0, y = 0, tx = 0, ty = 0;
    document.addEventListener("mousemove", (e) => {
      x = e.clientX;
      y = e.clientY;
      reticle.style.transform = `translate(${x}px, ${y}px)`;
    });
    const tick = () => {
      tx += (x - tx) * 0.12;
      ty += (y - ty) * 0.12;
      cursor.style.transform = `translate(${tx}px, ${ty}px)`;
      requestAnimationFrame(tick);
    };
    tick();
  }

  // ── Init ──────────────────────────────────────────────────────
  function initSite() {
    document.getElementById("year").textContent = String(new Date().getFullYear());
    initLenis();
    initTerminal();
    initWorkFlip();
    initNavSpy();
    initMobileMenu();
    initMagneticButtons();
    initCursorGlow();
    initPreloader();
  }

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  document.addEventListener("DOMContentLoaded", initSite);
})();
