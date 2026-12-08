# rafie.dev — Personal Branding Landing Page

Landing page personal branding: **HTML + CSS + JavaScript murni**, tanpa framework, tanpa build step.
Buka `index.html` → langsung jalan.

---

## 🚀 Cara Jalanin

**Cara 1 — paling cepat:** klik dua kali `index.html`.

**Cara 2 — pakai local server** (disarankan, biar font & iframe mulus):
```bash
npx serve .
# atau kalau ada Python:
python -m http.server 5500
```

---

## ✏️ Cara Ganti Isi Website

**Semua konten ada di satu file: `js/config.js`.** Gak perlu sentuh HTML sama sekali.

| Mau ganti apa | Edit bagian ini |
|---|---|
| Nama besar di hero | `name` (maks ~8 huruf biar bagus) |
| Nama panggilan & inisial | `fullName`, `initials` |
| Profesi yang diketik otomatis | `roles` |
| Deskripsi singkat | `tagline` |
| Paragraf "Tentang Gw" | `about` |
| Angka statistik | `stats` |
| Daftar skill + persentase | `skills` |
| Project / portofolio | `projects` |
| Email & sosial media | `email`, `socials` |

> ⚠️ **Yang wajib kamu ganti sekarang:** `socials` masih `@username` dan `projects` masih contoh. Ganti sama punyamu.

---

## 🎮 Fitur Interaktif

| Fitur | Cara pakai |
|---|---|
| **Nama 3D** | Nama di hero punya volume beneran — geser kursor buat muterin, dekatin buat ngeburin titiknya |
| **Latar pita berjalan** | Pita bertekstur lanyard jalan diagonal pelan, nyala kalau didekatin kursor |
| **Lanyard** | Section *Tentang* — tarik kartunya, lepas biar mantul, klik buat balik kartu |
| **4 tema warna** | Klik bulatan warna di navbar, atau tekan **`T`** |
| **Live Code Editor** | Section *Lab* — ngoding HTML/CSS beneran, preview real-time |
| **Style Mixer** | Tab kedua di *Lab* — nyalain toggle, CSS-nya ditulis otomatis |
| **Terminal** | Tekan **`` ` ``** (backtick) atau tombol `>_` di navbar |
| **Buku tamu** | Pengunjung nulis pesan, nempel jadi sticky note |
| **Drag karya** | Section *Karya* bisa di-drag / scroll horizontal |
| **Mode ringan** | Otomatis, tanpa tombol — nyala sendiri kalau FPS < 40 |
| **Party mode** | Ketik kode Konami: `↑ ↑ ↓ ↓ ← → ← → B A` |
| **Efek suara** | Klik ikon 🔇 di navbar |
| **Kursor custom** | Berubah bentuk + nempel magnet ke tombol (desktop) |

### Perintah terminal
`help` · `whoami` · `skills` · `projects` · `contact` · `social` · `theme electics|kertas|rimba|arang` · `goto works` · `sign [pesan]` · `lite on|off` · `matrix` · `date` · `clear` · `exit`

## 🎨 Palet Warna

Warnanya bukan dikarang — diambil dari artwork lanyard BAKTI ELECTICS di `assets/`
(dianalisa per piksel): navy `#181860` 24%, kuning `#f0f060` 15%, off-white, pink, hijau tua.

| Tema | Dasar | Aksen |
|---|---|---|
| **electics** (default) | navy `#0f1435` | kuning `#f2ef4e` |
| **kertas** | krem `#f3f0e4` | navy `#1c2a8c` |
| **rimba** | hijau tua `#06231c` | kuning `#f2ef4e` |
| **arang** | arang `#14100d` | oranye bata `#e2622b` |

Semua pasangan warna udah dicek rasio kontrasnya — lolos WCAG AA, mayoritas AAA.

Yang **sengaja dihindari** karena jadi ciri khas tampilan generate-an AI:
gradient blob blur di background, kombinasi neon hijau + ungu lavender,
glassmorphism di navbar, teks judul di-gradient, sudut rounded gede di semua elemen,
dan emoji di antarmuka.

---

## 🌐 Deploy

**Vercel** (paling gampang):
```bash
npm i -g vercel
vercel
```
Pilih semua default — ini situs statis, gak butuh konfigurasi apa-apa.

**GitHub Pages:** push ke repo → Settings → Pages → source `main` / root.

**Netlify:** drag-and-drop foldernya ke netlify.com/drop.

---

