/* =========================================================
   GERBANG HERO 3D

   File ini SENGAJA gak meng-import three.js di baris atas. Import statis
   bikin browser ngunduh library-nya duluan buat SEMUA pengunjung — termasuk
   yang buka dari HP, yang gak akan pernah lihat adegan 3D-nya.

   three.js itu 357 KB, alias 60% dari total bobot halaman. Ngirim itu ke
   paket data orang cuma buat hiasan yang gak dia tonton itu gak sopan.

   Jadi import-nya dinamis: cuma dijalanin kalau perangkatnya lolos saringan.
   Kalau gak lolos, hero tetap utuh — nama, role, tagline, tombol, semuanya
   HTML biasa, dan latarnya udah punya animasi pita sendiri.
   ========================================================= */

const cv = document.getElementById("heroGL");
const hero = document.getElementById("hero");

if (cv && hero) {
  const mq = (q) => window.matchMedia(q).matches;

  const reasons = [];
  if (mq("(prefers-reduced-motion: reduce)")) reasons.push("pengunjung minta animasi dikurangi");
  if (mq("(max-width: 900px)")) reasons.push("layar kecil");
  if (mq("(pointer: coarse)") && mq("(max-width: 1100px)")) reasons.push("perangkat sentuh");
  if ((navigator.hardwareConcurrency || 8) <= 2) reasons.push("CPU terbatas");
  if (navigator.connection?.saveData) reasons.push("mode hemat data");

  // Cek WebGL beneran ada, bukan cuma nebak dari ukuran layar
  if (!reasons.length) {
    try {
      const t = document.createElement("canvas");
      if (!(t.getContext("webgl2") || t.getContext("webgl"))) reasons.push("WebGL gak didukung");
    } catch (_) { reasons.push("WebGL gak didukung"); }
  }

  if (reasons.length) {
    cv.remove();
    document.documentElement.classList.add("no-gl");
    console.info("Hero 3D dilewati:", reasons.join(", "), "— three.js gak diunduh.");
  } else {
    import("./hero3d-scene.js").catch((e) => {
      cv.remove();
      document.documentElement.classList.add("no-gl");
      console.warn("Hero 3D gagal dimuat, halaman lanjut normal.", e);
    });
  }
}
