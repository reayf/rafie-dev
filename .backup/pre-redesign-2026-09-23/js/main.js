/* =========================================================
   MAIN.JS — semua interaksi
   Urutan: Util → Preloader → Cursor → Sound → Theme → Nav
           → Hero(canvas) → Konten → Reveal → Lab → Rail
           → Guestbook → Kontak → Terminal → Easter egg
   ========================================================= */
(() => {
  "use strict";

  const S = window.SITE;
  const $  = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOUCH = !matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  document.title = S.pageTitle;

  /* ---------------- TOAST ---------------- */
  const toastEl = $("#toast");
  let toastT;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("is-show"), 2400);
  };

  /* ---------------- 0. MODE RINGAN (otomatis, tanpa tombol) ----------------
     Kalau frame rate anjlok, efek berat dimatiin diam-diam.
     Sengaja gak ada tombolnya di navbar: pengunjung gak perlu diajak mikirin
     setelan performa, dan situs yang ngasih tau "ini lagi lemot" bukan kesan
     yang bagus buat portfolio. Masih bisa diatur manual dari terminal:
     `lite on` / `lite off`. */
  const perf = (() => {
    let lite = localStorage.getItem("lite") === "1";
    const sync = () => document.body.classList.toggle("lite", lite);
    const set = (v, why) => {
      if (lite === v) return;
      lite = v;
      localStorage.setItem("lite", v ? "1" : "0");
      sync();
      if (window.__rebuildParticles) window.__rebuildParticles();
      if (why) toast(why);          // cuma bersuara kalau emang diminta
    };
    sync();
    return { get on() { return lite; }, set };
  })();

  /* ---------------- 1. PRELOADER ---------------- */
  const preloader = $("#preloader");
  (function preload() {
    const word = $("#preWord"), bar = $("#preBar"), count = $("#preCount"), file = $("#preFile");
    const files = ["index.html", "style.css", "main.js", "config.js", "assets/", "deploy ✓"];

    word.innerHTML = [...word.textContent]
      .map((c, i) => `<span style="animation-delay:${i * 0.04}s">${c}</span>`).join("");

    let p = 0;
    const tick = setInterval(() => {
      p = Math.min(100, p + Math.random() * 14 + 4);
      bar.style.width = p + "%";
      count.textContent = Math.floor(p);
      file.textContent = files[Math.min(files.length - 1, Math.floor(p / 100 * files.length))];
      if (p >= 100) {
        clearInterval(tick);
        setTimeout(() => {
          preloader.classList.add("is-done");
          document.body.classList.remove("is-locked");
          if (window.__heroStart) window.__heroStart();
        }, 420);
      }
    }, 170);

    document.body.classList.add("is-locked");
  })();

  /* ---------------- 2. KURSOR CUSTOM + MAGNETIC ---------------- */
  const cursor = $(".cursor");
  if (!TOUCH) {
    const dot = $(".cursor__dot"), ring = $(".cursor__ring"), label = $(".cursor__label");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

    /* Magnet: dulu tiap gerakan mouse manggil querySelectorAll + getBoundingClientRect
       (mouse 1000Hz = 1000x layout recalc/detik). Sekarang posisi elemen di-cache,
       cuma diukur ulang pas scroll/resize, dan semua dihitung di dalam 1 rAF. */
    const MAG_MAX = 9;               // geseran maksimum tombol magnet, dalam px
    let magEls = [], magRects = [], magApplied = [], magDirty = true;
    const refreshMags = () => {
      magEls.forEach((el) => (el.style.transform = ""));
      magEls = $$("[data-magnetic]");
      magApplied = magEls.map(() => ({ x: 0, y: 0 }));
      magDirty = true;
    };
    window.__refreshMags = refreshMags;
    refreshMags();
    addEventListener("scroll", () => (magDirty = true), { passive: true });
    addEventListener("resize", refreshMags);

    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    addEventListener("pointerup", () => cursor.classList.remove("is-down"));

    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;

      if (magDirty) {
        // kurangi offset yang lagi terpasang biar hasil ukur = posisi diamnya
        magRects = magEls.map((el, i) => {
          const r = el.getBoundingClientRect();
          // Radius dibikin ketat (dulu 0.9x sisi terpanjang, kelewat lebar):
          // magnet harusnya kerasa pas kursor udah di atas/dekat tombolnya.
          const rad = Math.max(r.width, r.height) * 0.62 + 14;
          return {
            cx: r.left + r.width / 2 - magApplied[i].x,
            cy: r.top + r.height / 2 - magApplied[i].y,
            r2: rad * rad,
          };
        });
        magDirty = false;
      }

      /* Cuma SATU tombol terdekat yang boleh ketarik. Dulu semua yang masuk
         radius ikut ketarik ke titik yang sama — tombol yang berdempetan
         (LinkedIn/Instagram) jadi saling tabrak sampai numpuk. */
      let best = -1, bestD2 = Infinity;
      for (let i = 0; i < magEls.length; i++) {
        const m = magRects[i];
        if (!m) continue;
        const dx = mx - m.cx, dy = my - m.cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < m.r2 && d2 < bestD2) { bestD2 = d2; best = i; }
      }

      for (let i = 0; i < magEls.length; i++) {
        const a = magApplied[i];
        let tx = 0, ty = 0;
        if (i === best) {
          const m = magRects[i];
          // Geserannya dibatasi keras. Sejauh apapun kursornya, tombol gak
          // akan pernah pindah lebih dari MAG_MAX px — jadi mustahil nabrak
          // tetangganya selama jaraknya lebih lebar dari itu.
          tx = clamp((mx - m.cx) * 0.24, -MAG_MAX, MAG_MAX);
          ty = clamp((my - m.cy) * 0.28, -MAG_MAX, MAG_MAX);
        }
        a.x += (tx - a.x) * 0.2;          // dilembutin, biar gak patah-patah
        a.y += (ty - a.y) * 0.2;

        if (Math.abs(a.x) < 0.05 && Math.abs(a.y) < 0.05) {
          if (a.on) { magEls[i].style.transform = ""; a.on = false; }
          a.x = a.y = 0;
          continue;                        // udah diam → gak usah nyentuh DOM
        }
        magEls[i].style.transform = `translate(${a.x.toFixed(2)}px, ${a.y.toFixed(2)}px)`;
        a.on = true;
      }

      requestAnimationFrame(loop);
    })();

    const HOVERABLE = "a, button, input, textarea, .work, .skill, .note, .toggle";
    addEventListener("pointerover", (e) => {
      const t = e.target.closest(HOVERABLE);
      const l = e.target.closest("[data-cursor]");
      cursor.classList.toggle("is-hover", !!t);
      if (l) { label.textContent = l.dataset.cursor; cursor.classList.add("is-label"); }
      else cursor.classList.remove("is-label");
    });

  }

  /* ---------------- 3. SOUND (WebAudio, default OFF) ---------------- */
  const sound = (() => {
    let ctx = null, on = localStorage.getItem("snd") === "1";
    const btn = $("#soundBtn");
    const sync = () => btn.classList.toggle("is-on", on);
    sync();

    const play = (freq = 620, dur = 0.05, type = "sine", vol = 0.05) => {
      if (!on) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(vol, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + dur);
      } catch (_) {}
    };

    btn.addEventListener("click", () => {
      on = !on; localStorage.setItem("snd", on ? "1" : "0"); sync();
      if (on) { play(880, .08); toast("Efek suara: nyala"); } else toast("Efek suara: mati");
    });

    document.addEventListener("click", (e) => { if (e.target.closest("a, button")) play(700, .04, "triangle"); });
    document.addEventListener("pointerover", (e) => { if (e.target.closest(".skill, .work, .chip")) play(1200, .02, "sine", .02); });

    return { play };
  })();

  /* ---------------- 4. TEMA ---------------- */
  const THEMES = ["electics", "kertas", "rimba", "arang"];
  const setTheme = (name, announce) => {
    if (!THEMES.includes(name)) return false;
    document.documentElement.dataset.theme = name;
    localStorage.setItem("theme", name);
    $$(".palette__sw").forEach((b) => b.classList.toggle("is-active", b.dataset.themeSet === name));
    $("meta[name=theme-color]").setAttribute("content", cssVar("--bg"));
    if (window.__recolor) window.__recolor();
    if (window.__bgTheme) window.__bgTheme();   // pita latar ikut ganti blend mode
    if (announce) toast(`Tema: ${name}`);
    return true;
  };
  $$(".palette__sw").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.themeSet, true)));
  // Nama tema lama ("neon"/"cyber"/...) masih nyangkut di localStorage pengunjung
  // lama. setTheme balikin false kalau namanya gak dikenal → jatuh ke default.
  if (!setTheme(localStorage.getItem("theme"))) setTheme(THEMES[0]);

  /* ---------------- 4b. LATAR: PITA LANYARD BERJALAN ----------------
     Bukan blob gradient, bukan partikel, bukan starfield — tiga-tiganya
     udah jadi wallpaper default tiap situs. Ini pita bertekstur lanyard
     BAKTI ELECTICS yang jalan diagonal pelan, kayak ban berjalan kain.
     Motifnya punya Rafie, jadi latarnya mustahil ketuker sama situs lain.

     Teksturnya diubah jadi abu-abu dulu, terus ditumpuk pakai blend mode:
     'lighter' di tema gelap, 'multiply' di tema terang — jadi pitanya
     nyatu sama latar apapun temanya, bukan nempel kayak stiker. */
  (function background() {
    const cv = $("#bgCanvas");
    const CFG = S.background || {};
    const ALPHA = CFG.opacity == null ? 0.13 : CFG.opacity;
    if (!cv || !S.lanyardStrap || ALPHA <= 0) return;

    const c = cv.getContext("2d", { alpha: true });
    const ANGLE = (CFG.angle == null ? -22 : CFG.angle) * Math.PI / 180;
    const SPEED = CFG.speed == null ? 1 : CFG.speed;

    let W = 0, H = 0, diag = 0;
    let tile = null, tileW = 0, tileH = 0, glowSprite = null;
    let bands = [], raf = null, mode = "lighter", lightBg = false;
    let mx = -9999, my = -9999, glow = 0;

    /* Latar terang butuh blend yang beda, jadi cek kecerahannya dulu */
    const bgIsLight = () => {
      const m = /^#([0-9a-f]{6})$/i.exec(cssVar("--bg"));
      if (!m) return false;
      const n = parseInt(m[1], 16);
      return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) > 140;
    };

    const buildBands = () => {
      const n = perf.on ? 2 : clamp(CFG.bands || 3, 1, 5);
      bands = [];
      for (let i = 0; i < n; i++) {
        bands.push({
          off: (i + 0.5) / n,                                   // posisi melintang
          speed: (i % 2 ? -1 : 1) * (0.9 + i * 0.55) * SPEED,   // selang-seling arah
          shift: Math.random() * 3000,
          a: 1 - i * 0.2,
          w: 120,
        });
      }
    };

    const measure = () => {
      // Latar gak butuh setajam layar retina — render di bawah 1x itu
      // penghematan fill-rate paling gede dan matanya gak bakal sadar.
      const dpr = Math.min(devicePixelRatio || 1, perf.on ? 0.75 : 1);
      W = innerWidth; H = innerHeight;
      diag = Math.hypot(W, H);
      cv.width = Math.max(1, Math.round(W * dpr));
      cv.height = Math.max(1, Math.round(H * dpr));
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const base = clamp(Math.min(W, H) * 0.17, 86, 200);
      bands.forEach((b, i) => { b.w = base * (1 - i * 0.16); });
    };

    const applyTheme = () => {
      lightBg = bgIsLight();
      mode = lightBg ? "multiply" : "lighter";
    };
    window.__bgTheme = () => { applyTheme(); if (REDUCED) render(0); };

    const render = (time) => {
      if (!tile || !W) return;
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = mode;

      const px = Math.cos(ANGLE + Math.PI / 2), py = Math.sin(ANGLE + Math.PI / 2);
      const cx = W / 2, cy = H / 2;

      for (const b of bands) {
        const scale = b.w / tileH;
        const needSrc = diag / scale;                 // lebar tekstur yang kepakai
        if (needSrc >= tileW) continue;               // pita kegedean, lewati

        let sx = (time * 0.02 * b.speed + b.shift) % tileW;
        if (sx < 0) sx += tileW;

        c.save();
        c.translate(cx + px * (b.off - 0.5) * diag * 0.92, cy + py * (b.off - 0.5) * diag * 0.92);
        c.rotate(ANGLE);
        c.globalAlpha = ALPHA * b.a;

        // Cuma gambar bagian tekstur yang beneran kelihatan. Kalau kepotong
        // di ujung gulungan, sambung sisanya dari awal biar mulus.
        const first = Math.min(needSrc, tileW - sx);
        c.drawImage(tile, sx, 0, first, tileH, -diag / 2, -b.w / 2, first * scale, b.w);
        if (first < needSrc) {
          const rest = needSrc - first;
          c.drawImage(tile, 0, 0, rest, tileH, -diag / 2 + first * scale, -b.w / 2, rest * scale, b.w);
        }
        c.restore();
      }

      // Sorotan yang ngikutin kursor — kainnya kayak kena cahaya.
      if (glowSprite && !lightBg && !perf.on && glow > 0.02) {
        const r = 300;
        c.globalAlpha = glow * 0.5;
        c.drawImage(glowSprite, mx - r, my - r, r * 2, r * 2);
      }

      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
    };

    /* Penjaga FPS nebeng di loop ini — dulu nempel di loop partikel hero
       yang sekarang udah dibuang. Kalau 2 detik berturut-turut di bawah
       40fps, mode ringan nyala sendiri tanpa notifikasi. */
    let fpsFrames = 0, fpsLast = 0, lowStreak = 0;
    const watchFps = (time) => {
      fpsFrames++;
      if (!fpsLast) { fpsLast = time; return; }
      if (time - fpsLast < 1000) return;
      const fps = (fpsFrames * 1000) / (time - fpsLast);
      fpsFrames = 0; fpsLast = time;
      if (fps < 40 && !perf.on) { if (++lowStreak >= 2) perf.set(true); }
      else lowStreak = 0;
    };

    const loop = (time) => {
      raf = requestAnimationFrame(loop);
      watchFps(time);
      glow += ((mx > -9000 ? 1 : 0) - glow) * 0.06;
      render(time);
    };
    const start = () => { if (!raf && !REDUCED) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = null; };

    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener("pointerleave", () => { mx = my = -9999; });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

    let rt;
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { measure(); REDUCED ? render(0) : start(); }, 200);
    });

    /* ----- siapkan tekstur ----- */
    const img = new Image();
    img.onload = () => {
      const oc = document.createElement("canvas");
      oc.width = img.naturalWidth; oc.height = img.naturalHeight;
      const o = oc.getContext("2d");
      // abu-abu: warna aslinya kelewat ramai buat jadi latar
      try { o.filter = "grayscale(1) contrast(1.2) brightness(1.05)"; } catch (_) {}
      o.drawImage(img, 0, 0);
      tile = oc; tileW = oc.width; tileH = oc.height;

      // sprite sorotan dibikin sekali, bukan bikin gradient tiap frame
      const gs = document.createElement("canvas");
      gs.width = gs.height = 256;
      const g2 = gs.getContext("2d");
      const grd = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, "rgba(255,255,255,.16)");
      grd.addColorStop(1, "rgba(255,255,255,0)");
      g2.fillStyle = grd; g2.fillRect(0, 0, 256, 256);
      glowSprite = gs;

      buildBands(); measure(); applyTheme();
      REDUCED ? render(0) : start();
    };
    img.onerror = () => console.warn("Tekstur latar gak kebaca:", S.lanyardStrap);
    img.src = S.lanyardStrap;
  })();

  /* ---------------- 5. NAV ---------------- */
  const nav = $("#nav"), pill = $("#navPill"), navLinks = $$(".nav__link");

  /* Tinggi dokumen diukur sekali & saat berubah — bukan tiap event scroll.
     Baca scrollHeight di dalam handler scroll = forced reflow tiap frame. */
  const progressBar = $("#progressBar");
  let docH = 1, scrollQueued = false;
  const measureDoc = () => { docH = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  measureDoc();
  addEventListener("resize", measureDoc);
  if (window.ResizeObserver) new ResizeObserver(measureDoc).observe(document.body);

  const onScroll = () => {
    scrollQueued = false;
    nav.classList.toggle("is-stuck", scrollY > 40);
    progressBar.style.width = (scrollY / docH) * 100 + "%";
  };
  addEventListener("scroll", () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  const movePill = (el) => {
    if (!el || innerWidth <= 860) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = el.offsetWidth + "px";
    pill.style.transform = `translateX(${el.offsetLeft}px)`;
  };
  const activeLink = () => navLinks.find((l) => l.classList.contains("is-active"));
  navLinks.forEach((l) => {
    l.addEventListener("pointerenter", () => movePill(l));
    l.addEventListener("click", () => { $(".nav__links").classList.remove("is-open"); $("#burger").classList.remove("is-open"); });
  });
  $(".nav__links").addEventListener("pointerleave", () => movePill(activeLink()));

  $("#burger").addEventListener("click", (e) => {
    e.currentTarget.classList.toggle("is-open");
    $(".nav__links").classList.toggle("is-open");
  });

  const navObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((l) => l.classList.toggle("is-active", l.dataset.nav === en.target.id));
      movePill(activeLink());
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["about", "skills", "lab", "works", "guestbook", "contact"].forEach((id) => {
    const el = document.getElementById(id); if (el) navObs.observe(el);
  });

  /* ---------------- 6. HERO — dipegang js/hero3d.js ----------------
     Partikel 2D-nya dibuang, diganti adegan WebGL. Adegan itu jalan sebagai
     ES module terpisah karena three.js cuma tersedia dalam bentuk ESM,
     sementara file ini script biasa.

     Yang ditinggal di sini cuma jembatannya. Kalau modul 3D-nya gagal dimuat
     atau GPU-nya gak sanggup, ketiga fungsi ini tetap ada sebagai fungsi
     kosong — halaman jalan normal, cuma tanpa 3D. */
  window.__recolor = () => {};
  window.__rebuildParticles = () => {};
  window.__heroStart = () => {};

  let rzT;
  addEventListener("resize", () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => movePill(activeLink()), 220);
  });

  /* ---------------- 7. TYPING ROLE ---------------- */
  (function typeRoles() {
    const el = $("#roleText");
    let i = 0, j = 0, del = false;
    const tick = () => {
      const word = S.roles[i % S.roles.length];
      el.textContent = word.slice(0, j);
      if (!del && j < word.length) j++;
      else if (!del && j === word.length) { del = true; return setTimeout(tick, 1600); }
      else if (del && j > 0) j--;
      else { del = false; i++; }
      setTimeout(tick, del ? 38 : 78);
    };
    tick();
  })();

  /* ---------------- 8. JAM & IDENTITAS ---------------- */
  (function clock() {
    const el = $("#clock");
    const t = () => { el.textContent = new Date().toLocaleTimeString("id-ID", { hour12: false }); };
    t(); setInterval(t, 1000);
  })();

  $("#loc").textContent = S.location;
  $("#statusText").textContent = S.status;
  $("#metaStatus").textContent = S.status;
  $("#metaLoc").textContent = S.location;
  $("#tagline").textContent = S.tagline;
  $("#navMark").textContent = S.initials;
  /* ---------------- NAMA KINETIK ----------------
     Tiap huruf dibungkus tiga lapis, karena tiga hal pengen ngatur
     transform yang sama dan bakal saling nimpa kalau ditumpuk di satu elemen:

       .hero__ltr      → JavaScript: reaksi ke kursor
       .hero__ltr > i  → CSS: animasi masuk (sekali jalan)
       .hero__ltr > b  → CSS: gelombang naik-turun + tebal-tipis (terus-terusan)

     Bricolage Grotesque itu variable font, jadi ketebalannya bisa dianimasiin
     beneran (800 → 560 → 800) — bukan cuma ganti-ganti bold dan regular. */
  (function kineticName() {
    const el = $("#heroName");
    const txt = (S.name || "").toUpperCase();

    // Pembaca layar dapat satu nama utuh, bukan dieja huruf per huruf
    el.setAttribute("aria-label", S.legalName || S.fullName || txt);
    el.innerHTML = [...txt].map((ch, i) =>
      `<span class="hero__ltr" style="--i:${i}" aria-hidden="true"><i><b>${ch === " " ? "&nbsp;" : ch}</b></i></span>`
    ).join("");

    const eyebrow = $("#heroEyebrow");
    if (eyebrow) eyebrow.querySelector("span").textContent = S.legalName || S.fullName || "";

    if (TOUCH || REDUCED) return;

    const ltrs = $$(".hero__ltr", el);
    if (!ltrs.length) return;

    let rects = [], dirty = true, px = -9999, py = -9999, queued = false;
    const mark = () => (dirty = true);
    addEventListener("scroll", mark, { passive: true });
    addEventListener("resize", mark);

    const measure = () => {
      /* Pakai offsetLeft/offsetTop, BUKAN getBoundingClientRect: huruf-hurufnya
         lagi dianimasiin transform, dan rect ikut kebaca miring — hasilnya
         posisi yang kebaca ngaco terus makin lama makin geser sendiri.
         offset* itu posisi tata letak, kebal transform. */
      const host = ltrs[0].offsetParent || el;
      const box = host.getBoundingClientRect();
      rects = ltrs.map((l) => ({
        cx: box.left + l.offsetLeft + l.offsetWidth / 2,
        cy: box.top + l.offsetTop + l.offsetHeight / 2,
        w: l.offsetWidth || 1,
      }));
      dirty = false;
    };

    const apply = () => {
      queued = false;
      if (dirty) measure();
      for (let i = 0; i < ltrs.length; i++) {
        const m = rects[i];
        const dx = px - m.cx, dy = py - m.cy;
        const reach = m.w * 2.1;
        const d = Math.hypot(dx, dy);
        const f = d < reach ? (1 - d / reach) ** 2 : 0;   // kuadrat = jatuhnya lebih halus
        ltrs[i].style.transform = f > 0.005
          ? `translate(${(-dx * f * 0.18).toFixed(2)}px, ${(-dy * f * 0.24).toFixed(2)}px) rotate(${(-dx / m.w * f * 6).toFixed(2)}deg)`
          : "";
      }
    };

    const heroSec = $("#hero");
    heroSec.addEventListener("pointermove", (e) => {
      px = e.clientX; py = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(apply); }
    }, { passive: true });
    heroSec.addEventListener("pointerleave", () => {
      px = py = -9999;
      if (!queued) { queued = true; requestAnimationFrame(apply); }
    });
  })();

  // kartu lanyard
  $("#idInitial").textContent = S.initials;
  $("#idName").textContent = S.legalName || S.fullName;
  $("#idRole").textContent = S.major || S.roles[0];
  $("#idOrg").textContent = S.cardOrg || "";
  $("#idEmail").textContent = S.email;
  $("#metaCampus").textContent = S.campus || "—";
  $("#idNo").textContent = `ID·${new Date().getFullYear()}`;
  if (S.photo) {
    const img = $("#idPhoto"), ini = $("#idInitial");
    img.alt = `Foto ${S.fullName}`;
    img.onload = () => { img.hidden = false; ini.hidden = true; };
    img.onerror = () => { console.warn(`Foto "${S.photo}" gak ketemu — pakai inisial.`); };
    img.src = S.photo;
  }
  $("#mixerAva").textContent = S.initials;
  $("#footName").textContent = S.fullName;
  $("#mailText").textContent = S.email;
  $("#year").textContent = new Date().getFullYear();
  $(".nav__brandtext").innerHTML = `${S.fullName.toLowerCase()}<i>.dev</i>`;

  /* ---------------- 9. RENDER KONTEN DARI CONFIG ---------------- */
  // marquee
  (function marquee() {
    const words = ["WEB DEVELOPER", "INTERACTIVE", "CLEAN CODE", "FAST", "RESPONSIVE", "CREATIVE"];
    const chunk = words.map((w, i) => `<span class="marquee__item">${i % 2 ? `<b>${w}</b>` : w}<i>✦</i></span>`).join("");
    $("#marqueeTrack").innerHTML = chunk + chunk;
  })();

  // about
  $("#aboutText").innerHTML = S.about.map((p) => `<p class="reveal">${p}</p>`).join("");

  // stats
  $("#stats").innerHTML = S.stats.map((s) => `
    <div class="stat reveal">
      <b><span data-count="${s.value}">0</span><i>${s.suffix}</i></b>
      <span>${s.label}</span>
    </div>`).join("");

  // skills
  $("#skillChips").innerHTML = S.skillGroups
    .map((g, i) => `<button class="chip ${i === 0 ? "is-active" : ""}" data-group="${g.id}">${g.label}</button>`).join("");

  /* Tanpa bar persentase. Angka self-rating gak bisa diverifikasi siapa pun
     dan semua orang nulis angka tinggi — jadi buat recruiter nilainya nol.
     Yang dipajang: di mana skill-nya beneran kepakai. */
  const LEVELS = {
    sering:  { label: "Sering dipakai", cls: "is-core" },
    belajar: { label: "Lagi dipelajari", cls: "is-learning" },
  };

  $("#skillGrid").innerHTML = S.skills.map((s) => {
    const lv = LEVELS[s.level] || LEVELS.belajar;
    return `
    <article class="skill reveal ${lv.cls}" data-group="${s.group}" data-tilt>
      <div class="skill__top">
        <h3 class="skill__name">${s.name}</h3>
        <span class="skill__level">${lv.label}</span>
      </div>
      ${s.note ? `<p class="skill__note">${s.note}</p>` : ""}
    </article>`;
  }).join("");

  $$(".chip").forEach((chip) => chip.addEventListener("click", () => {
    $$(".chip").forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    const g = chip.dataset.group;
    $$(".skill").forEach((s) => s.classList.toggle("is-hidden", g !== "all" && s.dataset.group !== g));
  }));

  // works — kalau belum ada project, tampilin kartu jujur, bukan project karangan
  if (!S.projects.length) {
    $("#railTrack").innerHTML = `
      <article class="work work--empty" style="--wc:var(--accent)">
        <span class="work__num">SOON</span>
        <div class="work__visual"><span>?</span></div>
        <span class="work__type">Belum ada · ${new Date().getFullYear()}</span>
        <h3 class="work__title">Lagi digodok</h3>
        <p class="work__desc">Project gw belum ada yang siap dipajang di sini. Daripada masang portofolio karangan, mending gw kosongin dulu — bagian ini bakal keisi sendiri.<br><br>Sementara itu, website yang lagi lo buka ini juga hasil kerjaan gw. Cek section Lab kalau mau lihat isinya.</p>
        <a class="work__go" href="#contact" data-cursor="ajak">
          Ajak gw bikin sesuatu
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
        </a>
      </article>`;
    $(".works .section__sub").textContent = "Masih kosong — dan gw milih jujur soal itu.";
    $(".rail__nav").style.display = "none";
  } else {
  /* Empat baris studi kasus: masalah → yang dibangun → keputusan tersulit →
     hasil. Baris yang masih kosong di config gak dirender sama sekali,
     jadi kartunya gak pernah kelihatan bolong. */
  const row = (label, val) => val ? `<div class="case__row"><dt>${label}</dt><dd>${val}</dd></div>` : "";

  $("#railTrack").innerHTML = S.projects.map((p, i) => {
    const study = row("Masalahnya", p.problem) + row("Yang gw bangun", p.built)
                + row("Keputusan tersulit", p.decision) + row("Hasilnya", p.outcome);
    const live = p.link && p.link !== "#";
    return `
    <article class="work" style="--wc:${p.accent}" data-tilt>
      <div class="work__bg"></div>
      <span class="work__num">${String(i + 1).padStart(2, "0")} / ${String(S.projects.length).padStart(2, "0")}</span>
      <div class="work__visual"><span>${p.title.charAt(0)}</span></div>
      <span class="work__type">${p.type} · ${p.year}</span>
      <h3 class="work__title">${p.title}</h3>
      <p class="work__desc">${p.desc}</p>
      ${study ? `<dl class="case">${study}</dl>` : ""}
      <div class="work__tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      <div class="work__links">
        ${live ? `<a class="work__go" href="${p.link}" target="_blank" rel="noopener" data-cursor="buka">
          Buka situsnya
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
        </a>` : ""}
        ${p.repo ? `<a class="work__go work__go--alt" href="${p.repo}" target="_blank" rel="noopener" data-cursor="kode">Lihat kode</a>` : ""}
      </div>
    </article>`;
  }).join("");

    // Selama project masih sedikit, kasih satu kartu kosong di belakangnya.
    // Lebih jujur daripada maksa ngisi rail sama project karangan.
    if (S.projects.length < 4) {
      $("#railTrack").insertAdjacentHTML("beforeend", `
        <article class="work work--ghost">
          <span class="work__num">${String(S.projects.length + 1).padStart(2, "0")} / —</span>
          <div class="work__visual"><span>+</span></div>
          <span class="work__type">Slot kosong</span>
          <h3 class="work__title">Berikutnya</h3>
          <p class="work__desc">Gw masih di awal jalan, jadi rak ini belum penuh. Daripada diisi project karangan biar kelihatan rame, mending gw biarin kosong sampai ada yang beneran layak dipajang.</p>
          <a class="work__go" href="#contact" data-cursor="ajak">
            Punya ide buat diisi?
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
          </a>
        </article>`);
    }
    if (S.projects.length < 2) $(".rail__nav").style.display = "none";
  }

  // Link ke profil GitHub di bawah daftar karya
  if (S.githubProfile) {
    $("#worksMore").innerHTML =
      `Yang belum masuk sini ada di <a href="${S.githubProfile}" target="_blank" rel="noopener" data-cursor="buka">GitHub gw</a> — termasuk tugas kuliah AI &amp; data.`;
  }

  // CV + GitHub sebagai tombol besar di kontak
  const actions = [];
  if (S.resume) {
    actions.push(`<a class="btn btn--solid" href="${S.resume}" download data-magnetic data-cursor="unduh"><span>Unduh CV</span></a>`);
  }
  if (S.githubProfile) {
    actions.push(`<a class="btn btn--ghost" href="${S.githubProfile}" target="_blank" rel="noopener" data-magnetic data-cursor="buka"><span>Lihat GitHub</span></a>`);
  }
  $("#contactActions").innerHTML = actions.join("");

  // socials
  $("#socials").innerHTML = S.socials.map((s) => `
    <a class="social reveal" href="${s.url}" target="_blank" rel="noopener" data-magnetic data-cursor="buka">
      <b>${s.label}</b><span>${s.handle}</span>
    </a>`).join("");

  // konten baru punya [data-magnetic] → ukur ulang cache-nya sekali
  if (window.__refreshMags) window.__refreshMags();

  /* ---------------- 10. REVEAL + COUNTER + BAR ---------------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");

      $$("[data-count]", en.target).forEach((c) => {
        const target = +c.dataset.count;
        let n = 0;
        const step = () => {
          n += Math.max(1, target / 34);
          if (n >= target) return (c.textContent = target);
          c.textContent = Math.floor(n);
          requestAnimationFrame(step);
        };
        step();
      });
      revealObs.unobserve(en.target);
    });
  }, { threshold: 0.15 });
  const observeReveals = () => $$(".reveal:not(.in)").forEach((el) => revealObs.observe(el));
  observeReveals();

  /* ---------------- 11. TILT 3D ---------------- */
  /* Cuma 1 elemen yang di-track, rect-nya diukur sekali pas kursor masuk,
     dan update-nya dibatasi 1x per frame lewat rAF. */
  if (!TOUCH && !REDUCED) {
    let el = null, rect = null, px = 0, py = 0, queued = false;

    const apply = () => {
      queued = false;
      if (!el || !rect) return;
      const x = (px - rect.left) / rect.width, y = (py - rect.top) / rect.height;
      el.style.setProperty("--mx", x * 100 + "%");
      el.style.setProperty("--my", y * 100 + "%");
      if (!perf.on) {
        el.style.transform =
          `perspective(900px) rotateY(${(x - .5) * 9}deg) rotateX(${(.5 - y) * 9}deg) translateY(-4px)`;
      }
    };

    const release = () => { if (el) { el.style.transform = ""; el = null; rect = null; } };

    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-tilt]");
      if (t === el) return;
      release();
      if (t) { el = t; rect = t.getBoundingClientRect(); }
    });

    document.addEventListener("pointermove", (e) => {
      if (!el) return;
      px = e.clientX; py = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(apply); }
    }, { passive: true });

    addEventListener("scroll", release, { passive: true });
  }

  /* ---------------- 11b. LANYARD — VERLET PHYSICS ----------------
     Bentuknya segitiga, kayak lanyard beneran yang dililit di leher:
     dua tali turun dari kiri & kanan, ketemu di satu titik (klip),
     kartunya nggantung dari titik itu.

     Tali = rantai titik yang saling diiket jarak (verlet integration).
     Tiap frame: inersia → gravitasi → koreksi jarak berkali-kali.
     Talinya kaku kayak webbing beneran: cuma nahan pas MULUR (boleh kendor),
     tapi regangnya dibatasi tipis — ditarik ya ngikut, dilepas ya balik
     ayun-ayun biasa, bukan mantul-mantul kayak karet.

     Strap-nya digambar di <canvas>: tiap ruas tali = potongan tekstur
     lanyard asli yang diputar ngikutin arah ruasnya — jadi cetakannya
     beneran ikut melengkung, bukan gambar kaku yang cuma digeser. */
  (function lanyard() {
    const wrap = $("#lanyard");
    if (!wrap) return;
    const cv = $("#strapCanvas"), c = cv.getContext("2d"), card = $("#idcard");

    /* Angka-angka di bawah ini hasil sweep, bukan tebakan:
       20 iterasi + koreksi bolak-balik = tali cuma melar ~2% pas diam
       (12 iterasi masih 16%, 4 iterasi 27% — kelihatan molor).
       Damping 0.93 bikin ayunan berhenti ~2 detik, gak goyang kelamaan. */
    const M = 12;            // titik per tali
    const GRAV = 0.62;       // gravitasi per frame
    const DAMP = 0.93;       // gesekan udara — makin kecil makin cepat berhenti
    const MAX_V = 60;        // batas kecepatan biar gak meledak
    const STRETCH = 1.12;    // batas mulur tipis = talinya kaku, bukan karet
    const ELASTIC = 1;       // 1 = koreksi penuh tiap iterasi
    const ITER = 20;         // iterasi koreksi jarak per frame

    let all = [], L = [], R = [], Rrev = [], joint = null, cardBot = null;
    let W = 0, H = 0, CW = 220, CH = 330, restLen = 20, SW = 17, spread = 90;
    let drag = null, wrapRect = null, raf = null, sleep = 0;
    let tex = null, texW = 0, texH = 0, span = 0.28;

    /* ----- ukur ulang & siapkan canvas ----- */
    const measure = () => {
      W = wrap.clientWidth; H = wrap.clientHeight;
      CW = card.offsetWidth || 220; CH = card.offsetHeight || 330;
      // Lebar strap & bentangan "leher" diukur dari lebar KARTU, bukan lebar
      // kotak — biar bentuk V-nya tetap sama pas layout pindah ke 1 kolom
      // (kotaknya jadi selebar layar, V-nya bakal kependekan kalau ikut kotak).
      SW = clamp(CW * 0.085, 13, 20);
      spread = clamp(CW * 0.46, 44, 108);

      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.imageSmoothingQuality = "high";
      wrapRect = null;

      // Berapa panjang tekstur yang dipakai tiap sisi. Dihitung dari rasio
      // panjang:lebar strap di layar, biar cetakannya gak ketarik gepeng.
      if (texW && texH) {
        const ropePx = Math.hypot(spread, Math.max(118, H - CH - 40));
        span = clamp((ropePx / SW) * texH / texW, 0.06, 0.42);
      }
    };

    const mk = (x, y, pin) => {
      const p = { x, y, ox: x, oy: y, pin: !!pin, px: x, py: y };
      all.push(p);
      return p;
    };

    const build = () => {
      measure();
      all = []; L = []; R = [];
      const jx = W / 2, jy = Math.max(118, H - CH - 40);

      joint = mk(jx, jy);                       // titik ketemunya dua tali
      for (let i = 0; i < M - 1; i++) {
        const t = i / (M - 1);
        L.push(mk(jx - spread + spread * t, jy * t, i === 0));
        R.push(mk(jx + spread - spread * t, jy * t, i === 0));
      }
      L.push(joint); R.push(joint);             // dua-duanya nyambung ke titik yang SAMA
      Rrev = [...R].reverse();
      cardBot = mk(jx, jy + CH);

      restLen = Math.hypot(spread, jy) / (M - 1);
    };

    /* ----- koreksi jarak antara 2 titik ----- */
    const solve = (a, b, len, stiff, rope) => {
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      if (rope && d <= len) return;                  // kendor = dibiarin
      const max = len * STRETCH;
      const over = d > max;
      const k = ((d - (over ? max : len)) / d) * 0.5 * (over ? 1 : stiff);
      const ox = dx * k, oy = dy * k;
      if (!a.pin) { a.x += ox; a.y += oy; }
      if (!b.pin) { b.x -= ox; b.y -= oy; }
    };

    /* ----- gambar satu tali sebagai pita bertekstur ----- */
    const ribbon = (pts, t0, t1) => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        c.save();
        c.translate(a.x, a.y);
        c.rotate(Math.atan2(dy, dx));
        if (tex) {
          const s0 = t0 + (t1 - t0) * (i / n);
          const s1 = t0 + (t1 - t0) * ((i + 1) / n);
          // +0.8px nutup celah antar ruas
          c.drawImage(tex, s0 * texW, 0, (s1 - s0) * texW, texH, 0, -SW / 2, len + 0.8, SW);
        } else {
          c.fillStyle = cssVar("--accent");
          c.fillRect(0, -SW / 2, len + 0.8, SW);
        }
        c.restore();
      }
    };

    const render = () => {
      if (!W) return;
      c.clearRect(0, 0, W, H);
      const A = clamp(S.strapOffset == null ? 0.24 : S.strapOffset, 0, Math.max(0, 1 - span * 2));
      ribbon(L, A, A + span);                   // sisi kiri: turun dari leher ke klip
      ribbon(Rrev, A + span, A + span * 2);     // sisi kanan: naik lagi — cetakannya nyambung
      const ang = Math.atan2(cardBot.y - joint.y, cardBot.x - joint.x) * 180 / Math.PI - 90;
      card.style.transform =
        `translate(${(joint.x - CW / 2).toFixed(2)}px, ${joint.y.toFixed(2)}px) rotate(${ang.toFixed(2)}deg)`;
    };

    const stop = () => { cancelAnimationFrame(raf); raf = null; };
    const start = () => { if (!raf) { sleep = 0; raf = requestAnimationFrame(step); } };

    function step(t) {
      let energy = 0;

      // 1. inersia + gravitasi
      for (let i = 0; i < all.length; i++) {
        const p = all[i];
        if (p.pin) { p.x = p.px; p.y = p.py; p.ox = p.x; p.oy = p.y; continue; }
        const vx = clamp((p.x - p.ox) * DAMP, -MAX_V, MAX_V);
        const vy = clamp((p.y - p.oy) * DAMP, -MAX_V, MAX_V);
        p.ox = p.x; p.oy = p.y;
        p.x += vx; p.y += vy + GRAV;
        energy += Math.abs(vx) + Math.abs(vy);
      }

      // 2. angin pelan biar gak kaku pas diam
      if (!drag && !REDUCED) {
        const sway = Math.sin(t * 0.0011) * 0.05;
        joint.x += sway; cardBot.x += sway;
      }

      // 3. tarikan kursor — dibagi ke atas & bawah kartu sesuai posisi pegangan
      if (drag) {
        const f = drag.t;
        const gx = joint.x + (cardBot.x - joint.x) * f;
        const gy = joint.y + (cardBot.y - joint.y) * f;
        const ex = (drag.x - gx) * 0.34, ey = (drag.y - gy) * 0.34;
        joint.x += ex * (1 - f); joint.y += ey * (1 - f);
        cardBot.x += ex * f;     cardBot.y += ey * f;
        energy += 10;
      }

      // 4. koreksi jarak: dua tali + kartu yang kaku.
      //    Arahnya dibolak-balik tiap iterasi — koreksi merambat dari dua ujung,
      //    jadi rantai panjang cepat konvergen tanpa nambah iterasi.
      for (let k = 0; k < ITER; k++) {
        const back = k % 2 === 1;
        for (let j = 0; j < M - 1; j++) {
          const i = back ? M - 2 - j : j;
          solve(L[i], L[i + 1], restLen, ELASTIC, true);
          solve(R[i], R[i + 1], restLen, ELASTIC, true);
        }
        solve(joint, cardBot, CH, 1, false);
      }

      // 5. jangan kabur kejauhan
      for (let i = 0; i < all.length; i++) {
        const p = all[i];
        if (p.pin) continue;
        p.x = clamp(p.x, -W * 0.7, W * 1.7);
        p.y = clamp(p.y, -140, H + 190);
      }

      render();

      // 6. tidur kalau udah anteng → gak buang frame percuma
      if (!drag && energy < 0.25) { if (++sleep > 40) return stop(); } else sleep = 0;
      raf = requestAnimationFrame(step);
    }

    /* ----- interaksi ----- */
    const local = (e) => {
      wrapRect = wrapRect || wrap.getBoundingClientRect();
      return { x: e.clientX - wrapRect.left, y: e.clientY - wrapRect.top };
    };
    addEventListener("scroll", () => (wrapRect = null), { passive: true });

    card.addEventListener("pointerdown", (e) => {
      const p = local(e);
      const dx = cardBot.x - joint.x, dy = cardBot.y - joint.y;
      // t = 0 kalau megang bagian atas kartu, 1 kalau bagian bawah
      const t = clamp(((p.x - joint.x) * dx + (p.y - joint.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      drag = { id: e.pointerId, x: p.x, y: p.y, t, moved: 0 };
      try { card.setPointerCapture(e.pointerId); } catch (_) {}
      start();
    });

    card.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = local(e);
      drag.moved += Math.abs(p.x - drag.x) + Math.abs(p.y - drag.y);
      drag.x = p.x; drag.y = p.y;
    });

    const release = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.moved < 6) {                      // gerak dikit = dianggap klik
        card.classList.toggle("is-flipped");
        sound.play(560, .07, "triangle");
      }
      drag = null; sleep = 0; start();
    };
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
    card.addEventListener("pointerenter", start);

    card.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      card.classList.toggle("is-flipped");
    });

    let rt;
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { build(); start(); }, 220);
    });

    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: 0.05 }).observe(wrap);

    /* ----- muat tekstur strap ----- */
    if (S.lanyardStrap) {
      const img = new Image();
      img.onload = () => {
        // Shading tepi ditempel SEKALI di awal (bukan tiap frame), biar
        // strap-nya kelihatan membulat kayak webbing, bukan pita datar.
        const oc = document.createElement("canvas");
        oc.width = img.naturalWidth; oc.height = img.naturalHeight;
        const o = oc.getContext("2d");
        o.drawImage(img, 0, 0);
        const g = o.createLinearGradient(0, 0, 0, oc.height);
        g.addColorStop(0,   "rgba(0,0,0,.42)");
        g.addColorStop(.14, "rgba(255,255,255,.18)");
        g.addColorStop(.5,  "rgba(255,255,255,.02)");
        g.addColorStop(.86, "rgba(0,0,0,.14)");
        g.addColorStop(1,   "rgba(0,0,0,.46)");
        o.fillStyle = g;
        o.fillRect(0, 0, oc.width, oc.height);
        tex = oc; texW = oc.width; texH = oc.height;
        measure(); render(); start();
      };
      img.onerror = () => console.warn(`Tekstur strap "${S.lanyardStrap}" gak ketemu — pakai warna polos.`);
      img.src = S.lanyardStrap;
    }

    build(); render(); start();
  })();

  /* ---------------- 12. LIVE LAB — TABS ---------------- */
  (function tabs() {
    const tabsEl = $$(".lab__tab"), bg = $("#labTabBg");
    const move = (el) => { bg.style.width = el.offsetWidth + "px"; bg.style.transform = `translateX(${el.offsetLeft - 5}px)`; };
    tabsEl.forEach((t) => t.addEventListener("click", () => {
      tabsEl.forEach((x) => x.classList.remove("is-active"));
      t.classList.add("is-active"); move(t);
      $$(".lab__panel").forEach((p) => p.classList.toggle("is-active", p.dataset.panel === t.dataset.tab));
      observeReveals();
    }));
    requestAnimationFrame(() => move(tabsEl[0]));
    addEventListener("resize", () => move($(".lab__tab.is-active")));
  })();

  /* ---------------- 13. LIVE LAB — CODE EDITOR ---------------- */
  (function editor() {
    const input = $("#codeInput"), frame = $("#preview"), ms = $("#renderMs");

    const PRESETS = {
      "Kartu Kaca": `<style>
  body { display:grid; place-items:center; min-height:100vh; margin:0;
    background:linear-gradient(135deg,#1c2a8c,#0f1435); font-family:system-ui }
  .card { padding:34px; color:#f2f0e4;
    background:rgba(242,240,228,.10); backdrop-filter:blur(14px);
    border:1px solid rgba(242,240,228,.28); text-align:center }
  h2 { margin:0 0 8px; color:#f2ef4e }
</style>
<div class="card">
  <h2>Glassmorphism</h2>
  <p>Edit kodenya, langsung berubah.</p>
</div>`,

      "Tombol Sorot": `<style>
  body { display:grid; place-items:center; min-height:100vh; margin:0;
    background:#0f1435; font-family:system-ui }
  .btn { padding:16px 40px; border:2px solid #f2ef4e;
    background:transparent; color:#f2ef4e; font-size:17px; letter-spacing:2px;
    cursor:pointer; transition:.35s; text-transform:uppercase }
  .btn:hover { background:#f2ef4e; color:#0f1435 }
</style>
<button class="btn">Hover Gw</button>`,

      "Loader": `<style>
  body { display:grid; place-items:center; min-height:100vh; margin:0; background:#0f1435 }
  .l { width:64px; height:64px; border-radius:50%;
    border:5px solid rgba(242,240,228,.15); border-top-color:#f2ef4e;
    animation:spin 1s linear infinite }
  @keyframes spin { to { transform:rotate(360deg) } }
</style>
<div class="l"></div>`,

      "Teks Gradient": `<style>
  body { display:grid; place-items:center; min-height:100vh; margin:0;
    background:#0f1435; font-family:system-ui }
  h1 { font-size:12vw; margin:0; font-weight:800; letter-spacing:-.05em;
    background:linear-gradient(90deg,#f2ef4e,#f4849b,#f2f0e4);
    background-size:200% auto; -webkit-background-clip:text;
    background-clip:text; color:transparent;
    animation:shine 3s linear infinite }
  @keyframes shine { to { background-position:200% center } }
</style>
<h1>KEREN</h1>`,

      "Kartu Hover": `<style>
  body { display:grid; place-items:center; min-height:100vh; margin:0;
    background:#0f1435; font-family:system-ui }
  .box { width:220px; height:280px; color:#f2f0e4;
    background:#161d4d; border:1px solid rgba(242,240,228,.18); padding:22px;
    transition:.5s cubic-bezier(.16,1,.3,1); cursor:pointer }
  .box:hover { transform:translateY(-14px) rotate(-2deg);
    border-color:#f2ef4e; box-shadow:0 30px 60px -20px rgba(0,0,0,.6) }
  .tag { color:#f2ef4e; font-size:12px; letter-spacing:2px }
</style>
<div class="box">
  <div class="tag">HOVER GW</div>
  <h2>Micro-interaction</h2>
  <p style="color:#9aa2c4">Detail kecil yang bikin beda.</p>
</div>`,
    };

    const DEFAULT = PRESETS["Kartu Kaca"];

    $("#presets").innerHTML = Object.keys(PRESETS)
      .map((k) => `<button class="preset" data-preset="${k}">${k}</button>`).join("");

    let t0 = 0, deb;
    const render = () => {
      t0 = performance.now();
      frame.srcdoc = input.value;
    };
    frame.addEventListener("load", () => { ms.textContent = Math.round(performance.now() - t0) + "ms"; });

    const schedule = () => { clearTimeout(deb); deb = setTimeout(render, 260); };

    input.value = DEFAULT;
    render();
    input.addEventListener("input", schedule);

    // Tab = indentasi, bukan pindah fokus
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      e.preventDefault();
      const s = input.selectionStart, en = input.selectionEnd;
      input.value = input.value.slice(0, s) + "  " + input.value.slice(en);
      input.selectionStart = input.selectionEnd = s + 2;
      schedule();
    });

    $$(".preset").forEach((b) => b.addEventListener("click", () => {
      input.value = PRESETS[b.dataset.preset];
      render(); toast(`Preset: ${b.dataset.preset}`);
    }));

    $("#codeReset").addEventListener("click", () => { input.value = DEFAULT; render(); toast("Kode direset"); });
  })();

  /* ---------------- 14. LIVE LAB — STYLE MIXER ---------------- */
  (function mixer() {
    const OPTS = [
      { c: "is-glass",    label: "Glassmorphism", css: "backdrop-filter: blur(16px);\nbackground: rgba(255,255,255,.07);" },
      { c: "is-round",    label: "Sudut Membulat", css: "border-radius: 24px;" },
      { c: "is-gradient", label: "Background Gradient", css: "background: linear-gradient(140deg, var(--accent), var(--accent-2));" },
      { c: "is-shadow",   label: "Glow Shadow", css: "box-shadow: 0 24px 60px -18px var(--accent);" },
      { c: "is-float",    label: "Animasi Melayang", css: "animation: float 3.5s ease-in-out infinite;" },
      { c: "is-big",      label: "Padding Lega", css: "padding: 40px;" },
      { c: "is-outline",  label: "Gaya Outline", css: "background: transparent;\nborder: 2px solid var(--accent);" },
    ];

    const card = $("#mixerCard"), code = $("#mixerCode");
    $("#mixerControls").innerHTML = OPTS
      .map((o) => `<button class="toggle" data-c="${o.c}"><span>${o.label}</span><i></i></button>`).join("");

    const paint = () => {
      const active = OPTS.filter((o) => card.classList.contains(o.c));
      const body = active.length
        ? active.map((o) => "  " + o.css.replace(/\n/g, "\n  ")).join("\n")
        : "  /* nyalain tombol di sebelah buat nulis CSS */";
      code.innerHTML = `<span class="k">.kartu</span> {\n${body}\n}`;
    };

    $$(".toggle").forEach((t) => t.addEventListener("click", () => {
      t.classList.toggle("is-on");
      card.classList.toggle(t.dataset.c);
      paint(); sound.play(520, .05, "square", .03);
    }));

    paint();
  })();

  /* ---------------- 15. RAIL KARYA (drag + tombol) ---------------- */
  (function rail() {
    const rail = $("#rail"), line = $("#railLine");
    let down = false, startX = 0, startL = 0, moved = 0;

    const progress = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const p = max > 0 ? rail.scrollLeft / max : 0;
      line.style.width = 100 / Math.max(1, S.projects.length) + "%";
      line.style.transform = `translateX(${p * (rail.clientWidth ? (100 * (S.projects.length - 1)) : 0)}%)`;
    };
    rail.addEventListener("scroll", progress, { passive: true });
    progress();

    rail.addEventListener("pointerdown", (e) => {
      down = true; moved = 0; startX = e.clientX; startL = rail.scrollLeft;
      rail.classList.add("is-drag");
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const d = e.clientX - startX;
      moved = Math.abs(d);
      rail.scrollLeft = startL - d;
    });
    addEventListener("pointerup", () => { down = false; rail.classList.remove("is-drag"); });
    rail.addEventListener("click", (e) => { if (moved > 8) e.preventDefault(); }, true);

    // scroll roda vertikal → geser horizontal saat kursor di rail
    rail.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const max = rail.scrollWidth - rail.clientWidth;
      const next = rail.scrollLeft + e.deltaY;
      if (next > 0 && next < max) { e.preventDefault(); rail.scrollLeft = next; }
    }, { passive: false });

    const step = () => (rail.querySelector(".work")?.offsetWidth || 380) + 18;
    $("#railNext").addEventListener("click", () => rail.scrollBy({ left: step(), behavior: "smooth" }));
    $("#railPrev").addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: "smooth" }));
    rail.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") rail.scrollBy({ left: step(), behavior: "smooth" });
      if (e.key === "ArrowLeft") rail.scrollBy({ left: -step(), behavior: "smooth" });
    });
  })();

  /* ---------------- 16. BUKU TAMU ----------------
     Pesannya sekarang disimpan di server (Upstash Redis lewat /api/guestbook),
     jadi apa yang ditulis orang kelihatan sama semua pengunjung.

     Tombol hapus SENGAJA cuma muncul buat pemilik situs. Pengunjung gak
     dikasih tombolnya, dan kalaupun ada yang ngirim permintaan hapus manual,
     server nolak tanpa token rahasia. Nyembunyiin tombol doang itu bukan
     pengamanan — pengamanan beneran ada di server.

     Kalau API-nya belum siap atau lagi mati, modul ini mundur ke localStorage
     supaya bagian ini gak pernah kelihatan rusak. Bedanya dikasih tau jujur
     lewat tulisan kecil di bawah form. */
  const guestbook = (() => {
    const API = "/api/guestbook";
    const CACHE = "gb-notes-v2";        // cadangan lokal
    const ADMIN = "gb-admin";           // token pemilik, cuma ada di browser Rafie
    const wall = $("#gbWall"), note = $(".gb__note");

    let notes = [];
    let online = false;

    const esc = (s) => String(s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
    const ago = (ts) => {
      const d = (Date.now() - ts) / 1000;
      if (d < 60) return "baru aja";
      if (d < 3600) return Math.floor(d / 60) + " mnt lalu";
      if (d < 86400) return Math.floor(d / 3600) + " jam lalu";
      return Math.floor(d / 86400) + " hari lalu";
    };

    const token = () => { try { return localStorage.getItem(ADMIN) || ""; } catch { return ""; } };
    const localLoad = () => { try { return JSON.parse(localStorage.getItem(CACHE)) || S.guestbookSeed; } catch { return S.guestbookSeed; } };
    const localSave = (n) => { try { localStorage.setItem(CACHE, JSON.stringify(n)); } catch (_) {} };

    const setNote = (txt) => { if (note) note.textContent = txt; };

    const render = () => {
      const owner = !!token();
      wall.innerHTML = notes.map((n, i) => `
        <div class="note" style="transform:rotate(${(i % 4 - 1.5) * 1.6}deg); animation-delay:${Math.min(i, 12) * 0.04}s">
          ${owner && n.id ? `<button class="note__del" data-id="${esc(n.id)}" aria-label="Hapus pesan">✕</button>` : ""}
          <p class="note__msg">${esc(n.msg)}</p>
          <div class="note__foot">
            <span class="note__ava">${esc(String(n.name).charAt(0).toUpperCase())}</span>
            <span class="note__name">${esc(n.name)}</span>
            <span class="note__time">${ago(n.ts)}</span>
          </div>
        </div>`).join("");

      if (!owner) return;
      $$("[data-id]", wall).forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("Hapus pesan ini?")) return;
        try {
          const r = await fetch(`${API}?id=${encodeURIComponent(b.dataset.id)}`, {
            method: "DELETE", headers: { "x-admin-token": token() },
          });
          if (!r.ok) throw new Error(r.status);
          notes = notes.filter((n) => n.id !== b.dataset.id);
          render(); toast("Pesan dihapus");
        } catch (_) { toast("Gagal hapus — token salah?"); }
      }));
    };

    const pull = async () => {
      try {
        const r = await fetch(API, { headers: { accept: "application/json" } });
        const data = await r.json();
        if (!r.ok || !data.ok) throw new Error(data.error || r.status);
        notes = data.notes || [];
        online = true;
        localSave(notes);
        setNote("Pesannya tersimpan permanen dan kelihatan sama semua pengunjung.");
      } catch (_) {
        notes = localLoad();
        online = false;
        setNote("Server buku tamu lagi gak kebaca — pesan kamu sementara cuma tersimpan di browser ini.");
      }
      render();
    };

    $("#gbForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#gbName").value.trim(), msg = $("#gbMsg").value.trim();
      const trap = $("#gbSite");                       // kolom jebakan bot
      if (!name || !msg) return;

      const btn = $("#gbForm button[type=submit]");
      if (btn) btn.disabled = true;

      if (online) {
        try {
          const r = await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, msg, website: trap ? trap.value : "" }),
          });
          const data = await r.json();
          if (!r.ok || !data.ok) throw new Error(data.error || "gagal");
          if (data.note) notes.unshift(data.note);
          $("#gbMsg").value = "";
          toast("Makasih udah mampir.");
          sound.play(980, .1, "sine", .06);
        } catch (err) {
          toast(String(err.message).slice(0, 60) || "Gagal kirim, coba lagi.");
        }
      } else {
        notes.unshift({ id: "local-" + Date.now(), name, msg, ts: Date.now() });
        localSave(notes);
        $("#gbMsg").value = "";
        toast("Tersimpan di browser ini aja — server lagi gak kebaca.");
      }

      if (btn) btn.disabled = false;
      render();
    });

    pull();

    return {
      add: (name, msg) => {                            // dipakai perintah `sign` di terminal
        $("#gbName").value = name; $("#gbMsg").value = msg;
        $("#gbForm").requestSubmit();
      },
      setToken: (t) => {
        try { t ? localStorage.setItem(ADMIN, t) : localStorage.removeItem(ADMIN); } catch (_) {}
        render();
        return !!t;
      },
      hasToken: () => !!token(),
    };
  })();

  /* ---------------- 17. COPY EMAIL ---------------- */
  $("#copyEmail").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(S.email);
      toast("Email disalin ✓");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = S.email; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
      toast("Email disalin ✓");
    }
  });

  /* ---------------- 18. TERMINAL ---------------- */
  (function terminal() {
    const box = $("#terminal"), body = $("#termBody"), input = $("#termInput");
    const history = []; let hi = -1;

    const write = (html, cls = "") => {
      const p = document.createElement("p");
      if (cls) p.className = cls;
      p.innerHTML = html;
      body.appendChild(p);
      body.scrollTop = body.scrollHeight;
    };

    const open = () => {
      box.classList.add("is-open"); box.setAttribute("aria-hidden", "false");
      setTimeout(() => input.focus(), 120);
      if (!body.childElementCount) {
        write(`<span class="ok">${S.fullName}@web</span> — terminal interaktif v1.0`);
        write(`Ketik <span class="ok">help</span> buat lihat daftar perintah.`, "dim");
      }
    };
    const close = () => { box.classList.remove("is-open"); box.setAttribute("aria-hidden", "true"); };

    $("#termToggle").addEventListener("click", open);
    $("#termClose").addEventListener("click", close);
    box.addEventListener("click", (e) => { if (e.target === box) close(); });

    const CMDS = {
      help: () => write(
        `<span class="ok">Perintah tersedia:</span>\n` +
        `  help        daftar perintah ini\n` +
        `  whoami      kenalan sama gw\n` +
        `  skills      daftar kemampuan\n` +
        `  projects    daftar karya\n` +
        `  contact     cara menghubungi\n` +
        `  social      link sosial media\n` +
        `  theme [x]   ganti tema (neon/cyber/solar/mono)\n` +
        `  sign [pesan] tulis di buku tamu\n` +
        `  goto [x]    loncat ke section\n` +
        `  lite [on|off] mode hemat GPU\n` +
        `  admin [token] mode pemilik (buat hapus pesan)\n` +
        `  matrix      ???\n` +
        `  date        tanggal & jam sekarang\n` +
        `  clear       bersihin layar\n` +
        `  exit        tutup terminal`),

      whoami: () => write(
        `<span class="ok">${S.fullName}</span> — ${S.roles[0]}\n` +
        `Lokasi : ${S.location}\n` +
        `Status : ${S.status}\n\n${S.tagline}`),

      skills: () => S.skills.forEach((s) => {
        const bars = "█".repeat(Math.round(s.level / 10)) + "░".repeat(10 - Math.round(s.level / 10));
        write(`  ${s.name.padEnd(24, " ")} <span class="ok">${bars}</span> ${s.level}%`);
      }),

      projects: () => S.projects.forEach((p, i) =>
        write(`  <span class="ok">${String(i + 1).padStart(2, "0")}</span> ${p.title} — <span class="dim">${p.type} (${p.year})</span>`)),

      contact: () => write(`Email : <span class="ok">${S.email}</span>\nKetik <span class="ok">social</span> buat link lainnya.`),

      social: () => S.socials.forEach((s) => write(`  ${s.label.padEnd(12, " ")} <span class="ok">${s.url}</span>`)),

      theme: (arg) => {
        if (!arg) return write(`Tema: ${THEMES.join(", ")}`, "dim");
        setTheme(arg, true) ? write(`Tema diganti ke <span class="ok">${arg}</span>`) : write(`Tema "${arg}" gak ada.`, "err");
      },

      goto: (arg) => {
        const el = document.getElementById(arg || "");
        if (!el) return write(`Section "${arg}" gak ketemu. Coba: about, skills, lab, works, guestbook, contact`, "err");
        close(); el.scrollIntoView({ behavior: "smooth" });
      },

      sign: (arg) => {
        if (!arg) return write(`Pakai: sign [pesan kamu]`, "err");
        guestbook.add("Anon (terminal)", arg);
        write(`Pesan ditempel di buku tamu <span class="ok">✓</span>`);
      },

      date: () => write(new Date().toLocaleString("id-ID", { dateStyle: "full", timeStyle: "medium" })),

      matrix: () => {
        const chars = "アイウエオカキクケコ01ラリルレロ{}<>/;=";
        let n = 0;
        const iv = setInterval(() => {
          write(`<span class="ok">${Array.from({ length: 46 }, () => chars[(Math.random() * chars.length) | 0]).join("")}</span>`);
          if (++n > 14) { clearInterval(iv); write(`<span class="dim">Wake up, ${S.fullName}...</span>`); }
        }, 70);
      },

      lite: (arg) => {
        const on = arg ? arg.toLowerCase() === "on" : !perf.on;
        perf.set(on);
        write(`Mode ringan: <span class="ok">${on ? "NYALA" : "MATI"}</span>`);
      },

      /* Token pemilik disimpan di browser ini doang. Fungsinya cuma
         MEMUNCULKAN tombol hapus — keputusan boleh-tidaknya tetap di server. */
      admin: (arg) => {
        if (!arg) {
          write(`Status: ${guestbook.hasToken() ? '<span class="ok">token terpasang</span>' : "belum ada token"}`);
          return write(`Pakai: admin &lt;token&gt;  ·  admin off`, "dim");
        }
        if (arg.toLowerCase() === "off") {
          guestbook.setToken("");
          return write(`Token dihapus dari browser ini.`);
        }
        guestbook.setToken(arg);
        write(`Token disimpan. Tombol hapus sekarang muncul di buku tamu.`, "ok");
      },

      sudo: () => write(`Nice try — lo gak punya akses root di sini.`, "err"),
      clear: () => (body.innerHTML = ""),
      exit: () => close(),
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.min(hi + 1, history.length - 1); input.value = history[hi] || ""; return; }
      if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.max(hi - 1, -1); input.value = hi < 0 ? "" : history[hi]; return; }
      if (e.key !== "Enter") return;

      const raw = input.value.trim();
      input.value = "";
      if (!raw) return;
      history.unshift(raw); hi = -1;

      write(`<span class="dim">guest@rafie.dev:~$</span> <span class="cmd">${raw.replace(/</g, "&lt;")}</span>`);
      const [cmd, ...rest] = raw.split(" ");
      const fn = CMDS[cmd.toLowerCase()];
      fn ? fn(rest.join(" ")) : write(`command not found: ${cmd.replace(/</g, "&lt;")} — ketik <span class="ok">help</span>`, "err");
      sound.play(440, .03, "square", .03);
    });

    // shortcut keyboard global
    addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (e.key === "`" || (e.key === "Escape" && box.classList.contains("is-open"))) {
        if (e.key === "`" && typing && document.activeElement !== input) return;
        e.preventDefault();
        box.classList.contains("is-open") ? close() : open();
      }
      if ((e.key === "t" || e.key === "T") && !typing) {
        const cur = document.documentElement.dataset.theme;
        setTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length], true);
      }
    });
  })();

  /* ---------------- 19. EASTER EGG: KONAMI ---------------- */
  (function konami() {
    const CODE = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
    let idx = 0;
    addEventListener("keydown", (e) => {
      idx = e.key.toLowerCase() === CODE[idx].toLowerCase() ? idx + 1 : 0;
      if (idx !== CODE.length) return;
      idx = 0;
      document.body.classList.toggle("party");
      toast(document.body.classList.contains("party") ? "PARTY MODE ON" : "Party mode off");
      sound.play(1200, .3, "sawtooth", .06);
    });
  })();

  /* ---------------- 20. SALAM DI CONSOLE ---------------- */
  console.log(
    `%c${S.fullName} %c— ${S.roles[0]}`,
    "font-size:34px;font-weight:800;color:#f2ef4e",
    "font-size:14px;color:#888"
  );
  console.log(`%cNgintip source code? Berarti kita satu jenis  →  ${S.email}`, "font-size:13px;color:#9aa2c4");
})();
