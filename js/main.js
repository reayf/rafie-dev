/* =========================================================
   MAIN.JS — Quiet-Luxury Editorial Preview Hub Controller
   ========================================================= */
(() => {
  "use strict";

  const S = window.SITE || {};
  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const esc = (str) =>
    String(str ?? "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[m]));

  /* ---------- 1. Toast Notification ---------- */
  const toastEl = $("#toast");
  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2400);
  }

  /* ---------- 2. Auto-Lite FPS Guard ---------- */
  let lowFpsStreak = 0;
  let fpsLast = performance.now();
  let fpsFrames = 0;
  function monitorFps(now) {
    fpsFrames++;
    if (now - fpsLast >= 1000) {
      const fps = (fpsFrames * 1000) / (now - fpsLast);
      fpsFrames = 0;
      fpsLast = now;
      if (fps < 38 && !document.hidden) {
        if (++lowFpsStreak >= 2 && !document.body.classList.contains("lite")) {
          document.body.classList.add("lite");
          window.__liteChanged?.();
        }
      } else {
        lowFpsStreak = 0;
      }
    }
    if (lowFpsStreak < 2) requestAnimationFrame(monitorFps);
  }
  requestAnimationFrame(monitorFps);

  /* ---------- 2B. Adaptive Single-Orb Morphing Custom Cursor ---------- */
  (() => {
    const cursor = $(".cursor");
    const isFinePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!cursor || !isFinePointer) return;

    const orb = $(".cursor__orb", cursor);
    if (!orb) return;

    const reducedCursorMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mx = innerWidth / 2;
    let my = innerHeight / 2;
    let rx = mx;
    let ry = my;
    let lastAngle = 0;
    let visible = false;

    const HOVERABLE =
      "a, button, input, textarea, [role='button'], img, svg, .pc-slide, .pc-card__visual, .hero-widget, .bento-card, .idcard, .dm-btn, .pc-dot";

    const updateCursorTarget = (target) => {
      if (!target || typeof target.closest !== "function") return;
      const hoverEl = target.closest(HOVERABLE);
      cursor.classList.toggle("is-hover", !!hoverEl);
    };

    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        mx = e.clientX;
        my = e.clientY;
        if (!visible) {
          visible = true;
          rx = mx;
          ry = my;
          cursor.classList.add("is-ready");
        }
        updateCursorTarget(e.target);
      },
      { passive: true }
    );

    addEventListener("pointerover", (e) => updateCursorTarget(e.target), { passive: true });
    addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      cursor.classList.add("is-down");
    });
    addEventListener("pointerup", () => cursor.classList.remove("is-down"));
    document.addEventListener("mouseleave", () => {
      visible = false;
      cursor.classList.remove("is-ready");
    });

    (function cursorLoop() {
      const dx = mx - rx;
      const dy = my - ry;
      rx += dx * 0.28;
      ry += dy * 0.28;

      const dist = Math.hypot(dx, dy);
      if (dist > 0.5) {
        lastAngle = Math.atan2(dy, dx) * (180 / Math.PI);
      }

      if (!reducedCursorMotion && dist > 0.7) {
        const stretchBase = cursor.classList.contains("is-hover") ? 0.22 : 0.52;
        const stretch = (Math.min(dist, 90) / 90) * stretchBase;
        const sx = 1 + stretch;
        const sy = 1 - stretch * 0.42;
        orb.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${lastAngle.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      } else {
        orb.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      requestAnimationFrame(cursorLoop);
    })();
  })();

  /* ---------- 3. 3-Theme DOT MATRIX Switcher (Light / Dark / Playful) ---------- */
  const THEMES = ["forest", "obsidian", "playful"];
  const THEME_META = {
    forest: "#1a3c2f",
    obsidian: "#0B0A09",
    playful: "#FEF9C3",
  };
  const THEME_LABELS = {
    forest: "Light — Forest Mist",
    obsidian: "Dark — Obsidian & Champagne",
    playful: "Playful — Neobrutalism",
  };

  /* Reversible Dynamic Fun Copy — strictly active ONLY when data-theme="playful" */
  const PLAYFUL_COPY_RULES = [
    { sel: "#statusText", html: "Rafie · Ngajarin mesin mikir di ITS (kadang nurut)" },
    { sel: ".hero__title", html: "Bikin AI beneran &amp; <em>web anti-ngantuk.</em>" },
    {
      sel: "#heroSubline",
      html: "Anak RKA ITS yang hobi nyulap kertas HVS jadi keyboard, ngerem jari doomscrolling, dan ngerakit web tanpa template pasaran.",
    },
    { sel: ".btn--hero-primary > span", html: "Intip Eksperimen" },
    { sel: ".btn--hero-secondary > span", html: "Siapa Nih?" },
    { sel: ".works-topbar__title", html: "Bukan Sekadar <em>Wacana</em>" },
    { sel: "#experience .section-title", html: "Jejak <em>Ngulik</em>" },
    {
      sel: "#experience .section-sub",
      html: "Riwayat begadang produktif: dari sinyal medis, CCTV pintar, sampai aplikasi anti-rebahan.",
    },
    { sel: "#explore .section-title", html: "Bongkar dapur <em>&amp;&amp; sapa dulu</em>" },
    { sel: "#contact .contact-card__title", html: "Ayo bikin sesuatu yang <em>nggak ngebosenin.</em>" },
    {
      sel: "#contact .contact-card__sub",
      html: "Klik topik di bawah biar nggak bingung mulai chat dari mana, atau langsung comot email gw.",
    },
    { sel: ".page-banner .section-title", matchOrig: "Behind the", html: "Di Balik <em>Layar</em>" },
    { sel: ".page-banner .section-title", matchOrig: "Curated", html: "6 Repo yang <em>Beneran Jalan</em>" },
    { sel: ".page-banner .section-title", matchOrig: "What Powers", html: "Senjata <em>Tempur Harian</em>" },
    { sel: ".page-banner .section-title", matchOrig: "Words That", html: "Tembok <em>Jejak Netizen</em>" },
  ];

  // Snapshot pristine formal HTML once before any theme swap or text-scramble runs
  PLAYFUL_COPY_RULES.forEach((rule) => {
    $$(rule.sel).forEach((el) => {
      if (el.dataset.origHtml === undefined) {
        el.dataset.origHtml = el.innerHTML;
      }
    });
  });

  let hidePlayfulTooltip = () => {};

  function syncPlayfulExperience(theme) {
    const isPlayful = theme === "playful";

    // 1. Toggle Neobrutalist stickers (rendered ONLY in playful mode)
    $$(".nb-sticker").forEach((el) => {
      el.hidden = !isPlayful;
    });

    // 2. Swap or restore formal vs. playful copy cleanly
    PLAYFUL_COPY_RULES.forEach((rule) => {
      $$(rule.sel).forEach((el) => {
        const orig = el.dataset.origHtml ?? el.innerHTML;
        if (rule.matchOrig && !orig.includes(rule.matchOrig)) return;
        if (el._decryptRaf) {
          cancelAnimationFrame(el._decryptRaf);
          el._decryptRaf = 0;
        }
        const targetHtml = isPlayful ? rule.html : orig;
        if (el.innerHTML !== targetHtml) {
          el.innerHTML = targetHtml;
        }
      });
    });

    if (!isPlayful) {
      hidePlayfulTooltip();
    }
  }

  function syncPaletteUI(theme) {
    $$(".dm-btn[data-theme-set]").forEach((btn) => {
      const active = btn.dataset.themeSet === theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme && THEME_META[theme]) metaTheme.setAttribute("content", THEME_META[theme]);
    syncPlayfulExperience(theme);
  }

  function applyTheme(theme) {
    if (!THEMES.includes(theme)) theme = "forest";
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme_v3", theme);
    } catch (e) {}
    syncPaletteUI(theme);
    window.__recolor?.();
    window.__redrawLanyard?.();
  }

  function setThemeWithTransition(theme, originEvent) {
    if (!THEMES.includes(theme)) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced || !originEvent) {
      applyTheme(theme);
      return;
    }
    const x = originEvent.clientX ?? innerWidth / 2;
    const y = originEvent.clientY ?? 28;
    const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const vt = document.startViewTransition(() => applyTheme(theme));
    vt.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 520,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
  }

  /* ---------- 3B. Playful Stickers, Confetti Burst & Honest Tooltips (WCAG 1.4.13) ---------- */
  (() => {
    const STICKER_LINES = {
      hero: [
        "⚡ 100% Zero Template",
        "🧠 AI + Web Tanpa Drama",
        "🚀 Vanilla JS Murni!",
        "🛠️ 6 Repo Asli di GitHub",
      ],
      coffee: [
        "☕ Ditenagai Kopi & Jurnal",
        "🌙 SKS? Sistem Cicil Santai!",
        "📐 Matriks & Piksel Presisi",
        "🍜 Mie Instan Approved",
      ],
      works: [
        "🎯 Klik Stiker = Dopamin!",
        "✨ Semua Repo Bisa Diuji",
        "🔥 Bukan Proyek Tutorial",
        "🧪 Dari Lab Sampai Deploy",
      ],
      contact: [
        "🤝 Gas Ngulik Bareng!",
        "📬 Fast Response (Kecuali Kelas)",
        "💼 Open for AI/Web Intern!",
        "👋 Jangan Sungkan Sapa!",
      ],
    };

    const CONFETTI_COLORS = ["#FF4D8D", "#FACC15", "#38BDF8", "#A3E635"];

    function spawnPlayfulConfetti(originEl) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = originEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const count = 14;

      for (let i = 0; i < count; i++) {
        const dot = document.createElement("i");
        dot.className = "nb-confetti";
        dot.setAttribute("aria-hidden", "true");
        dot.style.left = `${cx}px`;
        dot.style.top = `${cy}px`;
        dot.style.backgroundColor = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        if (i % 3 === 0) dot.style.borderRadius = "999px";
        document.body.appendChild(dot);

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const dist = 42 + Math.random() * 58;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 18;
        const rot = (Math.random() - 0.5) * 260;

        if (dot.animate) {
          const anim = dot.animate(
            [
              { transform: "translate(-50%, -50%) scale(0.5) rotate(0deg)", opacity: 1 },
              {
                transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(1) rotate(${rot.toFixed(0)}deg)`,
                opacity: 1,
                offset: 0.65,
              },
              {
                transform: `translate(calc(-50% + ${(dx * 1.15).toFixed(1)}px), calc(-50% + ${(dy + 26).toFixed(1)}px)) scale(0.2) rotate(${(rot * 1.3).toFixed(0)}deg)`,
                opacity: 0,
              },
            ],
            { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
          );
          anim.onfinish = () => dot.remove();
        }
        setTimeout(() => dot.remove(), 700);
      }
    }

    $$(".nb-sticker").forEach((sticker) => {
      sticker.addEventListener("click", () => {
        if (root.getAttribute("data-theme") !== "playful") return;
        const key = sticker.dataset.sticker || "hero";
        const pool = STICKER_LINES[key] || STICKER_LINES.hero;
        const nextIdx = ((Number(sticker.dataset.idx) || 0) + 1) % pool.length;
        sticker.dataset.idx = String(nextIdx);

        const labelEl = $("span", sticker) || sticker;
        labelEl.textContent = pool[nextIdx];

        sticker.classList.remove("is-bouncing");
        void sticker.offsetWidth;
        sticker.classList.add("is-bouncing");

        spawnPlayfulConfetti(sticker);
        showToast(`🎉 ${pool[nextIdx]}`);
      });
    });

    // WCAG 1.4.13 Honest Tooltips (hoverable, Escape-dismissible, aria-describedby)
    const tipEl = document.createElement("div");
    tipEl.id = "playfulTooltip";
    tipEl.className = "nb-tooltip";
    tipEl.setAttribute("role", "tooltip");
    tipEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(tipEl);

    const TIP_TRIGGER_SEL = [
      ".hw-bar-row",
      ".hw-pill",
      ".teaser-pill",
      ".work-tag",
      ".arsenal-chip",
      ".tl-skills__item",
      ".pc-card__hook",
      ".pc-card__ext",
      ".pc-card__case",
      "#copyEmail",
      "#cmdTrigger",
      "#pcToggleBtn",
      ".btn--hero-primary",
      ".works-explore",
    ].join(", ");

    function getHonestTooltip(el) {
      if (el.id === "copyEmail") return "Tenang, bukan jebakan newsletter mingguan.";
      if (el.id === "cmdTrigger") return "Jalan pintas buat yang males scroll panjang.";
      if (el.id === "pcToggleBtn") return "Pusing muter terus? Berhentiin aja di sini.";
      if (el.classList.contains("btn--hero-primary")) return "Langsung ke bukti nyata, skip basa-basi.";
      if (el.classList.contains("works-explore")) return "Lihat semua 6 repo — nggak ada yang cuma README kosong.";
      if (el.classList.contains("hw-pill")) return "6 proyek rilis beneran, bukan mangkrak di folder lokal.";
      if (el.classList.contains("pc-card__case")) return "Intip arsitektur & cara kerjanya tanpa jargon ribet.";
      if (el.classList.contains("pc-card__ext")) {
        return /live/i.test(el.textContent)
          ? "Beneran live di cloud — silakan diutak-atik!"
          : "Kode asli terbuka di GitHub, bukan sekadar mockup.";
      }

      const t = (el.textContent || "").toLowerCase();
      if (/python/.test(t)) return "Python: 80% ngurus tensor & data, 20% debat sama pip.";
      if (/pytorch|tensorflow|keras|cnn|tinyml|ml/.test(t)) return "Ngelatih model sampai kipas laptop bunyi kayak jet.";
      if (/yolo|mediapipe|aruco|vision|signal|cv|bytetrack/.test(t)) return "Ngajarin kamera bedain objek asli sama bayangan tembok.";
      if (/kotlin|compose|android|room/.test(t)) return "Native Android murni demi ngerem jempol doomscrolling.";
      if (/\bgo\b|gin/.test(t)) return "Backend Go biar response time lebih cepat dari kedipan mata.";
      if (/react|flutter|gradio|tailwind|web/.test(t)) return "Antarmuka rapi biar hasil riset nyaman dipakai manusia.";
      if (/firebase|gemini|modal|cloud|ocr/.test(t)) return "Integrasi cloud & AI praktis biar langsung bisa diuji.";
      if (/git|vscode|docker|linux|figma|cursor|colab/.test(t)) return "Senjata harian wajib sebelum gelas kopi pertama habis.";
      return "Dipakai beneran di proyek, bukan sekadar pajangan CV.";
    }

    let activeTrigger = null;
    let prevDescribedBy = null;
    let closeTimer = 0;

    function positionTooltip(trigger) {
      const r = trigger.getBoundingClientRect();
      const tr = tipEl.getBoundingClientRect();
      const pad = 12;
      let left = r.left + r.width / 2 - tr.width / 2;
      left = Math.max(pad, Math.min(innerWidth - tr.width - pad, left));
      let top = r.top - tr.height - 10;
      if (top < pad) top = r.bottom + 10;
      tipEl.style.left = `${Math.round(left)}px`;
      tipEl.style.top = `${Math.round(top)}px`;
    }

    function showPlayfulTooltip(trigger) {
      if (root.getAttribute("data-theme") !== "playful") return;
      const msg = getHonestTooltip(trigger);
      if (!msg) return;
      clearTimeout(closeTimer);

      if (activeTrigger && activeTrigger !== trigger) {
        if (prevDescribedBy === null) activeTrigger.removeAttribute("aria-describedby");
        else activeTrigger.setAttribute("aria-describedby", prevDescribedBy);
      }

      activeTrigger = trigger;
      prevDescribedBy = trigger.getAttribute("aria-describedby");
      if (!prevDescribedBy) trigger.setAttribute("aria-describedby", "playfulTooltip");

      tipEl.textContent = msg;
      tipEl.classList.add("is-open");
      tipEl.setAttribute("aria-hidden", "false");
      positionTooltip(trigger);
    }

    hidePlayfulTooltip = () => {
      clearTimeout(closeTimer);
      if (activeTrigger) {
        if (prevDescribedBy === null) activeTrigger.removeAttribute("aria-describedby");
        else activeTrigger.setAttribute("aria-describedby", prevDescribedBy);
        activeTrigger = null;
        prevDescribedBy = null;
      }
      tipEl.classList.remove("is-open");
      tipEl.setAttribute("aria-hidden", "true");
    };

    function scheduleHideTooltip() {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => hidePlayfulTooltip(), 110);
    }

    document.addEventListener("pointerover", (e) => {
      if (root.getAttribute("data-theme") !== "playful") return;
      if (tipEl.contains(e.target)) {
        clearTimeout(closeTimer);
        return;
      }
      const trigger = e.target.closest?.(TIP_TRIGGER_SEL);
      if (trigger) showPlayfulTooltip(trigger);
    });

    document.addEventListener("pointerout", (e) => {
      if (!activeTrigger) return;
      const toEl = e.relatedTarget;
      if (toEl && (activeTrigger.contains(toEl) || tipEl.contains(toEl))) return;
      if (activeTrigger.contains(e.target) || tipEl.contains(e.target)) {
        scheduleHideTooltip();
      }
    });

    document.addEventListener("focusin", (e) => {
      if (root.getAttribute("data-theme") !== "playful") return;
      const trigger = e.target.closest?.(TIP_TRIGGER_SEL);
      if (trigger) showPlayfulTooltip(trigger);
    });

    document.addEventListener("focusout", (e) => {
      if (activeTrigger && activeTrigger.contains(e.target)) {
        hidePlayfulTooltip();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && tipEl.classList.contains("is-open")) {
        hidePlayfulTooltip();
      }
    });

    addEventListener("scroll", () => {
      if (tipEl.classList.contains("is-open")) hidePlayfulTooltip();
    }, { passive: true });
  })();

  syncPaletteUI(root.getAttribute("data-theme") || "forest");
  $$(".dm-btn[data-theme-set]").forEach((btn) => {
    btn.addEventListener("click", (e) => setThemeWithTransition(btn.dataset.themeSet, e));
  });

  // Sync theme override across multiple open tabs
  addEventListener("storage", (e) => {
    if (e.key === "theme_v3" && e.newValue && THEMES.includes(e.newValue)) {
      applyTheme(e.newValue);
    }
  });

  /* ---------- 4. Minimalist Transparent Navbar, Scroll State & More Menu ---------- */
  const topBar = $("#nav");
  const progressBar = $("#progressBar");
  const heroSection = $("#hero") || $(".page-banner");

  function updateScrollProgress() {
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / max));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (topBar && topBar.classList.contains("top-bar--transparent")) {
      const threshold = heroSection ? Math.min(480, Math.max(220, heroSection.offsetHeight * 0.52)) : 80;
      topBar.classList.toggle("is-scrolled", scrollY > threshold);
    }
  }
  addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Fallback for browsers where CSS scroll-state container queries aren't supported
  if (topBar) {
    let lastY = scrollY;
    addEventListener(
      "scroll",
      () => {
        const y = Math.max(
          0,
          Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)
        );
        if (y === lastY) return;
        const hideThreshold = heroSection
          ? Math.max(240, heroSection.offsetHeight * 0.52)
          : topBar.offsetHeight * 2;
        topBar.classList.toggle("is-hidden", y > lastY && y > hideThreshold);
        lastY = y;
      },
      { passive: true }
    );
  }

  // Active nav link observer
  const navLinks = $$(".nav-pill__link[data-nav]");
  const observedSections = ["hero", "works", "experience", "about", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (observedSections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = en.target.id === "contact" ? "about" : en.target.id;
          navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === id));
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    observedSections.forEach((sec) => navObs.observe(sec));
  }

  // More Dropdown Menu & Mobile Hamburger Drawer
  const moreBtn = $("#moreBtn");
  const morePopover = $("#morePopover");
  const navBurger = $("#navBurger");
  const mobileNavMenu = $("#mobileNavMenu");

  function closeMoreMenu() {
    if (!morePopover || !moreBtn) return;
    morePopover.hidden = true;
    moreBtn.setAttribute("aria-expanded", "false");
  }

  function closeMobileNav() {
    if (!mobileNavMenu || !navBurger) return;
    mobileNavMenu.hidden = true;
    navBurger.setAttribute("aria-expanded", "false");
    topBar?.classList.remove("is-menu-open");
  }

  if (moreBtn && morePopover) {
    moreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeMobileNav();
      const nextOpen = morePopover.hidden;
      morePopover.hidden = !nextOpen;
      moreBtn.setAttribute("aria-expanded", String(nextOpen));
    });
    morePopover.addEventListener("click", () => closeMoreMenu());
  }

  if (navBurger && mobileNavMenu) {
    navBurger.addEventListener("click", (e) => {
      e.stopPropagation();
      closeMoreMenu();
      const nextOpen = mobileNavMenu.hidden;
      mobileNavMenu.hidden = !nextOpen;
      navBurger.setAttribute("aria-expanded", String(nextOpen));
      topBar?.classList.toggle("is-menu-open", nextOpen);
    });
    mobileNavMenu.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMobileNav();
    });
    addEventListener("resize", () => {
      if (innerWidth >= 768 && !mobileNavMenu.hidden) closeMobileNav();
    }, { passive: true });
  }

  document.addEventListener("click", (e) => {
    if (morePopover && !morePopover.hidden && !morePopover.contains(e.target) && e.target !== moreBtn) {
      closeMoreMenu();
    }
    if (mobileNavMenu && !mobileNavMenu.hidden && !topBar?.contains(e.target)) {
      closeMobileNav();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (morePopover && !morePopover.hidden) closeMoreMenu();
      if (mobileNavMenu && !mobileNavMenu.hidden) {
        closeMobileNav();
        navBurger?.focus();
      }
    }
  });

  /* ---------- 5. Pointer-Reactive Specular Rim Lighting ---------- */
  function attachSpecularTracking(scope = document) {
    $$(".specular-card", scope).forEach((card) => {
      if (card.dataset.specBound) return;
      card.dataset.specBound = "1";
      card.addEventListener(
        "pointermove",
        (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${Math.round(e.clientX - r.left)}px`);
          card.style.setProperty("--my", `${Math.round(e.clientY - r.top)}px`);
        },
        { passive: true }
      );
    });
  }

  /* ---------- 6. Hero Socials, Surabaya Live Clock & 4-Column Preview Strip ---------- */
  const SOCIAL_ICONS = {
    GitHub: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>`,
    LinkedIn: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
    Instagram: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
    WhatsApp: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  };

  function renderSocials(container, iconOnly = false) {
    if (!container || !Array.isArray(S.socials)) return;
    container.innerHTML = S.socials
      .map(
        (soc) => `
      <a href="${esc(soc.url)}" target="_blank" rel="noopener"
        class="${iconOnly ? "social-circle" : "social-icon"}"
        aria-label="${esc(soc.label)}" title="${esc(soc.label)}">
        ${SOCIAL_ICONS[soc.label] || ""}
        ${iconOnly ? "" : `<span>${esc(soc.label)}</span>`}
      </a>`
      )
      .join("");
  }
  renderSocials($("#heroSocials"), true);
  renderSocials($("#socials"), false);

  function updateLocalClock() {
    const el = $("#localTime");
    if (!el) return;
    const now = new Date();
    const hour = now.getHours();
    let greeting = "Selamat malam 🌙";
    if (hour >= 4 && hour < 11) greeting = "Selamat pagi ☀️";
    else if (hour >= 11 && hour < 15) greeting = "Selamat siang 🌤️";
    else if (hour >= 15 && hour < 18) greeting = "Selamat sore 🌇";
    try {
      const fmt = new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now);
      el.textContent = `${fmt} · ${greeting}`;
    } catch (e) {
      el.textContent = greeting;
    }
  }
  updateLocalClock();
  setInterval(updateLocalClock, 30000);

  const previewStripEl = $("#previewStrip");
  if (previewStripEl && Array.isArray(S.previewStrip)) {
    previewStripEl.innerHTML = S.previewStrip
      .map(
        (item) => `
      <a href="${esc(item.href)}" class="strip-card">
        <span class="strip-card__meta">${esc(item.meta)}</span>
        <strong class="strip-card__title">${esc(item.title)}</strong>
        <span class="strip-card__detail">${esc(item.detail)} →</span>
      </a>`
      )
      .join("");
  }

  /* ---------- 7. Curated Work Preview Hub & Interactive Mockup Screens ---------- */
  const workTabsEl = $("#workTabs");
  const worksGridEl = $("#worksGrid");
  const otherWorksGridEl = $("#otherWorksGrid");
  let activeCategory = "all";

  function buildMockupVisual(p, tabIdx = 0) {
    if (p.visualMode === "ketik") {
      return `
        <div class="vis-stage vis-stage--sheet">
          <div class="vis-sheet-frame">
            <img src="${esc(p.images?.sheet || "assets/projects/ketik-qwerty.png")}" alt="Lembar Keyboard Kertas ArUco KetikKertas" width="640" height="452" loading="lazy" />
          </div>
          <div class="vis-foot">
            <span>4 ArUco Homography</span>
            <span>MediaPipe 21-Keypoints</span>
            <span>Audio Tap ML</span>
          </div>
        </div>`;
    }

    if (p.visualMode === "scrollguard") {
      return `
        <div class="vis-stage vis-stage--android">
          <div class="vis-emblem-row">
            <div class="vis-emblem vis-emblem--dark">
              <img src="${esc(p.logo || "assets/projects/scrollguard-logo.svg")}" alt="Logo ScrollGuard" width="44" height="44" />
            </div>
            <div>
              <strong>SCROLLGUARD · ANDROID</strong>
              <span>AccessibilityService · Room DB</span>
            </div>
          </div>
          <div class="vis-pill-mock" aria-label="Pratinjau floating pill ScrollGuard">
            <span class="vis-pill-dot"></span>
            <span class="vis-pill-metric">0.42 km scrolled</span>
            <span class="vis-pill-chip">Focus Mode</span>
          </div>
          <div class="vis-foot">
            <span>Floating Odometer</span>
            <span>Strict Friction Lock</span>
            <span>Jetpack Compose</span>
          </div>
        </div>`;
    }

    if (p.visualMode === "hyposense") {
      if (tabIdx === 1) {
        return `<img src="${esc(p.images?.arch || "assets/hyposense-arch.png")}" alt="Arsitektur Sistem HypoSense" width="640" height="360" loading="lazy" />`;
      }
      return `
        <div class="vis-stage vis-stage--hypo">
          <div class="vis-emblem-row">
            <div class="vis-emblem">
              <img src="${esc(p.logo || "assets/hyposense-logo.png")}" alt="Logo HypoSense" width="44" height="44" />
            </div>
            <div>
              <strong>HYPOSENSE WEARABLE</strong>
              <span>ESP32-C3 · MAX30105 + MQ-138</span>
            </div>
          </div>
          <svg class="vis-wave" viewBox="0 0 360 92" fill="none" aria-label="Sinyal PPG dan PRV HypoSense">
            <line x1="0" y1="46" x2="360" y2="46" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="4 4"/>
            <path d="M0 52 L42 52 L54 44 L64 62 L76 16 L88 74 L98 46 L112 52 L162 52 L174 42 L184 60 L196 14 L208 72 L218 46 L232 52 L282 52 L294 43 L304 61 L316 18 L328 70 L338 46 L360 52"
              stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <div class="vis-foot">
            <span>PPG → PRV</span>
            <span>BLE 5s Stream</span>
            <span>Flutter · Supabase</span>
          </div>
        </div>`;
    }

    if (p.visualMode === "fashion") {
      const samples = p.images?.samples || [
        "assets/projects/fashion-0.png",
        "assets/projects/fashion-7.png",
        "assets/projects/fashion-8.png",
      ];
      const labels = ["T-shirt/top", "Sneaker", "Bag"];
      return `
        <div class="vis-stage">
          <div class="vis-emblem-row">
            <div class="vis-emblem vis-emblem--dark">
              <img src="${esc(p.logo || "assets/projects/fashion-logo.svg")}" alt="Logo Fashion-MNIST Classifier" width="44" height="44" />
            </div>
            <div>
              <strong>FASHION-MNIST CNN</strong>
              <span>TensorFlow · Gradio · Modal</span>
            </div>
          </div>
          <div class="vis-samples">
            ${samples
              .map(
                (src, i) => `
              <figure class="vis-sample">
                <img src="${esc(src)}" alt="Sampel ${esc(labels[i] || "Fashion")}" width="56" height="56" loading="lazy" />
                <figcaption>${esc(labels[i] || "")}</figcaption>
              </figure>`
              )
              .join("")}
          </div>
          <div class="vis-foot">
            <span>10 Apparel Classes</span>
            <span>28×28 Preprocess</span>
            <span>Serverless Modal</span>
          </div>
        </div>`;
    }

    if (p.visualMode === "spatiotemporal") {
      return `
        <div class="vis-stage vis-stage--radar">
          <div class="vis-emblem-row">
            <div class="vis-emblem vis-emblem--dark">
              <img src="${esc(p.logo || "assets/projects/spatiotemporal-logo.svg")}" alt="Logo Spatiotemporal Crowd Analytics" width="44" height="44" />
            </div>
            <div>
              <strong>SPATIOTEMPORAL ANALYTICS</strong>
              <span>Go Gin · YOLOv8 · DeepSTPP</span>
            </div>
          </div>
          <svg class="vis-radar" viewBox="0 0 360 132" fill="none" aria-label="Visualisasi trajektori dan prediksi hotspot DeepSTPP">
            <rect x="10" y="8" width="340" height="116" rx="12" stroke="currentColor" stroke-opacity="0.12"/>
            <line x1="10" y1="66" x2="350" y2="66" stroke="currentColor" stroke-opacity="0.08"/>
            <line x1="180" y1="8" x2="180" y2="124" stroke="currentColor" stroke-opacity="0.08"/>
            <circle cx="242" cy="56" r="34" fill="var(--accent)" fill-opacity="0.14" stroke="var(--accent)" stroke-opacity="0.55" stroke-dasharray="4 4"/>
            <circle cx="242" cy="56" r="15" fill="var(--accent)" fill-opacity="0.28"/>
            <path d="M46 104 Q112 74 168 68 T242 56" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M74 28 Q142 46 190 52 T242 56" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="5 5"/>
            <circle cx="242" cy="56" r="5" fill="var(--accent)"/>
          </svg>
          <div class="vis-foot">
            <span>Go Gin Gateway</span>
            <span>YOLOv8 + ByteTrack</span>
            <span>DeepSTPP Hotspot</span>
          </div>
        </div>`;
    }

    return `
      <div class="vis-stage">
        <div class="vis-emblem-row">
          <div class="vis-emblem vis-emblem--dark">
            <img src="${esc(p.logo || "assets/projects/expense-logo.svg")}" alt="Logo ExpenseTracker" width="44" height="44" />
          </div>
          <div>
            <strong>EXPENSETRACKER</strong>
            <span>React · Firebase · Gemini OCR</span>
          </div>
        </div>
        <div class="sim-bars">
          <span class="sim-bar" style="height:42%"></span>
          <span class="sim-bar" style="height:68%"></span>
          <span class="sim-bar" style="height:50%"></span>
          <span class="sim-bar is-peak" style="height:92%"></span>
          <span class="sim-bar" style="height:60%"></span>
          <span class="sim-bar is-peak" style="height:76%"></span>
        </div>
        <div class="vis-foot">
          <span>Receipt AI OCR</span>
          <span>Firebase Real-Time</span>
          <span>traker-pengeluaran</span>
        </div>
      </div>`;
  }

  function getMockupTabs(p) {
    if (p.visualMode === "hyposense") return ["Visual Preview", "Diagram Sistem"];
    return [];
  }

  function renderWorkTabs() {
    if (!workTabsEl || !Array.isArray(S.projectCategories)) return;
    workTabsEl.innerHTML = S.projectCategories
      .map(
        (cat) => `
      <button type="button" role="tab" aria-selected="${cat.id === activeCategory}"
        class="filter-pill ${cat.id === activeCategory ? "is-active" : ""}"
        data-cat="${esc(cat.id)}">
        ${esc(cat.label)}
      </button>`
      )
      .join("");

    $$(".filter-pill", workTabsEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        renderWorkTabs();
        renderWorks();
      });
    });
  }

  function renderWorks() {
    if (!worksGridEl || !Array.isArray(S.projects)) return;
    const limit = Number(worksGridEl.dataset.limit) || 0;
    const fullList =
      activeCategory === "all"
        ? S.projects
        : S.projects.filter((p) => p.category === activeCategory);
    const list = limit > 0 ? fullList.slice(0, limit) : fullList;
    const remaining = limit > 0 ? fullList.slice(limit) : [];

    worksGridEl.innerHTML = list
      .map((p) => {
        const tabs = getMockupTabs(p);
        const tabsHtml = tabs.length
          ? `<div class="mockup-tabs" role="tablist" aria-label="Tampilan preview ${esc(p.title)}">
              ${tabs
                .map(
                  (t, i) => `
                <button type="button" class="mockup-tab ${i === 0 ? "is-active" : ""}"
                  data-proj="${esc(p.id)}" data-tab-idx="${i}">
                  ${esc(t)}
                </button>`
                )
                .join("")}
            </div>`
          : `<span class="mockup-tag">${esc(p.year)}</span>`;

        const logoBadge = p.logo
          ? `<span class="work-row__logo${p.logo.endsWith(".svg") ? " work-row__logo--dark" : ""}">
               <img src="${esc(p.logo)}" alt="" width="34" height="34" loading="lazy" />
             </span>`
          : "";

        const hasDistinctLive = p.link && p.link !== p.repo;
        const secondaryHref = hasDistinctLive ? p.link : p.repo;
        const secondaryLabel = hasDistinctLive ? (p.linkLabel || "Live Demo") : "GitHub";

        return `
      <article class="work-row" data-project-id="${esc(p.id)}">
        <div class="work-row__info">
          <div class="work-row__meta">
            <span>${esc(p.type)}</span>
            <span>${esc(p.year)}</span>
          </div>

          <div class="work-row__head">
            ${logoBadge}
            <h3 class="work-row__title">${esc(p.title)}</h3>
          </div>

          <p class="work-row__hook">${esc(p.hook)}</p>

          <div class="work-tags">
            ${(p.tags || [])
              .slice(0, 3)
              .map((t) => `<span class="work-tag">${esc(t)}</span>`)
              .join("")}
          </div>

          <div class="work-row__actions">
            <button type="button" class="btn btn--bevel" data-open-case="${esc(p.id)}">
              <span>Case Study</span>
              <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4.5 10h11M10.5 5l5 5-5 5"/></svg>
            </button>
            ${
              secondaryHref
                ? `<a href="${esc(secondaryHref)}" target="_blank" rel="noopener" class="work-row__link">${esc(secondaryLabel)} ↗</a>`
                : ""
            }
            ${
              hasDistinctLive && p.repo
                ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener" class="work-row__link">GitHub ↗</a>`
                : ""
            }
          </div>
        </div>

        <div class="work-row__preview specular-card">
          <div class="mockup-bar">
            <span class="mockup-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            ${tabsHtml}
          </div>

          <div class="mockup-screen" id="screen-${esc(p.id)}">
            ${buildMockupVisual(p, 0)}
          </div>
        </div>
      </article>`;
      })
      .join("");

    if (otherWorksGridEl) {
      otherWorksGridEl.innerHTML = remaining
        .map((p) => {
          const isSvg = (p.logo || "").endsWith(".svg");
          const hasLive = p.link && p.link !== p.repo;
          return `
        <article class="repo-card specular-card" data-project-id="${esc(p.id)}">
          <div class="repo-card__top">
            <span class="repo-card__logo${isSvg ? " repo-card__logo--dark" : ""}">
              ${
                p.logo
                  ? `<img src="${esc(p.logo)}" alt="Logo ${esc(p.title)}" width="38" height="38" loading="lazy" />`
                  : `<span class="repo-card__initials">${esc((p.title || "PR").slice(0, 2).toUpperCase())}</span>`
              }
            </span>
            <div class="repo-card__titles">
              <span class="repo-card__type">${esc(p.type)}</span>
              <h3 class="repo-card__title">${esc(p.title)}</h3>
            </div>
          </div>

          <p class="repo-card__line">${esc(p.hook)}</p>

          <div class="repo-card__foot">
            <button type="button" class="repo-card__btn" data-open-case="${esc(p.id)}">Case Study →</button>
            <div class="repo-card__links">
              ${hasLive ? `<a href="${esc(p.link)}" target="_blank" rel="noopener" class="repo-card__link">Live ↗</a>` : ""}
              ${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener" class="repo-card__link">GitHub ↗</a>` : ""}
            </div>
          </div>
        </article>`;
        })
        .join("");

      $$("[data-open-case]", otherWorksGridEl).forEach((btn) => {
        btn.addEventListener("click", () => openCaseStudy(btn.dataset.openCase));
      });
      attachSpecularTracking(otherWorksGridEl);
    }

    // Bind interactive preview tabs inside cards
    $$(".mockup-tab", worksGridEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        const proj = S.projects.find((item) => item.id === btn.dataset.proj);
        if (!proj) return;
        const idx = Number(btn.dataset.tabIdx) || 0;
        const parent = btn.closest(".work-row__preview");
        $$(".mockup-tab", parent).forEach((b) => b.classList.toggle("is-active", b === btn));
        const screen = $(`#screen-${proj.id}`);
        if (screen) screen.innerHTML = buildMockupVisual(proj, idx);
      });
    });

    // Bind Case Study modal triggers
    $$("[data-open-case]", worksGridEl).forEach((btn) => {
      btn.addEventListener("click", () => openCaseStudy(btn.dataset.openCase));
    });

    attachSpecularTracking(worksGridEl);
  }

  renderWorkTabs();
  renderWorks();

  /* ---------- 7B. Curved 3D Panoramic Project Carousel (Home #works) ---------- */
  (() => {
    const stage = $("#worksCarousel");
    const viewport = $("#worksViewport");
    const track = $("#worksCarouselTrack");
    const dotsEl = $("#pcDots");
    const prevBtn = $("#pcPrevBtn");
    const nextBtn = $("#pcNextBtn");
    const toggleBtn = $("#pcToggleBtn");
    const captionEl = $("#pcActiveCaption");
    const statusEl = $("#pcStatus");
    if (!stage || !viewport || !track || !Array.isArray(S.projects) || !S.projects.length) return;

    const projects = S.projects;
    const N = projects.length;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function buildSlideVisual(p) {
      if (p.visualMode === "ketik") {
        const row1 = ["Q","W","E","R","T","Y","U","I","O","P"];
        const row2 = ["A","S","D","F","G","H","J","K","L"];
        const row3 = ["Z","X","C","V","B","N","M"];
        const keyBox = (ch, x, y, w = 20) => `
          <rect x="${x}" y="${y}" width="${w}" height="20" rx="2.5" fill="#FFFFFF" stroke="#162E24" stroke-width="1.2"/>
          <text x="${x + w / 2}" y="${y + 13.5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#162E24">${ch}</text>`;
        const r1 = row1.map((c, idx) => keyBox(c, 32 + idx * 23, 44)).join("") + keyBox("DEL", 262, 44, 28);
        const r2 = row2.map((c, idx) => keyBox(c, 44 + idx * 23, 68)).join("");
        const r3 = row3.map((c, idx) => keyBox(c, 67 + idx * 23, 92)).join("");
        const marker = (mx, my, b1x, b1y, b2x, b2y) => `
          <rect x="${mx}" y="${my}" width="24" height="24" fill="#111111"/>
          <rect x="${mx + b1x}" y="${my + b1y}" width="6" height="6" fill="#FFFFFF"/>
          <rect x="${mx + b2x}" y="${my + b2y}" width="6" height="6" fill="#FFFFFF"/>`;
        return `
          <div class="pc-media pc-media--sheet">
            <svg class="pc-ketik-svg" viewBox="0 0 320 176" fill="none" role="img" aria-label="Lembar Keyboard Kertas A4 KetikKertas dengan 4 marker ArUco">
              ${marker(14, 10, 5, 5, 13, 13)}
              ${marker(282, 10, 13, 5, 5, 13)}
              ${marker(14, 142, 5, 13, 13, 5)}
              ${marker(282, 142, 13, 13, 5, 5)}
              ${r1}${r2}${r3}
              ${keyBox("SPASI", 104, 116, 112)}
            </svg>
          </div>`;
      }
      if (p.visualMode === "scrollguard") {
        return `
          <div class="pc-media pc-media--dark">
            <img src="${esc(p.logo || "assets/projects/scrollguard-logo.svg")}" alt="Logo ScrollGuard" width="60" height="60" class="pc-hero-logo" />
            <div class="vis-pill-mock"><span class="vis-pill-dot"></span><span class="vis-pill-metric">0.42 km scrolled</span><span class="vis-pill-chip">Focus Mode</span></div>
          </div>`;
      }
      if (p.visualMode === "hyposense") {
        return `
          <div class="pc-media">
            <img src="${esc(p.logo || "assets/hyposense-logo.png")}" alt="Logo HypoSense" width="56" height="56" class="pc-hero-logo pc-hero-logo--light" />
            <svg class="vis-wave" viewBox="0 0 360 80" fill="none" aria-hidden="true">
              <path d="M0 44 L42 44 L54 36 L64 54 L76 14 L88 64 L98 40 L112 44 L162 44 L174 34 L184 52 L196 12 L208 62 L218 40 L232 44 L282 44 L294 35 L304 53 L316 14 L328 60 L338 40 L360 44"
                stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>`;
      }
      if (p.visualMode === "fashion") {
        const samples = p.images?.samples || [
          "assets/projects/fashion-0.png",
          "assets/projects/fashion-7.png",
          "assets/projects/fashion-8.png",
        ];
        const labels = ["T-shirt", "Sneaker", "Bag"];
        return `
          <div class="pc-media pc-media--dark">
            <div class="vis-samples" style="width:100%">
              ${samples
                .map(
                  (src, idx) => `
                <figure class="vis-sample">
                  <img src="${esc(src)}" alt="Sampel ${esc(labels[idx] || "")}" width="48" height="48" />
                  <figcaption>${esc(labels[idx] || "")}</figcaption>
                </figure>`
                )
                .join("")}
            </div>
          </div>`;
      }
      if (p.visualMode === "spatiotemporal") {
        return `
          <div class="pc-media pc-media--dark">
            <svg class="vis-radar" viewBox="0 0 360 120" fill="none" aria-hidden="true">
              <circle cx="238" cy="54" r="32" fill="#8B5CF6" fill-opacity="0.18" stroke="#8FB3E8" stroke-opacity="0.55" stroke-dasharray="4 4"/>
              <path d="M44 96 Q114 68 168 62 T238 54" stroke="#8FB3E8" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M74 26 Q142 42 190 48 T238 54" stroke="#EEF2F8" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="5 5"/>
              <circle cx="238" cy="54" r="5" fill="#8B5CF6"/>
            </svg>
          </div>`;
      }
      return `
        <div class="pc-media">
          <div class="sim-bars" style="width:100%;height:96px;border-bottom:0">
            <span class="sim-bar" style="height:42%"></span>
            <span class="sim-bar" style="height:68%"></span>
            <span class="sim-bar" style="height:50%"></span>
            <span class="sim-bar is-peak" style="height:92%"></span>
            <span class="sim-bar" style="height:60%"></span>
            <span class="sim-bar is-peak" style="height:78%"></span>
          </div>
        </div>`;
    }

    track.innerHTML = projects
      .map((p, i) => {
        const isSvg = (p.logo || "").endsWith(".svg");
        const hasLive = p.link && p.link !== p.repo;
        const quickHref = hasLive ? p.link : p.repo;
        const quickLabel = hasLive ? "Live ↗" : "GitHub ↗";
        return `
      <article class="pc-slide" data-pc-idx="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} dari ${N}: ${esc(p.title)}">
        <div class="pc-card">
          <div class="pc-card__head">
            <div class="pc-card__brand">
              <span class="pc-card__logo${isSvg ? " pc-card__logo--dark" : ""}">
                <img src="${esc(p.logo || "assets/hyposense-logo.png")}" alt="" width="28" height="28" />
              </span>
              <span class="pc-card__title">${esc(p.title)}</span>
            </div>
            ${quickHref ? `<a href="${esc(quickHref)}" target="_blank" rel="noopener" class="pc-card__ext">${esc(quickLabel)}</a>` : ""}
          </div>

          <div class="pc-card__visual">${buildSlideVisual(p)}</div>

          <div class="pc-card__foot">
            <span class="pc-card__hook">${esc((p.tags || []).slice(0, 3).join(" · ") || p.type)}</span>
            <button type="button" class="pc-card__case" data-open-case="${esc(p.id)}">Detail →</button>
          </div>
        </div>
      </article>`;
      })
      .join("");

    if (dotsEl) {
      dotsEl.innerHTML = projects
        .map(
          (p, i) => `
        <button type="button" class="pc-dot" data-pc-dot="${i}"
          aria-label="Pilih proyek ${i + 1}: ${esc(p.title)}"
          aria-current="${i === 0 ? "true" : "false"}">
          <i></i>
        </button>`
        )
        .join("");
    }

    const slides = $$(".pc-slide", track);
    const dotBtns = dotsEl ? $$(".pc-dot", dotsEl) : [];

    const CYCLE_MS = 2700;
    let phase = 0;
    let basePhase = 0;
    let cycleElapsed = 0;
    let snapTarget = null;
    let activeIdx = -1;
    let userPaused = reducedMotion;
    let inView = false;
    let dragging = false;
    let dragStartX = 0;
    let dragStartPhase = 0;
    let dragMoved = false;
    let lastTime = performance.now();
    let rafId = 0;

    function modIdx(val) {
      return ((Math.round(val) % N) + N) % N;
    }

    function driftCurve(t) {
      if (t < 0.76) return (t / 0.76) * 0.14;
      const u = (t - 0.76) / 0.24;
      return 0.14 + 0.86 * (1 - Math.pow(1 - u, 3));
    }

    function syncActiveUI(idx, announce = false) {
      if (idx === activeIdx && !announce) return;
      activeIdx = idx;
      const p = projects[idx];
      if (captionEl && p) {
        captionEl.innerHTML = `
          <strong class="pc-caption__title">${esc(p.title)}</strong>
          <span class="pc-caption__line">${esc(p.hook)}</span>`;
      }
      dotBtns.forEach((b, i) => b.setAttribute("aria-current", i === idx ? "true" : "false"));
      if (announce && statusEl && p) {
        statusEl.textContent = `Proyek ${idx + 1} dari ${N}: ${p.title}`;
      }
    }

    function getSideOffset() {
      const vw = viewport.clientWidth || innerWidth || 1200;
      if (vw >= 1080) return Math.min(358, Math.round(vw * 0.275));
      if (vw >= 768) return Math.round(vw * 0.305);
      return Math.round(vw * 0.54);
    }

    function renderCurve() {
      const sideOffset = getSideOffset();
      const centerIdx = modIdx(-phase);
      syncActiveUI(centerIdx, false);

      slides.forEach((slide, i) => {
        let rel = ((i + phase) % N + N) % N;
        if (rel >= N / 2) rel -= N;

        const absR = Math.abs(rel);
        const dir = rel >= 0 ? 1 : -1;

        let tx, tz, rotY, scale, op, zi;
        if (absR <= 1) {
          tx = rel * sideOffset;
          tz = -absR * 45;
          rotY = -rel * 18;
          scale = 1 - absR * 0.1;
          op = 1 - absR * 0.4;
          zi = absR < 0.45 ? 30 : 20;
        } else {
          const outerT = Math.min(1, absR - 1);
          tx = dir * sideOffset * (1 + outerT * 0.48);
          tz = -45 - outerT * 40;
          rotY = -dir * (18 + outerT * 8);
          scale = 0.9 - outerT * 0.1;
          op = Math.max(0, 0.6 * (1 - outerT));
          zi = absR >= 2.2 ? 5 : 10;
        }

        const isCenteredRest = Math.abs(rel) < 0.002 && snapTarget === null;
        slide.style.transform = isCenteredRest
          ? "none"
          : `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        slide.style.opacity = op.toFixed(3);
        slide.style.zIndex = String(zi);
        slide.style.pointerEvents = op < 0.15 ? "none" : "auto";
        slide.classList.toggle("is-center", absR < 0.45);
        slide.setAttribute("aria-hidden", absR > 1.35 ? "true" : "false");
      });
    }

    function stepToSlide(targetIndex, announce = true) {
      const currNearest = modIdx(-phase);
      let delta = ((currNearest - targetIndex) % N + N) % N;
      if (delta > N / 2) delta -= N;
      snapTarget = Math.round(phase) + delta;
      syncActiveUI(targetIndex, announce);
      wake();
    }

    function loop(now) {
      const dtMs = Math.min(50, Math.max(1, now - lastTime));
      const dt = dtMs / 1000;
      lastTime = now;

      let keepRunning = false;
      if (snapTarget !== null) {
        const diff = snapTarget - phase;
        if (Math.abs(diff) < 0.0025) {
          phase = snapTarget;
          basePhase = snapTarget;
          cycleElapsed = 0;
          snapTarget = null;
        } else {
          phase += diff * (1 - Math.exp(-12.5 * dt));
          keepRunning = true;
        }
      } else if (!userPaused && !dragging && !reducedMotion && !document.hidden) {
        cycleElapsed += dtMs;
        while (cycleElapsed >= CYCLE_MS) {
          cycleElapsed -= CYCLE_MS;
          basePhase += 1;
        }
        phase = basePhase + driftCurve(cycleElapsed / CYCLE_MS);
        keepRunning = true;
      }

      renderCurve();

      if ((keepRunning || (!userPaused && !dragging && !reducedMotion)) && inView && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    }

    function wake() {
      if (!rafId && (inView || snapTarget !== null) && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        stepToSlide((modIdx(-phase) - 1 + N) % N, true);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        stepToSlide((modIdx(-phase) + 1) % N, true);
      });
    }

    dotBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.pcDot) || 0;
        stepToSlide(idx, true);
      });
    });

    if (toggleBtn) {
      const syncToggle = () => {
        toggleBtn.setAttribute("aria-pressed", String(userPaused));
        toggleBtn.textContent = userPaused ? "Play" : "Pause";
        toggleBtn.setAttribute("aria-label", userPaused ? "Putar animasi geser kanan" : "Jeda animasi geser kanan");
      };
      syncToggle();
      toggleBtn.addEventListener("click", () => {
        userPaused = !userPaused;
        syncToggle();
        if (!userPaused) {
          basePhase = phase;
          cycleElapsed = 0;
          wake();
        } else {
          snapTarget = Math.round(phase);
          wake();
        }
      });
    }

    slides.forEach((slide) => {
      slide.addEventListener("click", (e) => {
        if (dragMoved || e.target.closest("a, button")) return;
        const idx = Number(slide.dataset.pcIdx) || 0;
        if (idx === modIdx(-phase)) {
          openCaseStudy(projects[idx].id);
        } else {
          stepToSlide(idx, true);
        }
      });
    });

    viewport.addEventListener("click", (e) => {
      if (dragMoved || e.target.closest("a, button, .pc-slide")) return;
      const r = viewport.getBoundingClientRect();
      const dxFromCenter = e.clientX - (r.left + r.width / 2);
      if (dxFromCenter < -160) {
        stepToSlide((modIdx(-phase) - 1 + N) % N, true);
      } else if (dxFromCenter > 160) {
        stepToSlide((modIdx(-phase) + 1) % N, true);
      }
    });

    $$("[data-open-case]", track).forEach((btn) => {
      btn.addEventListener("click", () => openCaseStudy(btn.dataset.openCase));
    });

    viewport.addEventListener("keydown", (e) => {
      if (e.target.closest("a, button")) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepToSlide((modIdx(-phase) - 1 + N) % N, true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepToSlide((modIdx(-phase) + 1) % N, true);
      }
    });

    viewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      dragging = true;
      dragMoved = false;
      snapTarget = null;
      dragStartX = e.clientX;
      dragStartPhase = phase;
    });

    addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 8) dragMoved = true;
      phase = dragStartPhase + dx / 320;
      renderCurve();
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = (e?.clientX ?? dragStartX) - dragStartX;
      if (dragMoved && Math.abs(dx) >= 36) {
        const dirStep = dx > 0 ? -1 : 1;
        stepToSlide((modIdx(-dragStartPhase) + dirStep + N) % N, true);
      } else if (dragMoved) {
        stepToSlide(modIdx(-phase), true);
      } else {
        wake();
      }
      setTimeout(() => { dragMoved = false; }, 60);
    };
    addEventListener("pointerup", endDrag);
    addEventListener("pointercancel", () => {
      dragging = false;
      stepToSlide(modIdx(-phase), false);
    });

    new IntersectionObserver(
      ([en]) => {
        inView = en.isIntersecting;
        if (inView) wake();
      },
      { threshold: 0.05 }
    ).observe(stage);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && inView) wake();
    });
    addEventListener("resize", renderCurve, { passive: true });

    syncActiveUI(0, false);
    renderCurve();
  })();

  /* ---------- 8. Native <dialog> Modals + Mandatory Light-Dismiss Fallback ---------- */
  const caseDialog = $("#caseDialog");
  const cmdDialog = $("#cmdDialog");

  function setupLightDismissFallback(dialog) {
    if (!dialog) return;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isDialogContent) return;
        dialog.close();
      });
    }
  }
  setupLightDismissFallback(caseDialog);
  setupLightDismissFallback(cmdDialog);

  function openCaseStudy(projectId) {
    const p = (S.projects || []).find((item) => item.id === projectId);
    if (!p || !caseDialog) return;
    $("#caseDialogType").textContent = `${p.type} · ${p.year}`;
    $("#caseDialogTitle").textContent = `${p.title} — ${p.subtitle}`;

    const galleryHtml = p.images?.arch
      ? `<div class="case-gallery">
            <img src="${esc(p.images.arch)}" alt="Diagram Arsitektur ${esc(p.title)}" loading="lazy" />
          </div>`
      : p.images?.sheet
        ? `<div class="case-gallery">
            <img src="${esc(p.images.sheet)}" alt="Lembar Keyboard ${esc(p.title)}" loading="lazy" />
          </div>`
        : "";

    $("#caseDialogBody").innerHTML = `
      ${galleryHtml}
      <div class="work-metrics" style="margin-bottom:1rem">
        ${(p.metrics || [])
          .map(
            (m) => `
          <div class="work-metric">
            <strong>${esc(m.value)}</strong>
            <span>${esc(m.label)}</span>
          </div>`
          )
          .join("")}
      </div>
      <div class="case-grid">
        <div class="case-block">
          <h4>01 · THE PROBLEM &amp; CONTEXT</h4>
          <p>${esc(p.problem)}</p>
        </div>
        <div class="case-block">
          <h4>02 · SYSTEM ARCHITECTURE &amp; WHAT WAS BUILT</h4>
          <p>${esc(p.built)}</p>
        </div>
        <div class="case-block">
          <h4>03 · KEY ENGINEERING DECISION</h4>
          <p>${esc(p.decision)}</p>
        </div>
        <div class="case-block">
          <h4>04 · MEASURABLE OUTCOME &amp; VALIDATION</h4>
          <p>${esc(p.outcome)}</p>
        </div>
      </div>
      <div class="work-row__actions" style="margin-top:1.25rem">
        ${
          p.link && p.link !== p.repo
            ? `<a href="${esc(p.link)}" target="_blank" rel="noopener" class="btn btn--bevel"><span>${esc(p.linkLabel || "Open Live")} ↗</span></a>`
            : ""
        }
        ${
          p.repo
            ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener" class="btn ${p.link && p.link !== p.repo ? "btn--glass" : "btn--bevel"}"><span>GitHub Repository ↗</span></a>`
            : ""
        }
      </div>`;

    caseDialog.showModal();
  }

  /* ---------- 9. Scroll-Linked Alternating Vertical Experience Timeline ---------- */
  const timelineEl = $("#experienceTimeline");
  if (timelineEl && Array.isArray(S.experiences)) {
    timelineEl.classList.add("js-tl-ready");
    timelineEl.innerHTML =
      `<div class="timeline__spine" aria-hidden="true"><div class="timeline__fill"></div></div>` +
      S.experiences
        .map((exp) => {
          const logoBox = exp.logo
            ? `<img src="${esc(exp.logo)}" alt="${esc(exp.logoAlt || exp.company)}" width="40" height="40" loading="lazy" />`
            : `<span class="tl-logo__initials">${esc(exp.logoInitials || "R")}</span>`;

          const nodeInner = exp.logo
            ? `<img src="${esc(exp.logo)}" alt="" width="38" height="38" loading="lazy" />`
            : `<span>${esc(exp.logoInitials || "R")}</span>`;

          return `
        <article class="tl-item">
          <div class="tl-card specular-card">
            <div class="tl-card__head">
              <div class="tl-logo">${logoBox}</div>
              <div>
                <h3 class="tl-card__role">${esc(exp.role)}</h3>
                <div class="tl-card__company">${esc(exp.company)}</div>
                <div class="tl-card__period">${esc(exp.period)}</div>
              </div>
            </div>

            <p class="tl-card__summary">${esc(exp.summary)}</p>

            <div class="tl-skills">
              <span class="tl-skills__label">Skills:</span>
              ${(exp.skills || [])
                .map((sk) => `<span class="tl-skills__item">• ${esc(sk)}</span>`)
                .join("")}
            </div>
          </div>

          <div class="tl-node" aria-hidden="true">${nodeInner}</div>

          <div class="tl-date">${esc(exp.period)}</div>
        </article>`;
        })
        .join("");

    const tlItems = $$(".tl-item", timelineEl);

    // Scroll-triggered fade-in & slide-up reveal for each experience card
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -60px 0px" }
    );
    tlItems.forEach((item) => revealObs.observe(item));

    // Scroll-linked center progress line & glowing circular node activation
    let tlRaf = 0;
    function updateTimelineProgress() {
      tlRaf = 0;
      const rect = timelineEl.getBoundingClientRect();
      const anchorY = innerHeight * 0.58;
      const total = Math.max(1, rect.height);
      const filled = Math.min(total, Math.max(0, anchorY - rect.top));
      const progress = filled / total;
      timelineEl.style.setProperty("--tl-progress", progress.toFixed(4));

      tlItems.forEach((item) => {
        const node = $(".tl-node", item);
        if (!node) return;
        const nr = node.getBoundingClientRect();
        const nodeCenter = nr.top + nr.height * 0.5;
        item.classList.toggle("is-reached", nodeCenter <= anchorY + 12);
      });
    }

    const scheduleTimelineUpdate = () => {
      if (!tlRaf) tlRaf = requestAnimationFrame(updateTimelineProgress);
    };
    addEventListener("scroll", scheduleTimelineUpdate, { passive: true });
    addEventListener("resize", scheduleTimelineUpdate, { passive: true });
    updateTimelineProgress();
  }

  /* ---------- 9B. Decrypted / Text Scramble Effect for Section Headings (~800ms) ---------- */
  (() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = $$("[data-decrypt]");
    if (!targets.length || reduced) return;

    const CHARS = "01@#$%&/X";
    const DURATION = 800;

    function getTextNodes(el) {
      const nodes = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (n.nodeValue && n.nodeValue.trim().length > 0) {
          nodes.push({ node: n, original: n.nodeValue });
        }
      }
      return nodes;
    }

    function decryptHeading(el) {
      if (el.dataset.decrypted === "1") return;
      el.dataset.decrypted = "1";
      const items = getTextNodes(el);
      const totalChars = items.reduce((sum, it) => sum + it.original.length, 0);
      if (!totalChars) return;

      const start = performance.now();
      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / DURATION);
        // Smooth ease-out left-to-right reveal index
        const revealedCount = Math.floor(progress * totalChars);
        let globalIdx = 0;

        for (const it of items) {
          const orig = it.original;
          let out = "";
          for (let i = 0; i < orig.length; i++) {
            const ch = orig[i];
            if (/\s/.test(ch)) {
              out += ch;
            } else if (globalIdx < revealedCount) {
              out += ch;
            } else {
              out += CHARS[Math.floor(Math.random() * CHARS.length)];
            }
            globalIdx++;
          }
          it.node.nodeValue = out;
        }

        if (progress < 1) {
          el._decryptRaf = requestAnimationFrame(step);
        } else {
          el._decryptRaf = 0;
          for (const it of items) it.node.nodeValue = it.original;
        }
      }
      el._decryptRaf = requestAnimationFrame(step);
    }

    const decObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            decryptHeading(en.target);
            decObs.unobserve(en.target);
          }
        });
      },
      { threshold: 0.22 }
    );

    targets.forEach((el) => decObs.observe(el));
  })();

  /* ---------- 10. About Prose, Arsenal Matrix & 2D Verlet Lanyard ID Card ---------- */
  const aboutTextEl = $("#aboutText");
  if (aboutTextEl && Array.isArray(S.about)) {
    aboutTextEl.innerHTML = S.about.map((p) => `<p>${esc(p)}</p>`).join("");
  }

  const arsenalGridEl = $("#arsenalGrid");
  if (arsenalGridEl && Array.isArray(S.arsenalGroups)) {
    arsenalGridEl.innerHTML = S.arsenalGroups
      .map(
        (grp) => `
      <div class="arsenal-group">
        <h3 class="arsenal-group__title">${esc(grp.title)}</h3>
        <div class="arsenal-list">
          ${(grp.items || [])
            .map(
              (it) => `
            <div class="arsenal-chip">
              <strong>${esc(it.name)}</strong>
              <small>${esc(it.detail)}</small>
            </div>`
            )
            .join("")}
        </div>
      </div>`
      )
      .join("");
  }

  // 2D Verlet Physics Lanyard ID Card
  (() => {
    const box = $("#lanyard");
    const cv = $("#strapCanvas");
    const card = $("#idcard");
    const flipBtn = $("#flipCardBtn");
    if (!box || !cv || !card) return;

    const ctx = cv.getContext("2d");
    const N = 10;
    const ITER = 18;
    const GRAV = 0.55;
    const DAMP = 0.982;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let segLen = 14;
    let pts = [];
    let rafId = 0;
    let visible = false;
    let dragging = false;
    let moved = false;
    let dragOffX = 0;
    let dragOffY = 0;
    let angle = 0;
    let angVel = 0;

    function initRope() {
      W = box.clientWidth || 300;
      H = box.clientHeight || 430;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      segLen = Math.max(9, Math.min(14, (H * 0.28) / N));
      const ax = W * 0.5;
      pts = [];
      for (let i = 0; i <= N; i++) {
        pts.push({ x: ax, y: i * segLen, ox: ax, oy: i * segLen });
      }
    }

    function stepPhysics() {
      const ax = W * 0.5;
      pts[0].x = pts[0].ox = ax;
      pts[0].y = pts[0].oy = 0;

      let energy = 0;
      for (let i = 1; i <= N; i++) {
        const p = pts[i];
        if (dragging && i === N) continue;
        const vx = (p.x - p.ox) * DAMP;
        const vy = (p.y - p.oy) * DAMP;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx;
        p.y += vy + GRAV;
        energy += Math.abs(vx) + Math.abs(vy);
      }

      for (let k = 0; k < ITER; k++) {
        pts[0].x = ax;
        pts[0].y = 0;
        for (let i = 0; i < N; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const diff = (d - segLen) / d;
          if (i === 0) {
            if (!(dragging && i + 1 === N)) {
              b.x -= dx * diff;
              b.y -= dy * diff;
            }
          } else if (dragging && i + 1 === N) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      const tip = pts[N];
      const prev = pts[N - 1];
      const targetAngle = Math.atan2(tip.x - prev.x, Math.max(12, tip.y - prev.y)) * 0.55;
      angVel = (angVel + (targetAngle - angle) * 0.16) * 0.84;
      angle += angVel;
      energy += Math.abs(angVel) * 20;

      const cw = card.offsetWidth || 215;
      const x = tip.x - cw * 0.5;
      const y = tip.y + 8;
      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(
        angle *
        (180 / Math.PI)
      ).toFixed(2)}deg)`;

      return energy;
    }

    function drawStrap() {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      const isPlayful = root.getAttribute("data-theme") === "playful";
      const cs = getComputedStyle(root);
      const elevated = cs.getPropertyValue("--elevated").trim() || "#1D1A17";
      const accent = cs.getPropertyValue("--accent").trim() || "#D4B483";

      // Strap spline path
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const xc = (pts[i - 1].x + pts[i].x) * 0.5;
        const yc = (pts[i - 1].y + pts[i].y) * 0.5;
        ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, xc, yc);
      }
      const tip = pts[pts.length - 1];
      ctx.lineTo(tip.x, tip.y);
      ctx.lineCap = "round";

      if (isPlayful) {
        // Neobrutalist thick black border + Electric Yellow strap + Hot Pink stitch
        ctx.lineWidth = 22;
        ctx.strokeStyle = "#111111";
        ctx.stroke();

        ctx.lineWidth = 16;
        ctx.strokeStyle = "#FACC15";
        ctx.stroke();

        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#FF4D8D";
        ctx.stroke();
      } else {
        // Outer luxury strap
        ctx.lineWidth = 18;
        ctx.strokeStyle = elevated;
        ctx.stroke();

        // Center champagne/accent stitch hairline
        ctx.lineWidth = 2;
        ctx.strokeStyle = accent;
        ctx.stroke();
      }
      ctx.restore();
    }

    function tick() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      const energy = stepPhysics();
      drawStrap();
      if (dragging || energy > 0.16) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    function wake() {
      if (!rafId && visible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    }

    window.__redrawLanyard = () => {
      if (pts.length) drawStrap();
    };

    card.addEventListener("pointerdown", (e) => {
      dragging = true;
      moved = false;
      card.setPointerCapture?.(e.pointerId);
      const r = box.getBoundingClientRect();
      dragOffX = e.clientX - r.left - pts[N].x;
      dragOffY = e.clientY - r.top - pts[N].y;
      wake();
    });

    card.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const r = box.getBoundingClientRect();
      const nx = e.clientX - r.left - dragOffX;
      const ny = e.clientY - r.top - dragOffY;
      if (Math.hypot(nx - pts[N].x, ny - pts[N].y) > 4) moved = true;
      pts[N].x = Math.max(40, Math.min(W - 40, nx));
      pts[N].y = Math.max(30, Math.min(H - 160, ny));
      wake();
    });

    const release = () => {
      if (!dragging) return;
      dragging = false;
      if (!moved) card.classList.toggle("is-flipped");
      wake();
    };
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.classList.toggle("is-flipped");
        pts[N].ox -= 16;
        wake();
      }
    });

    if (flipBtn) {
      flipBtn.addEventListener("click", () => {
        card.classList.toggle("is-flipped");
        pts[N].ox -= 18;
        wake();
      });
    }

    new IntersectionObserver(
      ([en]) => {
        visible = en.isIntersecting;
        if (visible) wake();
      },
      { threshold: 0.05 }
    ).observe(box);

    addEventListener("resize", () => {
      initRope();
      stepPhysics();
      drawStrap();
    });

    initRope();
    pts[N].ox -= 22;
    stepPhysics();
    drawStrap();
  })();

  /* ---------- 11. Public Guestbook (/api/guestbook + Clean Empty State) ---------- */
  const gbForm = $("#gbForm");
  const gbName = $("#gbName");
  const gbMsg = $("#gbMsg");
  const gbSite = $("#gbSite");
  const gbWall = $("#gbWall");
  const teaserGbLines = $("#teaserGbLines");
  const GB_KEY = "rafie_gb_notes_v3";
  const isLocalStatic =
    location.hostname === "localhost" || location.hostname === "127.0.0.1";

  try {
    localStorage.removeItem("rafie_gb_notes_v2");
  } catch (e) {}

  function getLocalNotes() {
    try {
      const raw = JSON.parse(localStorage.getItem(GB_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function formatNoteDate(val) {
    if (!val) return "Baru saja";
    if (typeof val === "number" || /^\d{10,}$/.test(String(val))) {
      try {
        return new Intl.DateTimeFormat("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(new Date(Number(val)));
      } catch (e) {}
    }
    return String(val);
  }

  function normalizeNotes(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((x) => x && (x.msg || x.message))
      .map((x) => ({
        name: x.name || "Anonim",
        msg: x.msg || x.message || "",
        ts: formatNoteDate(x.ts || x.createdAt),
      }));
  }

  function renderNotes(notes) {
    const cleanList = normalizeNotes(notes);

    if (teaserGbLines) {
      teaserGbLines.innerHTML = cleanList.length
        ? cleanList
            .slice(0, 2)
            .map(
              (n) =>
                `<div class="teaser-gb-line"><strong>${esc(n.name)}</strong> ${esc(n.msg)}</div>`
            )
            .join("")
        : `<p class="teaser-gb-empty">Belum ada pesan publik. Tulis pesan pertama →</p>`;
    }

    if (!gbWall) return;
    if (!cleanList.length) {
      gbWall.innerHTML = `<p class="gb-empty">Belum ada pesan. Jadilah yang pertama meninggalkan jejak di sini!</p>`;
      return;
    }

    gbWall.innerHTML = cleanList
      .slice(0, 30)
      .map(
        (n) => `
      <div class="gb-note">
        <div class="gb-note__head">
          <strong>${esc(n.name)}</strong>
          <span>${esc(n.ts)}</span>
        </div>
        <p>${esc(n.msg)}</p>
      </div>`
      )
      .join("");
  }

  async function loadGuestbook() {
    if (!gbWall && !teaserGbLines) return;
    if (isLocalStatic) {
      renderNotes(getLocalNotes());
      return;
    }
    try {
      const res = await fetch("/api/guestbook", {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        renderNotes([]);
        return;
      }
      const data = await res.json();
      const items = Array.isArray(data)
        ? data
        : data.notes || data.entries || data.items || [];
      renderNotes(items);
    } catch (e) {
      renderNotes([]);
    }
  }
  loadGuestbook();

  if (gbForm) {
    gbForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (gbSite && gbSite.value) return;
      const name = (gbName?.value || "").trim();
      const msg = (gbMsg?.value || "").trim();
      if (!name || !msg) return;

      const submitBtn = $('button[type="submit"]', gbForm);
      if (submitBtn) submitBtn.disabled = true;

      if (isLocalStatic) {
        const entry = { name, msg, ts: Date.now() };
        const next = [entry, ...getLocalNotes()].slice(0, 30);
        try {
          localStorage.setItem(GB_KEY, JSON.stringify(next));
        } catch (err) {}
        renderNotes(next);
        gbForm.reset();
        showToast("Catatan ditambahkan di preview lokal");
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      try {
        const res = await fetch("/api/guestbook", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, msg, website: "" }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          showToast(data.error || "Gagal menyimpan pesan, coba lagi");
          return;
        }
        gbForm.reset();
        await loadGuestbook();
        showToast("Pesan berhasil diterbitkan untuk semua pengunjung");
      } catch (err) {
        showToast("Koneksi gagal, coba lagi sebentar");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* ---------- 12. Peak-End Conversational Contact Intent Switcher ---------- */
  const intentChipsEl = $("#intentChips");
  const intentPreviewTextEl = $("#intentPreviewText");
  const mailtoBtn = $("#mailtoBtn");
  const waBtn = $("#waBtn");
  const copyEmailBtn = $("#copyEmail");
  let activeIntentId = S.contactIntents?.[0]?.id || "internship";

  function renderIntents() {
    if (!intentChipsEl || !Array.isArray(S.contactIntents)) return;
    const current =
      S.contactIntents.find((x) => x.id === activeIntentId) || S.contactIntents[0];

    intentChipsEl.innerHTML = S.contactIntents
      .map(
        (it) => `
      <button type="button" role="radio" aria-checked="${it.id === current.id}"
        class="intent-chip ${it.id === current.id ? "is-active" : ""}"
        data-intent="${esc(it.id)}">
        ${esc(it.label)}
      </button>`
      )
      .join("");

    if (intentPreviewTextEl) intentPreviewTextEl.textContent = `"${current.preview}"`;

    if (mailtoBtn) {
      const subj = encodeURIComponent(current.subject);
      const body = encodeURIComponent(current.preview);
      mailtoBtn.href = `mailto:${S.email || "rafiesafar13@gmail.com"}?subject=${subj}&body=${body}`;
    }

    if (waBtn) {
      const text = encodeURIComponent(current.preview);
      waBtn.href = `https://wa.me/${S.whatsappNumber || "6282129220276"}?text=${text}`;
    }

    $$(".intent-chip", intentChipsEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeIntentId = btn.dataset.intent;
        renderIntents();
      });
    });
  }
  renderIntents();

  function copyEmailToClipboard() {
    const email = S.email || "rafiesafar13@gmail.com";
    navigator.clipboard?.writeText(email);
    showToast(`Email disalin: ${email}`);
  }
  if (copyEmailBtn) copyEmailBtn.addEventListener("click", copyEmailToClipboard);

  /* ---------- 13. Command Palette (⌘K) & Developer Summary (/llms.txt) ---------- */
  const llmsContentEl = $("#llmsContent");
  function buildLlmsMarkdown() {
    return [
      `# ${S.legalName || "Muhammad Rafie Safaraz Barus"} (${S.fullName || "Rafie"})`,
      `> ${S.subline || ""}`,
      ``,
      `- Role: AI Engineering Student (Rekayasa Kecerdasan Artifisial) & Software Developer`,
      `- Institution: ${S.campus || "Institut Teknologi Sepuluh Nopember (ITS)"} — ${S.location || "Surabaya"}`,
      `- Status: ${S.status || "Available for Internship"}`,
      `- Contact: ${S.email || "rafiesafar13@gmail.com"} | GitHub: ${S.githubProfile || "https://github.com/reayf"}`,
      ``,
      `## Engineering Experience`,
      ...(S.experiences || []).map(
        (e) => `- **${e.role} @ ${e.company}** (${e.period}): ${e.summary}`
      ),
      ``,
      `## Flagship Systems`,
      ...(S.projects || []).map(
        (p) => `- **${p.title}** (${p.type}): ${p.hook} [Tags: ${(p.tags || []).join(", ")}]`
      ),
    ].join("\n");
  }
  if (llmsContentEl) llmsContentEl.textContent = buildLlmsMarkdown();

  function openCmdModal() {
    closeMoreMenu();
    closeMobileNav();
    cmdDialog?.showModal();
  }

  $("#cmdTrigger")?.addEventListener("click", openCmdModal);
  $("#openLlmsBtn")?.addEventListener("click", openCmdModal);
  $("#viewMdBtn")?.addEventListener("click", openCmdModal);
  $("#footerLlmsBtn")?.addEventListener("click", openCmdModal);
  $$("[data-mobile-cmd]").forEach((btn) => btn.addEventListener("click", openCmdModal));

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdDialog?.open) cmdDialog.close();
      else openCmdModal();
    }
  });

  $$("[data-cmd-close]").forEach((el) => {
    el.addEventListener("click", () => cmdDialog?.close());
  });

  $("#cmdCopyEmail")?.addEventListener("click", () => {
    copyEmailToClipboard();
    cmdDialog?.close();
  });

  $("#cmdCycleTheme")?.addEventListener("click", (e) => {
    const curr = root.getAttribute("data-theme") || "forest";
    const idx = Math.max(0, THEMES.indexOf(curr));
    const next = THEMES[(idx + 1) % THEMES.length];
    setThemeWithTransition(next, e);
    showToast(`Tema aktif: ${THEME_LABELS[next] || next}`);
  });

  $("#copyLlmsBtn")?.addEventListener("click", () => {
    navigator.clipboard?.writeText(buildLlmsMarkdown());
    showToast("Developer Markdown (/llms.txt) berhasil disalin");
  });

  attachSpecularTracking(document);
})();
