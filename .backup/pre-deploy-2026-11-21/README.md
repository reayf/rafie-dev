# rafie.dev

Portfolio pribadi. HTML + CSS + JavaScript biasa — tanpa framework, tanpa library, tanpa build step.

## Jalanin

```bash
npx serve .
# atau
python -m http.server 5500
```

## Ganti isi

Semua konten ada di `js/config.js`.

| Mau ganti | Bagian |
|---|---|
| Kalimat besar di halaman depan | `statement` |
| Status & kampus | `status`, `major`, `campus`, `location` |
| Teks di tali kuning | `marquee` |
| Paragraf Tentang | `about` |
| Skill | `skills`, `skillGroups` |
| Karya | `projects` |
| Kontak | `email`, `socials`, `githubProfile`, `resume` |

## Isi situs

| Bagian | Cara kerja |
|---|---|
| Tirai lanyard (hero) | `js/curtain.js` — WebGL mentah. Tiap tali rantai verlet, digambar sebagai pita bertekstur artwork lanyard dengan puntiran + cahaya. Kursor nyibak, scroll ngegulung tirai ke balik navbar. |
| Tali silang | Dua pita miring: teks jalan + tekstur lanyard, geser ikut scroll |
| Kartu lanyard | Fisika verlet 2D, tarik/lempar, klik buat balik |
| 4 tema | Bulatan warna di navbar atau tombol `T`. Pindahnya lingkaran yang membesar dari titik klik (View Transitions API) |
| Live Lab | Editor HTML/CSS (iframe sandbox) + Style Mixer |
| Buku tamu | `/api/guestbook` (Upstash Redis). Kalau env-nya belum di-set, pesan disimpan di browser pengunjung |
| Terminal | Tombol `>_` atau tombol `` ` `` |
| Kursor | Satu bulatan `mix-blend-mode: difference`, melar ngikut kecepatan, label cuma buat aksi tersembunyi (tarik, geser, salin) |

## Animasi

| Efek | Teknik | Browser tanpa dukungan |
|---|---|---|
| Judul per kata, elemen muncul berurutan | IntersectionObserver + CSS | — |
| Tali silang, kartu karya, blok Kontak mengembang, kartu lanyard melayang | CSS `animation-timeline: view()` | Tampil statis (Firefox) |
| Ganti tema | `document.startViewTransition` | Ganti instan |
| Kedalaman | Bayangan berlapis, warnanya ngikut hue tema | — |

- `prefers-reduced-motion`: tirai dimatiin, sisanya cuma fade.
- Mode ringan nyala sendiri kalau FPS < 40 dua detik berturut-turut (`lite on` / `lite off` di terminal).

## Deploy

```bash
vercel deploy --prod
```

## Struktur

```
index.html
css/style.css
js/config.js     ← isi website
js/main.js       ← interaksi
js/curtain.js    ← tirai hero (WebGL)
api/guestbook.js ← buku tamu (Vercel Function)
assets/
```
