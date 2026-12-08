/* =========================================================
   CONFIG — Sumber data utama rafie.dev
   ========================================================= */

window.SITE = {
  /* ---------- Identitas ---------- */
  fullName: "Rafie",
  legalName: "Muhammad Rafie Safaraz Barus",
  initials: "R",
  pageTitle: "Muhammad Rafie — AI Engineering & Software Developer (ITS)",

  headline: {
    lead: "Intelligent systems &",
    accent: "tactile web.",
  },

  subline:
    "Mahasiswa Rekayasa Kecerdasan Artifisial ITS — membangun sistem AI, computer vision, aplikasi mobile, dan antarmuka web.",

  photo: "assets/foto.jpg",
  resume: "",
  lanyardStrap: "procedural",

  cardOrg: "AI ENG · ITS SURABAYA",
  major: "Rekayasa Kecerdasan Artifisial",
  campus: "Institut Teknologi Sepuluh Nopember (ITS)",
  location: "Surabaya, Indonesia",
  status: "Available for AI & Software Internship",

  /* ---------- Kategori Proyek (2 Proyek Seimbang per Filter) ---------- */
  projectCategories: [
    { id: "all", label: "All Works (6)" },
    { id: "cv", label: "Computer Vision" },
    { id: "ai", label: "AI & ML" },
    { id: "apps", label: "Mobile & Web" },
  ],

  /* ---------- 6 Pinned Repositories (@reayf) — Urutan Curated Home ---------- */
  projects: [
    {
      id: "ketik-kertas",
      title: "KetikKertas",
      subtitle: "Paper Keyboard via ArUco Homography, MediaPipe & Acoustic Tap ML",
      category: "cv",
      type: "Computer Vision · Audio ML",
      year: "2026",
      featured: true,
      hook: "Keyboard kertas A4 berbasis ArUco, MediaPipe & ML.",
      visualMode: "ketik",
      logo: "assets/projects/ketik-logo.svg",
      images: {
        sheet: "assets/projects/ketik-qwerty.png",
      },
      metrics: [
        { value: "4-Stage", label: "ArUco + MediaPipe + Audio Fusion" },
        { value: "mm Space", label: "Homografi Tahan Sudut Kamera" },
        { value: "LOPO CV", label: "Evaluasi Lintas-Pengguna Ketukan" },
      ],
      tags: ["Python", "MediaPipe", "ArUco CV"],
      link: "https://github.com/reayf/ketik-kertas",
      linkLabel: "GitHub Repo",
      repo: "https://github.com/reayf/ketik-kertas",
      problem:
        "Keyboard virtual berbasis kamera saja sulit membedakan jari melayang vs benar-benar menyentuh permukaan kertas, sedangkan metode akustik saja butuh kalibrasi multi-mikrofon.",
      built:
        "Menggabungkan 4 marker ArUco (homografi piksel-ke-mm), pelacakan 21 titik tangan MediaPipe, deteksi lonjakan energi audio ketukan meja, dan model ML klasik untuk memprediksi jari pengetuk serta tombol.",
      decision:
        "Memakai lonjakan audio sebagai pemicu momen sentuh lalu mengkalibrasi offset latensi kamera-mikrofon secara otomatis agar koordinat jari selalu terbaca pada milidetik ketukan.",
      outcome:
        "Teruji pada skenario replay rekaman nyata maupun evaluasi lintas-orang (leave-one-person-out) lengkap dengan generator lembar cetak QWERTY/numpad PDF.",
    },
    {
      id: "scrollguard",
      title: "ScrollGuard",
      subtitle: "Anti-Doomscrolling Android App with Floating Scroll Odometer",
      category: "apps",
      type: "Android Native · Kotlin",
      year: "2026",
      featured: true,
      hook: "Android anti-doomscrolling dengan odometer floating.",
      visualMode: "scrollguard",
      logo: "assets/projects/scrollguard-logo.svg",
      metrics: [
        { value: "Kotlin", label: "Jetpack Compose & Material 3" },
        { value: "Live Pill", label: "AccessibilityService Scroll Odometer" },
        { value: "Room DB", label: "Analitik Lokal & Strict Lock" },
      ],
      tags: ["Kotlin", "Jetpack Compose", "Android"],
      link: "https://github.com/reayf/scrollguard",
      linkLabel: "GitHub Repo",
      repo: "https://github.com/reayf/scrollguard",
      problem:
        "Kebiasaan scrolling video pendek sulit disadari tanpa umpan balik jarak dan durasi langsung saat pengguna berada di dalam feed aplikasi sosial.",
      built:
        "Membangun aplikasi Android MVVM dengan AccessibilityService untuk menghitung jarak scroll khusus konteks feed video pendek, floating pill overlay adaptif, maskot interaktif, Strict Lock, dan analitik Room DB.",
      decision:
        "Memisahkan inspeksi konteks layar (FeedContextClassifier + ScrollDebounceTracker) agar overlay intervensi hanya aktif pada feed doomscrolling tanpa mengganggu layar chat/DM.",
      outcome:
        "Tervalidasi lewat unit test (JUnit4 + Robolectric) dengan penyimpanan penuh secara lokal untuk menjaga privasi pengguna.",
    },
    {
      id: "spatiotemporal",
      title: "Spatiotemporal Crowd Analytics",
      subtitle: "Multi-Object Tracking & Point-Process Hotspot Forecasting",
      category: "cv",
      type: "CV & Microservices",
      year: "2026",
      featured: false,
      hook: "Analitik kerumunan Go Gin, YOLOv8 & DeepSTPP.",
      visualMode: "spatiotemporal",
      logo: "assets/projects/spatiotemporal-logo.svg",
      metrics: [
        { value: "3 Services", label: "Go Gateway + CV + Mining Engine" },
        { value: "YOLOv8", label: "ByteTrack Trajectory Extraction" },
        { value: "DeepSTPP", label: "Point-Process Hotspot Forecast" },
      ],
      tags: ["Go (Gin)", "YOLOv8", "PyTorch"],
      link: "https://github.com/reayf/spatiotemporal-crowd-analytics",
      linkLabel: "GitHub Repo",
      repo: "https://github.com/reayf/spatiotemporal-crowd-analytics",
      problem:
        "Sistem pemantauan CCTV konvensional hanya merekam video pasif tanpa memetakan pola trajektori spasial-temporal maupun memprediksi titik kepadatan.",
      built:
        "Merancang arsitektur 3-microservice Docker: API Gateway asinkron (Go Gin worker pool), CV Engine (YOLOv8 + ByteTrack), dan Mining Engine (PyTorch DeepSTPP + K-Means hotspot).",
      decision:
        "Memisahkan ingestion REST cepat (202 Accepted) dari komputasi berat CV/ML lewat atomic file-buffer message queue dan pola Strategy pada tracker & miner.",
      outcome:
        "Teruji pada klip pejalan kaki nyata (596 frame) lengkap dengan automated smoke test (e2e_smoke.py) dan output analitik REST otomatis.",
    },
    {
      id: "hyposense",
      title: "HypoSense",
      subtitle: "Non-Invasive Hypoglycemia Early-Detection Wearable & Mobile System",
      category: "ai",
      type: "Biomedical AI · IoT",
      year: "2026",
      featured: false,
      hook: "Wearable deteksi hipoglikemia PPG, VOC & TinyML.",
      visualMode: "hyposense",
      logo: "assets/hyposense-logo.png",
      images: {
        arch: "assets/hyposense-arch.png",
      },
      metrics: [
        { value: "309k+ Rows", label: "Multi-Source CGM & PPG Pipeline" },
        { value: "2.9M IBI", label: "PRV Signal Extraction Validation" },
        { value: "BLE + App", label: "ESP32-C3 · Flutter · Supabase" },
      ],
      tags: ["Python", "TinyML", "Flutter"],
      link: "https://github.com/reayf/hyposense",
      linkLabel: "GitHub Repo",
      repo: "https://github.com/reayf/hyposense",
      problem:
        "Pemeriksaan gula darah tusuk jari bersifat invasif sementara pasien diabetes rentan mengalami penurunan glukosa mendadak saat beristirahat.",
      built:
        "Mengembangkan ekosistem wearable ESP32-C3 (sensor optik PPG + VOC napas), pipeline pemrosesan sinyal Pulse Rate Variability (PRV) 4-tahap, serta aplikasi pendamping uji klinik Flutter + Supabase.",
      decision:
        "Menerapkan arsitektur pemantauan bertingkat hemat daya dan penyimpanan interval detak mentah ke Supabase agar ekstraksi fitur sinyal dapat direproduksi secara luring.",
      outcome:
        "Pipeline pemrosesan dataset klinis dan aplikasi mobile Mode Uji Klinik siap digunakan untuk perekaman pasien serta ekspor CSV terstruktur.",
    },
    {
      id: "fashion-mnist",
      title: "Fashion-MNIST Classifier",
      subtitle: "TensorFlow CNN (BatchNorm + Dropout) Served via Gradio on Modal",
      category: "ai",
      type: "Deep Learning · Web App",
      year: "2026",
      featured: false,
      hook: "Klasifikasi 10 busana CNN Keras via Gradio cloud.",
      visualMode: "fashion",
      logo: "assets/projects/fashion-logo.svg",
      images: {
        samples: [
          "assets/projects/fashion-0.png",
          "assets/projects/fashion-7.png",
          "assets/projects/fashion-8.png",
        ],
      },
      metrics: [
        { value: "10 Classes", label: "T-shirt hingga Ankle Boot (28×28)" },
        { value: "225k Params", label: "CNN + BatchNorm + Dropout" },
        { value: "Modal ASGI", label: "Serverless Gradio Web Inference" },
      ],
      tags: ["TensorFlow", "Gradio", "Modal"],
      link: "https://barusgamer01--fashion-classifier-web.us-east.modal.run/",
      linkLabel: "Live Demo",
      repo: "https://github.com/reayf/fashion-mnist-classifier",
      problem:
        "Model klasifikasi gambar sering berhenti di notebook eksperimen tanpa antarmuka pra-pemrosesan gambar dunia nyata yang siap diuji publik.",
      built:
        "Melatih arsitektur CNN Keras dengan Batch Normalization dan Dropout pada dataset Fashion-MNIST, membangun pipeline auto-invert + crop 28×28 grayscale (`preprocess.py`), dan men-deploy Gradio UI ke Modal.",
      decision:
        "Menambahkan normalisasi kontras serta inversi background otomatis saat gambar pengguna masuk sehingga foto berlatar terang tetap kompatibel dengan format dataset.",
      outcome:
        "Berjalan publik sebagai web inference serverless di Modal lengkap dengan 10 sampel uji instan per kelas busana.",
    },
    {
      id: "expense-tracker",
      title: "ExpenseTracker",
      subtitle: "Real-Time Cashflow Tracker with Gemini Vision Receipt OCR",
      category: "apps",
      type: "Full-Stack Web · AI OCR",
      year: "2026",
      featured: false,
      hook: "Pencatat kas React, Firebase & Gemini Receipt OCR.",
      visualMode: "expense",
      logo: "assets/projects/expense-logo.svg",
      metrics: [
        { value: "Gemini OCR", label: "Ekstrak Merchant & Nominal Struk" },
        { value: "Real-Time", label: "Firebase Auth & Cloud Firestore" },
        { value: "Recharts", label: "Grafik Arus Kas & Budget Bulanan" },
      ],
      tags: ["React", "Firebase", "Gemini OCR"],
      link: "https://traker-pengeluaran.web.app/",
      linkLabel: "Open Live App",
      repo: "https://github.com/reayf/expense-tracker",
      problem:
        "Aplikasi pencatat keuangan konvensional menuntut input manual berulang yang membuat pengguna enggan mencatat transaksi harian kecil.",
      built:
        "Membangun web app React 19 + Vite terhubung Cloud Firestore & Google Sign-In dengan grafik Recharts, manajemen anggaran kategori, serta pemindai struk otomatis menggunakan Gemini Vision API.",
      decision:
        "Menggabungkan input cepat satu layar dengan parser struk multimodal agar item, kategori, dan nominal IDR terisi otomatis dalam sekali unggah foto.",
      outcome:
        "Ter-deploy aktif di traker-pengeluaran.web.app dan dipakai memantau arus kas serta anggaran bulanan secara real-time.",
    },
  ],

  /* ---------- Engineering Experience Timeline (Alternating Left / Right) ---------- */
  experiences: [
    {
      role: "Software & Machine Learning Developer",
      company: "HypoSense — PKM-KC ITS",
      period: "May 2026 - Present",
      logo: "assets/hyposense-logo.png",
      logoAlt: "Logo HypoSense",
      summary:
        "Building a non-invasive hypoglycemia early-detection wearable and mobile innovation combining PPG pulse-rate variability (PRV) and breath VOC acetone sensors. Focused on processing clinical experiment datasets, preparing causal CSV feature pipelines, and developing the Flutter + Supabase workflow.",
      skills: [
        "Python",
        "Machine Learning",
        "Signal Processing",
        "Pandas",
        "NumPy",
        "Flutter",
        "Supabase",
      ],
    },
    {
      role: "AI Systems & Computer Vision Builder",
      company: "Spatiotemporal Tracking & Applied ML Lab",
      period: "Jan 2026 - Apr 2026",
      logo: "assets/projects/spatiotemporal-logo.svg",
      logoAlt: "Spatiotemporal Crowd Analytics",
      summary:
        "Architected a 3-service predictive crowd analytics platform pairing a Go Gin async gateway, YOLOv8 + ByteTrack multi-object tracking engine, and PyTorch DeepSTPP point-process forecasting pipeline in Docker.",
      skills: [
        "Go (Gin)",
        "Python",
        "YOLOv8",
        "ByteTrack",
        "PyTorch",
        "Clean Architecture",
        "Docker",
      ],
    },
    {
      role: "AI Engineering Student & Software Developer",
      company: "Institut Teknologi Sepuluh Nopember (ITS) · BEM FTEIC",
      period: "2025 - Present",
      logo: "",
      logoInitials: "ITS",
      logoAlt: "ITS Surabaya",
      summary:
        "Pursuing Rekayasa Kecerdasan Artifisial (AI Engineering) at ITS Surabaya while shipping computer vision prototypes, native Android utilities, deep learning web demos, and zero-framework interactive web interfaces.",
      skills: [
        "Python",
        "Computer Vision",
        "Kotlin / Compose",
        "JavaScript / React",
        "Firebase",
        "Git & GitHub",
      ],
    },
  ],

  /* ---------- Tentang & Development Arsenal ---------- */
  about: [
    "Gw Rafie, mahasiswa Rekayasa Kecerdasan Artifisial di ITS Surabaya yang fokus mempertemukan riset Machine Learning dan Computer Vision dengan produk software yang cepat dipakai.",
    "Dari pengolahan sinyal fisiologis, keyboard berbasis ArUco, hingga aplikasi mobile & web real-time — gw membangun sistem yang terukur di belakang layar dan bersih di antarmuka.",
  ],

  arsenalGroups: [
    {
      id: "ai",
      title: "AI, Computer Vision & Signal Engineering",
      items: [
        { name: "Python & PyTorch", detail: "DeepSTPP, TinyML pipelines & signal processing" },
        { name: "TensorFlow / Keras & Scikit-Learn", detail: "CNN classification, classical ML & validation" },
        { name: "OpenCV, MediaPipe & YOLOv8", detail: "ArUco homography, hand tracking & ByteTrack MOT" },
        { name: "Pandas, NumPy & SQL", detail: "Time-series EDA, CSV datasets & Supabase queries" },
      ],
    },
    {
      id: "web",
      title: "Mobile, Backend & Interactive Web",
      items: [
        { name: "Kotlin & Jetpack Compose", detail: "Native Android, AccessibilityService & Room DB" },
        { name: "React, Vite & Vanilla JS", detail: "Real-time web apps, Gemini OCR & modern CSS" },
        { name: "Flutter & ESP32-C3 BLE", detail: "Wearable companion app & real-time telemetry" },
        { name: "Go (Gin), Docker & Cloud", detail: "Async API gateway, Modal ASGI, Firebase & Vercel" },
      ],
    },
  ],

  /* ---------- Conversational Contact Intents (Peak-End Rule) ---------- */
  contactIntents: [
    {
      id: "internship",
      label: "Magang / Internship",
      subject: "Internship Opportunity — AI / Software Engineering (Rafie)",
      preview:
        "Halo Rafie, kami melihat portofolio proyek AI, Computer Vision, dan aplikasi di rafie.dev dan ingin berdiskusi terkait peluang magang.",
    },
    {
      id: "project",
      label: "Proyek Web & Aplikasi",
      subject: "Kolaborasi Proyek Web / Mobile — rafie.dev",
      preview:
        "Halo Rafie, kami tertarik berdiskusi soal pengembangan aplikasi web atau mobile setelah melihat karya kamu di rafie.dev.",
    },
    {
      id: "research",
      label: "Riset AI & Kolaborasi",
      subject: "Diskusi Riset AI / Machine Learning — rafie.dev",
      preview:
        "Halo Rafie, tertarik diskusi lebih lanjut soal pipeline Machine Learning / Computer Vision yang kamu bangun di ITS.",
    },
  ],

  githubProfile: "https://github.com/reayf",
  email: "rafiesafar13@gmail.com",
  whatsappNumber: "6282129220276",

  socials: [
    { label: "GitHub", handle: "@reayf", url: "https://github.com/reayf" },
    {
      label: "LinkedIn",
      handle: "Muhammad Rafie S. B.",
      url: "https://www.linkedin.com/in/muhammad-rafie-safaraz-barus-972338378/",
    },
    { label: "Instagram", handle: "@rafie.barus", url: "https://instagram.com/rafie.barus" },
    { label: "WhatsApp", handle: "+62 821-2922-0276", url: "https://wa.me/6282129220276" },
  ],
};