## 📁 Struktur

```
personal branding/
├── index.html        # struktur halaman
├── css/style.css     # semua styling + 4 tema
├── js/config.js      # ← DATA KAMU DI SINI
├── js/main.js        # semua interaksi
└── README.md
```

---

## 📸 Pasang Foto di Kartu Lanyard

1. Taruh foto kamu di folder `assets/` (misal `assets/foto.jpg`)
2. Buka `js/config.js`, isi barisnya:
   ```js
   photo: "assets/foto.jpg",
   ```
3. Refresh.

Ukuran ideal: **potrait, minimal 400×560px**, wajah di tengah (fotonya di-`object-fit: cover`).
Kalau `photo` dikosongin atau file-nya gak ketemu, otomatis balik ke inisial — gak akan gambar rusak.

### Cara kerja physics-nya

Bentuknya segitiga kayak lanyard beneran: dua tali turun dari kiri & kanan, ketemu di satu
titik (klip), kartunya nggantung dari situ. Kedua tali **berbagi objek titik yang sama**
di ujungnya, jadi sambungannya otomatis konsisten tanpa kode tambahan.

Talinya pakai **verlet integration**: 12 titik per sisi yang saling diiket jarak.
Tiap frame: inersia → gravitasi → koreksi jarak berkali-kali.

| Angka | Nilai | Kenapa segitu |
|---|---|---|
| Iterasi koreksi | **20** | Hasil sweep: 4 iterasi bikin tali melar 27%, 12 iterasi 16%, 20 iterasi cuma 2% |
| Arah koreksi | **bolak-balik** | Koreksi merambat dari dua ujung → konvergen cepat tanpa nambah iterasi |
| Batas regang | **1.12×** | Tipis = tali kaku kayak webbing, bukan karet |
| Damping | **0.93** | Ayunan berhenti ~2 detik, gak goyang kelamaan |

Detail lain:

- Tali cuma nahan pas **mulur**, gak pas kendor → bisa melengkung natural waktu didorong
- Kartunya = 2 titik yang diiket kaku, jadi dia bisa miring & muter waktu ditarik
- Verlet nyimpen posisi frame sebelumnya, jadi **momentum lempar** dapet gratis
- Loop-nya **tidur sendiri** kalau kartunya udah anteng 40 frame → gak makan CPU pas nganggur

### Hero 3D — WebGL (three.js)

Halaman depan pakai **three.js r185** (`vendor/three.module.min.js`, 357 KB mentah /
~86 KB setelah gzip). Disimpan lokal, bukan dari CDN — biar situsnya gak gantung ke
server orang dan tetap jalan offline.

**Kenapa pita lanyard, bukan bola/blob/knot bawaan?** Karena motifnya artwork BAKTI
ELECTICS punya Rafie sendiri. Bola berputar bisa dibikin siapa aja dalam 10 menit;
ini gak bisa ditiru tanpa punya lanyard-nya.

Pitanya dibangun manual dari kurva 3D: tiap titik sepanjang `CatmullRomCurve3` dikasih
dua vertex ke kiri & kanan sepanjang **binormal** (Frenet frame), jadi pita pipih yang
memuntir ngikutin lekukan kurvanya. Bukan `TubeGeometry` — itu bikin selang bulat,
bukan pita.

- `repeat.x` teksturnya dihitung dari **panjang kurva : lebar pita**, jadi cetakannya
  gak ketarik gepeng. Nilainya di bawah 1 → gak ada sambungan berulang yang kelihatan
- Lampu belakang ikut warna aksen tema, jadi 3D-nya nyatu waktu tema diganti
- Berhenti total kalau tab gak aktif atau hero keluar layar
- Kalau WebGL gak didukung, modulnya nyerah diam-diam — hero tetap tampil, cuma tanpa 3D

**Namanya sekarang teks HTML beneran**, bukan titik-titik canvas. Font-nya terbaca
sempurna, bisa diseleksi, dan kebaca mesin pencari. Canvas WebGL ada di `z-index: 1`,
teksnya di `z-index: 3` — pitanya mengalir di belakang huruf.

> Catatan jujur: statistik di halaman "Tentang" ikut diubah waktu three.js masuk.
> Dulu tertulis "0 framework / 100% dari nol"; sekarang "1 library (three.js) /
> 0 template". Angka di situs itu harus tetap benar.

### Latar belakang

