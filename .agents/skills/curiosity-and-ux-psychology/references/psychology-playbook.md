# UX Psychology & Emotional Choreography Playbook (`rafie.dev`)

Concrete implementation patterns for generating genuine curiosity (*penasaran*) while staying 100% quiet-luxury and high-taste.

## 1. Pointer-Reactive Specular Rim ("Anticipation" Signal)
Give Preview Hub cards a subtle living light edge that tracks cursor coordinates via CSS custom properties (`--mx`, `--my`) updated only while hovering that card (zero idle rAF):
```css
.preview-card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
}
.preview-card::before {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  padding: 1px;
  background: radial-gradient(280px circle at var(--mx, 50%) var(--my, 0%), var(--border-specular), transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 280ms ease;
  pointer-events: none;
}
.preview-card:hover::before { opacity: 1; }
```

## 2. Compact Floating Glass Navbar Spec
- **Outer position:** `position: fixed; top: 20px; left: 50%; transform: translateX(-50%);`
- **Height:** `44px` desktop (`padding: 4px 6px`), `48px` mobile touch ergonomics.
- **Links:** `Home` | `Work` | `Lab` | `About` | `More ▾` (`13px`, `font-weight: 500`, muted `--text-2`, active pill highlight `rgba(..., 0.10)` + crisp `--text`).
- **Utility micro-buttons (subtle, low-contrast icons only):** 1 compact theme toggle icon (`☾/☀`) + optional subtle `⌘K` pill. Never loud colored pill blocks (`SFX`, `>_`).
- **Smart Auto-Hide:** Track scroll delta (`> 12px` down past `120px` scrollY → `translate(-50%, -140%)`; scroll up → `translate(-50%, 0)`).

## 3. Curiosity Gap Hook Formulas (Indonesian / Bilingual)
| Flat / Predictable (Avoid) | Curiosity-Gap Hook (Use) | Why It Pulls Attention |
|---|---|---|
| *"ExpenseTracker — Aplikasi pencatat pemasukan & pengeluaran."* | *"ExpenseTracker — Lihat ke mana uang kuliah lari dalam 3 detik, tanpa install."* | Concrete timeframe + relatable friction removed |
| *"WebGL Lanyard Curtain — Efek tirai menggunakan WebGL."* | *"Verlet Physics Engine — 60fps simulasi kain raw GLSL tanpa library 3D."* | Technical contrast ("raw GLSL, zero library") sparks engineer curiosity |
| *"Tentang Saya — Halo nama saya Rafie..."* | *"Di balik layar — Kartu akses, stack harian, & hal yang lagi gw bangun."* | Framing as "behind the scenes" invites exploration |

## 4. Peak-End Rule Closing (Conversational Micro-Intent)
Instead of a cold static email button alone, pair direct 1-click email copy with 3 quick-intent chips:
- `Magang / Internship`
- `Proyek Web / UI`
- `Eksperimen AI`
Clicking a chip dynamically updates the greeting & subject line on the `Kirim Email` / `Chat WhatsApp` CTA (Zeigarnik micro-commitment → dramatically higher reply intent, zero bloated form!).

## 5. Strict Psychological Boundaries (What NOT to Do)
- **NO fake urgency or dark patterns** (no countdowns, fake visitor counters, or pop-up modals on entry).
- **NO scroll-jacking traps** that lock visitors from scrolling freely.
- **NO cryptic mystery that hides identity** — visitors must immediately know *who* Rafie is (`AI Engineering · ITS`) while feeling intrigued about *how* he built his work.
