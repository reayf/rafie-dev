/* =========================================================
   VERLET SILK ENGINE — Raw WebGL Hero Stage
   Simulasi fisika Verlet 18-ruas + puntiran orde-1 + subdivisi
   Catmull-Rom + shader Blinn-Phong GLSL. Tekstur pita digenerate
   secara prosedural mengikuti palet warna aktif (Obsidian, Midnight,
   Nocturne Jade, Alabaster).
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  const stage = document.getElementById("curtainStage") || document.getElementById("hero");
  const cv = document.getElementById("curtain");
  const telemetryEl = document.getElementById("stageTelemetry");
  const pluckBtn = document.getElementById("pluckCurtainBtn");
  if (!stage || !cv) return;

  const giveUp = () => {
    root.classList.remove("has-curtain");
    root.classList.add("no-curtain", "curtain-in");
    cv.remove();
  };

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return giveUp();

  const gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return giveUp();
  root.classList.add("has-curtain");

  /* ---------- GLSL Shaders ---------- */
  const VS = `
    attribute vec2 aPos;
    attribute vec2 aUv;
    attribute vec4 aTw;
    uniform vec2 uRes;
    uniform vec2 uOff;
    varying vec2 vUv;
    varying vec4 vTw;
    void main() {
      vec2 p = (aPos + uOff) / uRes * 2.0 - 1.0;
      gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
      vUv = aUv;
      vTw = aTw;
    }`;

  const FS = `
    precision mediump float;
    uniform sampler2D uTex;
    uniform vec3 uBack;
    varying vec2 vUv;
    varying vec4 vTw;
    void main() {
      float c = vTw.x;
      vec3 n = normalize(vec3(vTw.y * vTw.zw, c));
      if (c < 0.0) n = -n;
      vec3 L = normalize(vec3(-0.35, -0.55, 0.78));
      float diff = max(dot(n, L), 0.0);
      float spec = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 28.0);
      vec3 col = texture2D(uTex, vUv).rgb;
      if (c < 0.0) col = mix(col, uBack, 0.58);
      float edge = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
      col *= (0.50 + 0.58 * diff) * (0.82 + 0.18 * edge);
      col += spec * 0.22;
      gl_FragColor = vec4(col, 1.0);
    }`;

  const FS_SHADOW = `
    precision mediump float;
    uniform float uAlpha;
    void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, uAlpha); }`;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const link = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "aPos");
    gl.bindAttribLocation(p, 1, "aUv");
    gl.bindAttribLocation(p, 2, "aTw");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };

  let progMain, progShadow;
  try {
    progMain = link(VS, FS);
    progShadow = link(VS, FS_SHADOW);
  } catch (e) {
    return giveUp();
  }

  const U = (p, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
  const uMain = U(progMain, ["uRes", "uOff", "uTex", "uBack"]);
  const uShadow = U(progShadow, ["uRes", "uOff", "uAlpha"]);

  const vbo = gl.createBuffer();
  const ibo = gl.createBuffer();
  const tex = gl.createTexture();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  /* ---------- Physics Constants ---------- */
  const M = 18;
  const SUB = 3;
  const K = M * SUB;
  const FLOATS = 8;
  const STEP = 1000 / 60;
  const GRAV = 0.42;
  const DAMP = 0.976;
  const MAXV = 38;
  const ITER = 12;
  const WIND = 0.05;
  const TEX_ASPECT = 4096 / 128;

  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const lite = () => document.body.classList.contains("lite");
  const mulberry = (seed) => () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  let strips = [];
  let verts = null;
  let idxCount = 0;
  let W = 0;
  let H = 0;
  let radius = 92;
  let introAt = 0;
  let introDone = false;
  let ready = false;
  let back = [0.08, 0.07, 0.06];
  let shadowAlpha = 0.34;
  let rect = { left: 0, top: 0 };

  const ptr = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, on: false };

  function build() {
    W = cv.clientWidth;
    H = cv.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, lite() ? 1 : 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    radius = W < 520 ? 64 : 88;

    const rnd = mulberry(19);
    const n = Math.round(clamp(W / (W < 520 ? 38 : 44), 7, 14));
    const pitch = W / n;
    strips = [];
    for (let i = 0; i < n; i++) {
      const x = pitch * (i + 0.5) + (rnd() - 0.5) * pitch * 0.1;
      const w = pitch * (0.62 + rnd() * 0.08);
      const wave = 0.5 + 0.5 * Math.sin((i / n) * Math.PI * 2.1 + 0.7);
      const len = H * (0.72 + 0.18 * wave + rnd() * 0.04);
      const s = {
        x,
        w,
        len,
        span: Math.min(0.95, len / (w * TEX_ASPECT)),
        phase: rnd() * 6.283,
        twist0: (rnd() - 0.5) * 0.9,
        delay: i * 32,
        intro: introDone ? 1 : 0,
        open: introDone ? 1 : 0,
        pts: [],
        tw: [],
      };
      s.u1 = s.span + ((i * 0.618 + rnd() * 0.18) % 1) * (1 - s.span);
      const seg = len / M;
      for (let j = 0; j <= M; j++) {
        const y = seg * j;
        s.pts.push({ x, y, ox: x, oy: y });
        s.tw.push({ a: 0, t: 0 });
      }
      strips.push(s);
    }

    verts = new Float32Array(n * (K + 1) * 2 * FLOATS);
    const idx = new Uint16Array(n * K * 6);
    let o = 0;
    for (let s = 0; s < n; s++) {
      const base = s * (K + 1) * 2;
      for (let k = 0; k < K; k++) {
        const a = base + k * 2;
        idx[o++] = a;
        idx[o++] = a + 1;
        idx[o++] = a + 2;
        idx[o++] = a + 1;
        idx[o++] = a + 3;
        idx[o++] = a + 2;
      }
    }
    idxCount = o;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  }

  const rope = (a, b, len, pinA) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= len || d < 1e-6) return;
    const k = (d - len) / d;
    if (pinA) {
      b.x -= dx * k;
      b.y -= dy * k;
      return;
    }
    a.x += dx * k * 0.5;
    a.y += dy * k * 0.5;
    b.x -= dx * k * 0.5;
    b.y -= dy * k * 0.5;
  };

  function simulate(t) {
    const R = radius;
    const R2 = R * R;
    for (const s of strips) {
      const P = s.pts;
      const T = s.tw;
      const seg = s.len / M;

      const top = -(1 - s.open) * (s.len + 24);
      const drop = top - P[0].y;
      P[0].x = P[0].ox = s.x;
      P[0].y = P[0].oy = top;
      if (drop) {
        for (let j = 1; j <= M; j++) {
          P[j].y += drop;
          P[j].oy += drop;
        }
      }

      for (let j = 1; j <= M; j++) {
        const p = P[j];
        const k = j / M;
        const vx = clamp((p.x - p.ox) * DAMP, -MAXV, MAXV);
        const vy = clamp((p.y - p.oy) * DAMP, -MAXV, MAXV);
        p.ox = p.x;
        p.oy = p.y;
        const wind =
          WIND *
          k *
          (Math.sin(t * 0.001 + s.phase + j * 0.22) + 0.6 * Math.sin(t * 0.00041 + s.x * 0.012));
        p.x += vx + wind;
        p.y += vy + GRAV;

        if (ptr.on) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) || 1;
            const f = 1 - d / R;
            const over = R - d;
            p.x += ptr.vx * f * 0.42 + (dx / d) * over * 0.09;
            p.y += ptr.vy * f * 0.16 + (dy / d) * over * 0.035;
          }
        }
      }

      for (let it = 0; it < ITER; it++) {
        if (it & 1) {
          for (let j = M - 1; j >= 0; j--) rope(P[j], P[j + 1], seg, j === 0);
        } else {
          for (let j = 0; j < M; j++) rope(P[j], P[j + 1], seg, j === 0);
        }
      }

      for (let j = 1; j <= M; j++) {
        const k = j / M;
        const vx = P[j].x - P[j].ox;
        T[j].t =
          k *
          (s.twist0 +
            Math.sin(t * 0.0012 + s.phase + j * 0.38) * 0.22 +
            clamp(vx * 0.095, -1.25, 1.25));
      }
      for (let j = 1; j <= M; j++) {
        const prev = T[j - 1].t;
        const next = j < M ? T[j + 1].t : T[j].t;
        T[j].a += (T[j].t * 0.5 + (prev + next) * 0.25 - T[j].a) * 0.15;
      }
      T[0].a = 0;
    }
  }

  /* ---------- Geometry & Draw ---------- */
  const SX = new Float32Array(K + 1);
  const SY = new Float32Array(K + 1);
  const SA = new Float32Array(K + 1);
  const cr = (a, b, c, d, t) => {
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      0.5 *
      (2 * b +
        (c - a) * t +
        (2 * a - 5 * b + 4 * c - d) * t2 +
        (3 * b - a - 3 * c + d) * t3)
    );
  };

  function writeStrip(s, o) {
    const P = s.pts;
    const T = s.tw;
    let k = 0;
    for (let j = 0; j < M; j++) {
      const p0 = P[j > 0 ? j - 1 : 0];
      const p1 = P[j];
      const p2 = P[j + 1];
      const p3 = P[j + 2 <= M ? j + 2 : M];
      for (let q = 0; q < SUB; q++) {
        const t = q / SUB;
        SX[k] = cr(p0.x, p1.x, p2.x, p3.x, t);
        SY[k] = cr(p0.y, p1.y, p2.y, p3.y, t);
        SA[k] = T[j].a + (T[j + 1].a - T[j].a) * t;
        k++;
      }
    }
    SX[K] = P[M].x;
    SY[K] = P[M].y;
    SA[K] = T[M].a;

    const hw0 = s.w / 2;
    const uSpan = s.span;
    const u0 = s.u1 - uSpan;
    for (let i = 0; i <= K; i++) {
      const a = i > 0 ? i - 1 : 0;
      const b = i < K ? i + 1 : K;
      let tx = SX[b] - SX[a];
      let ty = SY[b] - SY[a];
      const tl = Math.sqrt(tx * tx + ty * ty);
      if (tl < 1e-4) {
        tx = 0;
        ty = 1;
      } else {
        tx /= tl;
        ty /= tl;
      }
      const nx = -ty;
      const ny = tx;
      const c = Math.cos(SA[i]);
      const sn = Math.sin(SA[i]);
      const hw = hw0 * (Math.abs(c) < 0.08 ? (c < 0 ? -0.08 : 0.08) : c);
      const u = u0 + uSpan * (i / K);

      verts[o++] = SX[i] + nx * hw;
      verts[o++] = SY[i] + ny * hw;
      verts[o++] = u;
      verts[o++] = 1;
      verts[o++] = c;
      verts[o++] = sn;
      verts[o++] = nx;
      verts[o++] = ny;

      verts[o++] = SX[i] - nx * hw;
      verts[o++] = SY[i] - ny * hw;
      verts[o++] = u;
      verts[o++] = 0;
      verts[o++] = c;
      verts[o++] = sn;
      verts[o++] = nx;
      verts[o++] = ny;
    }
    return o;
  }

  function draw() {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!strips.length) return;

    let o = 0;
    for (const s of strips) o = writeStrip(s, o);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);

    const stride = FLOATS * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 8);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 16);

    if (!lite()) {
      gl.useProgram(progShadow);
      gl.uniform2f(uShadow.uRes, W, H);
      gl.uniform2f(uShadow.uOff, 5, 10);
      gl.uniform1f(uShadow.uAlpha, shadowAlpha);
      gl.drawElements(gl.TRIANGLES, idxCount, gl.UNSIGNED_SHORT, 0);
    }

    gl.useProgram(progMain);
    gl.uniform2f(uMain.uRes, W, H);
    gl.uniform2f(uMain.uOff, 0, 0);
    gl.uniform3fv(uMain.uBack, back);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(uMain.uTex, 0);
    gl.drawElements(gl.TRIANGLES, idxCount, gl.UNSIGNED_SHORT, 0);
  }

  function updateIntro(now) {
    if (introDone) return;
    let done = true;
    for (const s of strips) {
      const k = clamp((now - introAt - s.delay) / 850, 0, 1);
      s.intro = 1 - Math.pow(1 - k, 3);
      s.open = s.intro;
      if (k < 1) done = false;
    }
    if (done) introDone = true;
  }

  /* ---------- Pluck Wave Interaction ---------- */
  function pluckWave() {
    strips.forEach((s, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      for (let j = 2; j <= M; j++) {
        const k = j / M;
        s.pts[j].ox -= dir * (6 + k * 14);
        s.tw[j].a += dir * 0.55 * k;
      }
    });
  }
  if (pluckBtn) pluckBtn.addEventListener("click", pluckWave);
  window.__pluckCurtain = pluckWave;

  /* ---------- Animation Loop ---------- */
  let raf = 0;
  let last = 0;
  let acc = 0;
  let visible = true;
  let frameTick = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const r = cv.getBoundingClientRect();
    rect.left = r.left;
    rect.top = r.top;

    updateIntro(now);

    const dt = Math.min(66, now - (last || now));
    last = now;
    acc += dt;
    const n = Math.min(4, Math.floor(acc / STEP));
    if (n) {
      const fx = ptr.on ? (ptr.tx - ptr.x) / n : 0;
      const fy = ptr.on ? (ptr.ty - ptr.y) / n : 0;
      for (let i = 0; i < n; i++) {
        ptr.vx = ptr.vx * 0.5 + fx * 0.5;
        ptr.vy = ptr.vy * 0.5 + fy * 0.5;
        ptr.x += fx;
        ptr.y += fy;
        simulate(now);
      }
      acc -= n * STEP;
      if (acc > STEP * 4) acc = 0;
    }
    draw();

    if (telemetryEl && ++frameTick % 18 === 0) {
      const vel = Math.round(Math.hypot(ptr.vx, ptr.vy) * 10) / 10;
      telemetryEl.textContent =
        vel > 0.4 ? `V=${vel.toFixed(1)} · ${strips.length} RIBBONS` : `${strips.length} RIBBONS · 60 FPS`;
    }
  }

  const start = () => {
    if (!raf && ready && visible && !document.hidden) {
      last = 0;
      acc = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  /* ---------- Pointer Input ---------- */
  const move = (e) => {
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!ptr.on) {
      ptr.x = x;
      ptr.y = y;
      ptr.vx = ptr.vy = 0;
    }
    ptr.tx = x;
    ptr.ty = y;
    ptr.on = true;
  };
  stage.addEventListener("pointermove", move, { passive: true });
  stage.addEventListener("pointerdown", move, { passive: true });
  stage.addEventListener("pointerleave", () => (ptr.on = false));
  stage.addEventListener("pointercancel", () => (ptr.on = false));
  stage.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") ptr.on = false;
  });

  new IntersectionObserver(
    ([en]) => {
      visible = en.isIntersecting;
      visible ? start() : stop();
    },
    { threshold: 0 }
  ).observe(stage);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      build();
      if (ready) draw();
    }, 180);
  });

  /* ---------- Procedural Quiet-Luxury Ribbon Texture Generator ---------- */
  const hexToRgb = (h) => {
    const m = /^#?([0-9a-f]{6})$/i.exec((h || "").trim());
    if (!m) return null;
    const v = parseInt(m[1], 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  };

  function generateLuxuryStrapCanvas() {
    const cs = getComputedStyle(root);
    const surface = cs.getPropertyValue("--surface").trim() || "#141210";
    const elevated = cs.getPropertyValue("--elevated").trim() || "#1D1A17";
    const accent = cs.getPropertyValue("--accent").trim() || "#D4B483";
    const text = cs.getPropertyValue("--text").trim() || "#F4EFE6";
    const text3 = cs.getPropertyValue("--text-3").trim() || "#968E82";

    const c = document.createElement("canvas");
    c.width = 4096;
    c.height = 128;
    const ctx = c.getContext("2d");

    // Base silk gradient
    const g = ctx.createLinearGradient(0, 0, c.width, 0);
    g.addColorStop(0, surface);
    g.addColorStop(0.25, elevated);
    g.addColorStop(0.5, surface);
    g.addColorStop(0.75, elevated);
    g.addColorStop(1, surface);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);

    // Top & bottom metallic selvedge hairlines
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 8, c.width, 3);
    ctx.fillRect(0, c.height - 11, c.width, 3);

    // Subtle telemetry ruler ticks
    ctx.fillStyle = text3;
    ctx.globalAlpha = 0.28;
    for (let x = 32; x < c.width; x += 64) {
      const h = x % 256 === 0 ? 16 : 8;
      ctx.fillRect(x, 14, 1.5, h);
      ctx.fillRect(x, c.height - 14 - h, 1.5, h);
    }

    // Editorial typography along the ribbon
    ctx.globalAlpha = 0.9;
    ctx.font = '600 42px "Bricolage Grotesque", "Archivo", sans-serif';
    ctx.textBaseline = "middle";
    const phrases = [
      "RAFIE.DEV",
      "✦",
      "AI ENGINEERING · ITS",
      "✦",
      "HYPOSENSE BIOMEDICAL ML",
      "✦",
      "VERLET GLSL ENGINE",
      "✦",
      "SPATIOTEMPORAL CV",
      "✦",
    ];
    let cursorX = 70;
    while (cursorX < c.width - 120) {
      for (const word of phrases) {
        if (cursorX >= c.width - 120) break;
        ctx.fillStyle = word === "✦" || word === "RAFIE.DEV" ? accent : text;
        ctx.fillText(word, cursorX, c.height / 2 + 2);
        cursorX += ctx.measureText(word).width + 44;
      }
    }

    return c;
  }

  function uploadProceduralTexture() {
    const c = generateLuxuryStrapCanvas();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension("EXT_texture_filter_anisotropic");
    if (an) {
      gl.texParameterf(
        gl.TEXTURE_2D,
        an.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
      );
    }
  }

  const paint = () => {
    const cs = getComputedStyle(root);
    back = hexToRgb(cs.getPropertyValue("--bg-2")) || back;
    const bg = hexToRgb(cs.getPropertyValue("--bg")) || [0, 0, 0];
    shadowAlpha = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2] > 0.5 ? 0.14 : 0.34;
    uploadProceduralTexture();
    if (ready && !raf) draw();
  };

  window.__recolor = paint;
  window.__liteChanged = () => {
    build();
    if (ready) draw();
  };

  cv.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    stop();
    giveUp();
  });

  /* ---------- Initialize Immediately (Zero LCP Block) ---------- */
  paint();
  build();
  ready = true;
  introAt = performance.now();
  root.classList.add("curtain-in");
  start();
})();
