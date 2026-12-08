# DESIGN.md — rafie.dev Visual System

## Surface Mode & Aesthetic Thesis
- **Mode:** `Experience` (Multi-Page Calm Preview Hub — `index.html` leads with a calm Forest Mist Hero, top 2 curated works, alternating scroll-linked timeline, 3-card Explore teaser bento, and conversational contact; deep bios, full 4-project catalog, setup arsenal, and guestbook live on dedicated pages).
- **Aesthetic Direction:** **Calm Forest Mist & Quiet-Luxury Editorial** (`Forest Mist` `#1a3c2f` → `#E8DCC4` default, switchable via a **3-Theme DOT MATRIX Toggle** using circular View Transitions to `Obsidian & Champagne` Dark mode and `Playful Neobrutalism` mode).
- **Hero Visual Effects (behind content, `pointer-events: none`):**
  1. Subtle SVG `fractalNoise` film grain / noise texture overlay across the dark green area (`z-index: 1`).
  2. Layered blurred radial-gradient cloudy fog / mist fade rising softly from the `#E8DCC4` warm sand beige bottom edge (`z-index: 2`), paired with a subtle Electric Purple (`#8B5CF6`) ambient glow behind the CTA buttons and mist crest.
- **Hero Focal Upgrade (Electric Purple `#8B5CF6` Accent & Flanking Widgets):**
  1. Solid Electric Purple (`#8B5CF6`) primary CTA button with soft purple ambient glow.
  2. Two asymmetric floating circular Electric Purple icon badges beside the centered main headline.
  3. Two elevated flanking light-glassmorphism mini dashboard widget cards on the far left & right overlapping the bottom mist (open misty center): Left tilted card (`Top Skills` horizontal purple progress bars) and Right tilted card (`Build Velocity` Electric Purple line chart).
- **Interactive Motion:**
  1. **Decrypted / Text Scramble Headings (`[data-decrypt]`):** Left-to-right ~800ms scramble decode (`01@#$%&/X`) triggered on viewport entry via `IntersectionObserver` (disabled automatically under `prefers-reduced-motion: reduce`).
  2. **Scroll-Linked Alternating Vertical Experience Timeline:** Alternating left/right cards around a centered spine with a scroll-linked progress fill (`--tl-progress`), glowing circular center nodes (`.is-reached`), and scroll-triggered fade-in + slide-up card reveal (`.is-visible`).

## Typography
- **Display Headings:** `'Bricolage Grotesque'` (`text-wrap: balance`, roman emphasis in `var(--accent)`).
- **Editorial Serif Accents:** `'Cormorant Garamond'` (timeline role titles & conversational preview quotes).
- **UI & Body Sans:** `'Archivo'` (`16px` body floor, `max-width: 52ch–60ch`, `text-wrap: pretty`).
- **Code, Metadata & Timestamps:** `'JetBrains Mono'` (`tabular-nums`, strictly ≥ `12px`).

## 3-Theme Color System (Dot-Matrix Toggle — `localStorage` key `theme_v3`)
- **1. `forest` (Default — Forest Mist):**
  - Hero: `#1a3c2f` deep forest green → `#E8DCC4` warm sand beige mist (`#F5EFE4` headline, `#D6CCB8` subtext).
  - Body Canvas: `--bg: #E8DCC4`, `--surface: #F2E8D5`, `--elevated: #FAF3E6`.
  - Ink & Accent: `--text: #162E24`, `--text-2: #314D41`, `--accent: #1A3C2F`, `--accent-ink: #F5EFE4`.
- **2. `obsidian` (Obsidian & Champagne):**
  - Canvas: `--bg: #0B0A09`, `--surface: #141210`, `--elevated: #1D1A17`.
  - Ink & Accent: `--text: #F4EFE6`, `--text-2: #BEB6A8`, `--accent: #D4B483`, `--accent-ink: #0B0A09`.
- **3. `playful` (Playful Neobrutalism — Scoped Personality Mode):**
  - Canvas: `--bg: #FFFDF5` / `#FEF9C3` warm pastel yellow + `22px` subtle dot-grid, `--surface: #FFFFFF`, pop accents (`#FF4D8D` Hot Pink, `#FACC15` Electric Yellow, `#38BDF8` Cyan, `#A3E635` Acid Lime).
  - Border, Shadow & Ink: `3px solid #111111` borders, `12px` radius, `6px 6px 0px #111111` hard-offset shadows (`9px 9px 0px` on card hover tilt, `0px` press-in on `:active`), `--text: #111111`, `--text-2: #3F3F46`.
  - Scoped Personality: Reversible dynamic witty copy, clickable stickers with WAAPI confetti burst, and WCAG 1.4.13 honest tooltips (100% hidden in `forest` & `obsidian`).

## Spatial & Component Rules
- **Container & Breathing Room:** `width: min(1000px, calc(100% - 3rem))`, section vertical rhythm `clamp(6rem, 12vh, 9.5rem)`, generous unboxed 2-column Curated Work splits (`gap: clamp(5rem, 11vh, 8rem)`).
- **Navbar:** Minimalist transparent pill (`min-height: 44px`) over the hero, transitioning to frosted glass `.is-scrolled` over `#E8DCC4`, with CSS scroll-state auto-hide on downward scroll and `:focus-within` safeguard.
- **3-Theme Dot-Matrix Toggle:** 3 buttons (`3×3` pixel LED dot-matrix patterns: diamond for Light/Forest, frame for Dark/Obsidian, smiley for Playful Neobrutalism).
- **Strict Bans:** Zero `01..06` numbered section scaffolding, zero `< 12px` functional text, zero nested cards inside cards, zero infinite decorative pulsing dots or auto-scrolling marquees, zero HypoSense raw ML accuracy/confusion-matrix metrics, and zero BEM event lanyard textures on primary hero surfaces.
