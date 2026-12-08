# Portfolio Overhaul Invariants (`rafie.dev`)

These project-level rules apply whenever modifying or designing files in this repository.

## 1. Visual-First "Homepage Preview Hub" Mandate ("Experience Mode")
- **Homepage = Curated Preview Hub:** Follow the preview-first hub architecture (inspired by `najibbahrudin.com` and high-craft dark-luxury portfolios): the homepage presents rich, dimensional visual previews of Featured Projects (with real device/UI mockups), Craft/WebGL Lab, About + Lanyard ID, and Contact/Guestbook — while full case studies and deeper pages live one click away (drawer/modal/sub-view).
- **Rich, dimensional UI — never bare/plain:** Avoid stark, empty monochrome minimalism. Use stepped chromatic dark surfaces (`--bg` → `--surface` → `--elevated`), 1px specular hairline borders (`inset 0 1px 0`), frosted glass pill navigation, refined editorial typography contrast, and subtle ambient lighting.
- **Quiet-luxury elegant color system:** Never use garish electric yellow/navy, pure harsh `#000`/`#fff`, or loud neon purple-pink AI slop. Follow the `90 / 8 / 2` restraint rule with tinted obsidian/slate/jade/espresso neutrals and low-chroma metallic/mineral accents verified to WCAG AA/AAA.
- **Visual-to-text ratio:** Keep landing-page copy compact (≤ 420 words total) so visual mockups, bento previews, and breathing room dominate every viewport.
- **Compact floating navbar:** Desktop floating glass pill MUST stay sleek (`42px–48px` tall max, `4–5` concise links, `12px–13px` typography, zero `01..06` numbers, zero oversized bright `SFX`/`>_` blocks, with smart auto-hide on scroll down).
- **Curiosity & emotional pacing:** Apply `curiosity-and-ux-psychology` — visceral luxury calm first, above-the-fold visual peek, outcome-driven curiosity hooks, pointer-reactive specular rims (`Anticipation → Tension → Release`), subtle tactile open loops, and a conversational Peak-End closing.
- **Zero ghost cards:** Never render placeholder slots ("Slot kosong", "Coming soon", dummy cards) on the primary showcase.

## 2. Authentic Personal Branding (Muhammad Rafie Safaraz Barus)
- **Positioning:** AI Engineering Student (Rekayasa Kecerdasan Artifisial — ITS Surabaya) × Creative Web Developer.
- **Personal identity, not event merch:** Do NOT use third-party campus/committee event textures (such as `BAKTI ELECTICS` BEM lanyard art) as the primary hero or site-wide background motif.
- **Confident voice:** Maintain crisp, natural Indonesian (or deliberate bilingual tech terms). Eliminate self-deprecating disclaimers (`"Lagi Belajar Bikin Web"`, `"masih tahap praktikum"`) and generic AI marketing buzzwords.
- **Honest stack claims:** Only list libraries/technologies actually used in real projects (e.g., use `WebGL / GLSL`, never `three.js` unless Three.js is genuinely used).

## 3. Technical & Craft Invariants
- **Stack:** Vanilla HTML5 + Modern CSS + Native ES Modules (`type="module"`) + raw WebGL/Canvas + Vercel Serverless Function (`api/guestbook.js`), unless the user explicitly approves a framework migration.
- **No LCP blocking:** Never hold hero text/media at `opacity: 0` waiting for heavy image/WebGL loads (LCP target `< 2.0s`).
- **60fps hygiene:** Pause off-screen or hidden-tab `requestAnimationFrame` loops (`IntersectionObserver` + `visibilitychange`), cap DPR at `Math.min(devicePixelRatio, 2)`, respect `prefers-reduced-motion`, and disable pointer/magnetic tricks on `(hover: none), (pointer: coarse)`.
- **Quality gate:** Before declaring UI work complete, run `.agent/skills/impeccable/scripts/impeccable.cmd detect` and verify zero anti-patterns (`low-contrast`, `broken-image`, `undersized-ui-text`, `side-tab`, `pulsing-dot`, `marquee`, `cramped-padding`).

## 4. Deployment Hygiene
- Keep `.agent/`, `.agents/`, `.backup/`, `.claude/`, and internal design briefs (`PRODUCT.md`, `DESIGN.md`) excluded via `.vercelignore`.
