/* =========================================================
   ADEGAN HERO 3D — pita lanyard, WebGL (three.js)

   File ini cuma dimuat lewat import dinamis dari js/hero3d.js, dan cuma
   kalau perangkatnya lolos saringan di sana. Jangan di-import langsung
   dari HTML — nanti three.js keunduh di HP juga.

   Kenapa pita lanyard, bukan bola/blob/knot bawaan?
   Karena motifnya artwork BAKTI ELECTICS punya Rafie sendiri. Bola berputar
   bisa dibikin siapa aja dalam 10 menit; ini gak bisa ditiru tanpa lanyard-nya.

   Pitanya dibangun manual dari kurva 3D: tiap titik sepanjang kurva dikasih
   dua vertex ke kiri & kanan sepanjang binormal (Frenet frame), jadi pita
   pipih yang memuntir ngikutin lekukan kurvanya. Bukan TubeGeometry —
   itu bikin selang bulat, bukan pita.

   Kalau WebGL gak jalan, seluruh file ini nyerah diam-diam dan hero tetap
   tampil normal: nama, role, tagline, tombol — semuanya HTML biasa.
   ========================================================= */
import * as THREE from "../vendor/three.module.min.js";

const S = window.SITE || {};
const cv = document.getElementById("heroGL");
const hero = document.getElementById("hero");
if (cv && hero) init();

function init() {
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance",
    });
  } catch (e) {
    cv.style.display = "none";              // GPU gak sanggup → hero tetap utuh
    console.warn("WebGL gak tersedia, hero 3D dilewati.");
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
  camera.position.set(0, 0, 15);

  /* ---------- pita dari kurva ---------- */
  function ribbonGeometry(curve, seg, width) {
    const frames = curve.computeFrenetFrames(seg, false);
    const pos = [], uv = [], idx = [];
    const p = new THREE.Vector3();
    const hw = width / 2;

    for (let i = 0; i <= seg; i++) {
      curve.getPointAt(i / seg, p);
      const B = frames.binormals[i];
      pos.push(p.x + B.x * hw, p.y + B.y * hw, p.z + B.z * hw);
      pos.push(p.x - B.x * hw, p.y - B.y * hw, p.z - B.z * hw);
      const u = i / seg;
      uv.push(u, 1, u, 0);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function makeCurve(seed) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push(new THREE.Vector3(
        (t - 0.5) * 38,
        Math.sin(t * Math.PI * 1.7 + seed) * 3.4,
        Math.cos(t * Math.PI * 1.3 + seed * 1.6) * 4.0,
      ));
    }
    return new THREE.CatmullRomCurve3(pts);
  }

  /* ---------- tekstur ---------- */
  const TEX_ASPECT = 4354 / 96;             // rasio artwork lanyard
  const loader = new THREE.TextureLoader();
  const tex = loader.load(
    S.lanyardStrap || "assets/lanyard-strap.jpg",
    undefined, undefined,
    () => console.warn("Tekstur pita hero gak kebaca."),
  );
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);

  const group = new THREE.Group();
  scene.add(group);

  const RIBBONS = [
    { seed: 0.0, width: 1.85, seg: 220, z: 0, rot: 0.00, scale: 1.00, op: 1.00 },
    { seed: 2.1, width: 1.25, seg: 180, z: -7, rot: 0.42, scale: 0.85, op: 0.45 },
  ];

  for (const r of RIBBONS) {
    const curve = makeCurve(r.seed);
    const geo = ribbonGeometry(curve, r.seg, r.width);
    const map = tex.clone();
    map.needsUpdate = true;
    map.wrapS = THREE.RepeatWrapping;
    // Repeat dihitung dari panjang kurva : lebar pita, biar cetakannya
    // gak ketarik gepeng. Nilainya di bawah 1 → gak ada sambungan berulang.
    map.repeat.x = curve.getLength() / (r.width * TEX_ASPECT);

    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map, side: THREE.DoubleSide, roughness: 0.62, metalness: 0.06,
      transparent: r.op < 1, opacity: r.op,
    }));
    mesh.position.z = r.z;
    mesh.rotation.z = r.rot;
    mesh.scale.setScalar(r.scale);
    mesh.userData.map = map;
    mesh.userData.speed = 0.018 + r.seed * 0.004;
    group.add(mesh);
  }

  /* ---------- cahaya ---------- */
  const amb = new THREE.AmbientLight(0xffffff, 0.5);
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  const rim = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(4, 6, 8);
  rim.position.set(-6, -3, -5);
  scene.add(amb, key, rim);

  const paintLights = () => {
    // lampu belakang ikut warna aksen tema, biar 3D-nya nyatu sama halaman
    try { rim.color.set(cssVar("--accent") || "#f2ef4e"); } catch (_) {}
  };
  paintLights();
  window.__recolor = paintLights;           // dipanggil waktu tema diganti

  /* ---------- ukuran ---------- */
  let W = 0, H = 0;
  function resize() {
    W = hero.clientWidth; H = hero.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // Di layar sempit, kamera dimundurin biar pitanya tetap muat utuh
    camera.position.z = 15 + Math.max(0, (1.1 - W / H)) * 9;
    camera.updateProjectionMatrix();
  }

  /* ---------- interaksi ---------- */
  let tx = 0, ty = 0, rx = 0, ry = 0;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { tx = ty = 0; });

  /* ---------- loop ---------- */
  let raf = null, last = 0, visible = true;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(64, now - last || 16); last = now;

    ry += ((Math.sin(now * 0.00018) * 0.45 + tx * 0.55) - ry) * 0.045;
    rx += ((Math.sin(now * 0.00013) * 0.16 - ty * 0.30) - rx) * 0.045;
    group.rotation.y = ry;
    group.rotation.x = rx;

    for (const m of group.children) m.userData.map.offset.x -= m.userData.speed * dt * 0.001;

    renderer.render(scene, camera);
  }

  const start = () => { if (!raf && visible && !REDUCED) { last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = null; };

  window.__heroStart = start;
  window.__rebuildParticles = () => { resize(); REDUCED ? renderer.render(scene, camera) : start(); };

  addEventListener("resize", () => { resize(); if (REDUCED) renderer.render(scene, camera); });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    visible ? start() : stop();
  }, { threshold: 0.01 }).observe(hero);

  resize();
  renderer.render(scene, camera);           // satu frame diam dulu
  if (!REDUCED) start();
}