Bukan blob gradient, bukan partikel, bukan starfield — tiga-tiganya udah jadi wallpaper
default tiap situs. Latarnya di sini **pita bertekstur lanyard BAKTI ELECTICS** yang jalan
diagonal pelan, arahnya selang-seling. Karena motifnya artwork organisasi Rafie sendiri,
latarnya mustahil ketuker sama situs lain.

Cara kerjanya:

- Teksturnya diubah jadi **abu-abu** dulu (`ctx.filter`) — warna aslinya kelewat ramai buat latar
- Ditumpuk pakai blend mode yang nyesuaikan tema: `lighter` di tema gelap, `multiply` di tema
  terang, jadi pitanya nyatu sama latar, bukan nempel kayak stiker
- Tiap frame **cuma bagian tekstur yang kelihatan** yang digambar (`drawImage` pakai
  source-rect), bukan gulungan 4354px penuh. Kalau kepotong di ujung, sisanya disambung dari awal
- Canvas-nya dirender di bawah 1× DPR — latar gak butuh setajam layar retina, dan ini
  penghematan fill-rate paling besar
- Sorotan yang ngikutin kursor pakai **sprite yang dibikin sekali**, bukan bikin gradient tiap frame
- Berhenti total kalau tab-nya gak aktif; jadi diam kalau `prefers-reduced-motion` nyala

Atur lewat `background` di `js/config.js` — `opacity: 0` buat matiin total.

### Strap-nya

Tekstur strap dibikin dari `assets/LANYARD FULL.pdf` (artwork asli, 120×2,6 cm) jadi
`assets/lanyard-strap.jpg`. Tiap ruas tali digambar di `<canvas>` sebagai potongan tekstur
yang **diputar ngikutin arah ruasnya** — jadi cetakannya beneran ikut melengkung.
Panjang tekstur yang dipakai dihitung dari rasio panjang:lebar strap di layar, biar
gambarnya gak ketarik gepeng. Atur bagian mana yang kelihatan lewat `strapOffset` di config.

## ⚡ Catatan Performa

Efek visual di web itu gak semuanya sama harganya. Yang mahal:

| Pola | Kenapa mahal | Solusi di sini |
|---|---|---|
| `mix-blend-mode` full-screen | Seluruh halaman dikomposit ulang tiap frame | Dihapus, ganti gradient biasa |
| `filter: blur()` + `scale()` bareng | Blur dihitung ulang tiap frame | Keyframes cuma `translate` → tekstur di-cache GPU |
| `getBoundingClientRect()` di `pointermove` | Mouse 1000Hz = 1000× layout recalc/detik | Rect di-cache, update di dalam rAF |
| Baca `scrollHeight` di handler `scroll` | Forced reflow tiap frame scroll | Diukur sekali + `ResizeObserver` |
| Partikel canvas tanpa batas | Layar lebar = 8000+ partikel | Dibatasi 5000 (3000 kalau CPU ≤ 4 core) |

Ada **penjaga FPS**: kalau 2 detik berturut-turut di bawah 40fps, mode ringan nyala otomatis
dan diam-diam — tanpa notifikasi, tanpa tombol di navbar. Pengunjung gak perlu diajak mikirin
setelan performa, dan situs yang ngasih tau "ini lagi lemot" bukan kesan yang bagus.

Buat ngetes manual, lewat terminal: `lite on` / `lite off`. Pilihannya kesimpan di browser.

> Kalau masih berat: cek `chrome://gpu` — pastikan hardware acceleration nyala. Laptop dual-GPU (Intel + NVIDIA) sering ngasih browser ke GPU internal.

## 📝 Catatan Teknis

- **Buku tamu** disimpan di `localStorage` browser masing-masing pengunjung — jadi tiap orang cuma lihat pesannya sendiri. Kalau mau pesan tersimpan global (semua orang lihat pesan yang sama), butuh database. Paling gampang: deploy ke Vercel + Vercel Postgres/Upstash Redis lewat Marketplace, terus ganti fungsi `load`/`save` di `main.js` jadi `fetch` ke API route.
- **Live editor** pakai `<iframe sandbox="allow-scripts">`, jadi kode pengunjung terisolasi dan gak bisa nyentuh halaman utama.
- **Aksesibilitas**: hormat ke `prefers-reduced-motion` (animasi partikel jadi statis), semua tombol punya `aria-label`, navigasi keyboard jalan.
- **Font**: Space Grotesk + JetBrains Mono dari Google Fonts. Kalau offline, otomatis fallback ke font sistem.
