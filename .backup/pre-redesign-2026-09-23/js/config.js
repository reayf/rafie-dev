/* =========================================================
   CONFIG — SATU-SATUNYA FILE YANG PERLU KAMU EDIT
   Semua isi website (nama, skill, project, sosmed) ada di sini.
   Ganti isinya, refresh browser, website langsung berubah.
   ========================================================= */

window.SITE = {
  /* ---------- IDENTITAS ---------- */
  // Nama besar di hero. Pendek = lebih bagus.
  name: "RAFIE",
  fullName: "Rafie",
  legalName: "Muhammad Rafie Safaraz Barus",   // dipakai di kartu lanyard
  initials: "R",

  // Judul tab browser
  pageTitle: "Rafie — Rekayasa Kecerdasan Artifisial ITS",

  // FOTO buat kartu lanyard di section "Tentang".
  // Taruh fotonya di folder assets/, terus tulis path-nya di sini.
  // Kalau dikosongin, yang muncul inisial.
  photo: "assets/foto.jpg",

  // CV/resume. Taruh PDF-nya di assets/, misal "assets/cv-rafie.pdf".
  // Kalau kosong, tombol "Unduh CV" otomatis disembunyiin.
  // Recruiter nyari tiga hal: email, GitHub, CV. Dua udah ada — ini yang ketiga.
  resume: "",

  // Tekstur strap lanyard (dibikin dari assets/LANYARD FULL.pdf).
  lanyardStrap: "assets/lanyard-strap.jpg",
  // Bagian mana dari artwork yang kelihatan (0 = ujung kiri, 1 = ujung kanan).
  strapOffset: 0.24,

  // LATAR BELAKANG — pita lanyard yang jalan diagonal pelan.
  // opacity 0 = matiin total.
  background: {
    opacity: 0.13,
    angle: -22,
    speed: 1,
    bands: 3,
  },

  // Baris kecil di kartu lanyard
  cardOrg: "BEM FTEIC ITS",
  major: "Rekayasa Kecerdasan Artifisial",
  campus: "ITS",

  // Kalimat yang diketik otomatis bergantian di hero
  roles: [
    "Mahasiswa Rekayasa Kecerdasan Artifisial",
    "AI Engineering Student",
    "Web Developer",
    "Lagi Belajar Bikin Web",
    "Creative Coder",
  ],

  tagline:
    "Mahasiswa Rekayasa Kecerdasan Artifisial ITS yang lagi seneng-senengnya bikin web. Gw percaya cara paling cepat belajar itu: bikin sesuatu, terus tunjukin.",

  location: "Surabaya, Indonesia",
  // Diganti dari "Nganggur" — jujurnya sama, tapi kebaca sebagai ajakan,
  // bukan keluhan. Ganti balik kalau lebih sreg sama versi lo.
  status: "Open buat magang & project",

  /* ---------- TENTANG ---------- */
  about: [
    "Gw Rafie, mahasiswa Rekayasa Kecerdasan Artifisial di Institut Teknologi Sepuluh Nopember.",
    "Jurusan gw soal AI, tapi yang bikin gw betah begadang justru bagian di mana logika ketemu tampilan — nulis kode yang hasilnya bisa langsung dilihat, disentuh, dan diajak main sama orang lain.",
    "Website yang lagi lo buka ini gw bangun dari nol — nol template, dan satu-satunya library yang kepakai cuma three.js buat pita 3D di halaman depan. Lanyard di sebelah itu simulasi fisika yang gw tulis sendiri, dan di section Lab ada editor kode yang bisa lo pakai sekarang juga.",
    "Belum banyak yang bisa gw pamerin — gw masih di awal jalan. Tapi kalau lo cari orang yang beneran ngerjain sampai kelar dan gak nyerah di detail, gw orangnya.",
  ],

  // Angka di bawah ini SEMUANYA fakta soal website ini sendiri —
  // bisa kamu cek sendiri, gak ada yang dikarang.
  stats: [
    { value: 2988, suffix: "", label: "Baris kode di web ini" },
    { value: 1, suffix: "", label: "Library dipakai (three.js)" },
    { value: 4, suffix: "", label: "Tema warna" },
    { value: 0, suffix: "", label: "Template dipakai" },
  ],

  /* ---------- SKILL ----------
     SENGAJA TANPA PERSENTASE.

     Bar "Python 68%" itu angka yang kamu kasih ke diri sendiri — gak ada
     yang bisa mengecek, dan semua orang nulis angka tinggi. Recruiter udah
     kebal sama itu.

     Yang dipajang di sini: DI MANA skill-nya kepakai. Satu baris bukti
     ngalahin sepuluh bar warna-warni.

     level: "sering"  = rutin dipakai
            "belajar" = lagi dipelajari, belum lancar
     note : bukti konkret. Kalau ada repo-nya, sebut. */
  skills: [
    { name: "Python", group: "data", level: "sering", note: "Tugas praktikum Machine Learning & scraping data" },
    { name: "SQL", group: "data", level: "sering", note: "Query & pengolahan data di perkuliahan" },
    { name: "Analisis Data (EDA)", group: "data", level: "sering", note: "Tugas data mining: scraping sampai eksplorasi" },
    { name: "Machine Learning", group: "data", level: "belajar", note: "Mata kuliah inti jurusan, masih tahap praktikum" },
    { name: "HTML & CSS", group: "web", level: "sering", note: "Website ini — 734 baris CSS tanpa framework" },
    { name: "JavaScript", group: "web", level: "sering", note: "Physics lanyard & engine 3D di situs ini" },
    { name: "three.js / WebGL", group: "web", level: "belajar", note: "Pita 3D di halaman depan" },
    { name: "Git & GitHub", group: "tools", level: "sering", note: "Semua kuliah & project disimpan di sana" },
    { name: "Firebase", group: "tools", level: "belajar", note: "Hosting & data buat ExpenseTracker" },
  ],

  skillGroups: [
    { id: "all", label: "Semua" },
    { id: "data", label: "AI & Data" },
    { id: "web", label: "Web" },
    { id: "tools", label: "Tools" },
  ],

  /* ---------- PROJECT ----------
     Kolom studi kasus di bawah ini yang beda antara portfolio sama
     kumpulan link. Empat pertanyaannya:

       problem  — masalah apa yang diselesaikan?
       built    — apa yang kamu bangun?
       decision — keputusan teknis paling susah, dan kenapa dipilih?
       outcome  — hasilnya apa? (ini yang paling diingat recruiter)

     Yang dikosongin gak akan muncul di halaman — jadi aman diisi bertahap. */
  projects: [
    {
      title: "ExpenseTracker",
      type: "Personal Finance Web App",
      year: "2026",                       // ⚠️ ganti kalau bukan tahun ini
      desc: "Web buat nyatet pemasukan & pengeluaran, biar kelihatan duitnya lari ke mana. Dibuka langsung dari browser, gak perlu install apa-apa.",
      link: "https://traker-pengeluaran.web.app/",
      repo: "",                           // link repo GitHub-nya kalau ada
      tags: ["Firebase Hosting", "Web App"],   // ⚠️ tambahin stack aslinya

      problem: "",
      built: "",
      decision: "",
      outcome: "",

      accent: "#f2ef4e",
    },
  ],

  // Link ke profil GitHub, dipajang di bawah daftar karya.
  // Recruiter selalu ngecek ini — panduan personal branding nyebutnya
  // "sepuluh detik Googling".
  githubProfile: "https://github.com/reayf",

  /* ---------- KONTAK ---------- */
  email: "rafiesafar13@gmail.com",
  socials: [
    { label: "GitHub", handle: "@reayf", url: "https://github.com/reayf" },
    { label: "LinkedIn", handle: "Muhammad Rafie S. B.", url: "https://www.linkedin.com/in/muhammad-rafie-safaraz-barus-972338378/" },
    { label: "Instagram", handle: "@rafie.barus", url: "https://instagram.com/rafie.barus" },
    { label: "WhatsApp", handle: "+62 821-2922-0276", url: "https://wa.me/6282129220276" },
  ],

  /* ---------- PESAN AWAL DI BUKU TAMU ---------- */
  guestbookSeed: [
    { name: "Dimas", msg: "Websitenya gila sih, lanyardnya bisa ditarik-tarik", ts: Date.now() - 86400000 * 2 },
    { name: "Nayla", msg: "Baru pertama liat portfolio yang bisa diajak main. Keren!", ts: Date.now() - 86400000 },
  ],
};
