---
name: portfolio-visual-direction
description: >-
  Use when planning, restructuring, or designing the information architecture,
  hero composition, project showcase layout, or case-study framing of a
  visual-first, minimal-text developer/AI portfolio. Activates when deciding
  which sections to cut or elevate, framing 1-4 projects into a high-craft
  editorial showcase, or replacing text-heavy sections with visual proof.
---

# Portfolio Visual Direction ("Rich-UI Homepage Preview Hub")

Design and structure `rafie.dev` as an **Experience-mode portfolio** built around a **Homepage Preview Hub** with rich, dimensional, quiet-luxury UI craft (glass pill navigation, stepped obsidian/slate surfaces, 1px specular rim borders, hardware/UI mockups, editorial serif + sans contrast) — NOT bare or sterile minimalism.

Read [patterns-and-benchmarks.md](./references/patterns-and-benchmarks.md) when choosing layout archetypes or reviewing curated high-UI-craft benchmarks.

## Workflow

### Step 1: Homepage = Curated Preview Hub (Preview First, Deep Dive on Click)
Structure the homepage like a luxury editorial showcase where every major facet of Rafie's work gets a **polished visual preview first**, while full archives and deep stories live one click away:
1. **Floating Glass Pill Navigation:** Compact translucent pill with specular top border (`inset 0 1px 0`), active indicator, theme/palette switcher, and direct jump links (`Home`, `Projects`, `Lab`, `About`, `Contact`).
2. **Dimensional Split Hero (≤ 100svh):** Left column ultra-tight identity (`≤ 40 words`, status pill, editorial serif-italic accent headline, 1-line positioning, primary + CV CTA); right column an interactive visual signature (custom WebGL/isometric craft stage or live featured showcase) so visitors feel the craft immediately.
3. **Curated Work Preview (Alternating Split Rows / Asymmetric Bento):** 2–4 flagship projects presented inside polished dark browser/laptop mockups over faint typographic wordmarks, with 1-sentence summary, inline SVG stack icons (`≤ 3–4`), `View Case Study →` (drawer/modal), and `↗ Open Live Site`.
4. **Interactive Craft / Pillars Preview (3 Fanned / Specular Cards):** Visual preview of Rafie's core craft & WebGL/AI interactive artifacts — replacing the old beginner CSS mixer.
5. **Explore Bento Preview Strip (3-Column Hub):** Compact visual teasers for `Behind the Code` (Lanyard ID Card + Stack), `WebGL / AI Lab`, and `Guestbook` — inviting deeper exploration without bloating the homepage with walls of text.
6. **Direct Contact Footer:** Clean, confident CTA with 1-click email copy, CV download, and verified social links (zero `404` or `#` placeholders).

### Step 2: Surface Materiality & Anti-Plain-UI Rules
- **Stepped Chromatic Surfaces:** Separate `--bg` (canvas) → `--surface` (preview cards) → `--elevated` (hover/glass pill) with consistent low-chroma tinting (Obsidian/Champagne, Midnight/Platinum, Nocturne Jade/Brass, or Espresso/Copper).
- **Specular Hairline Depth:** Pair `1px solid var(--border)` with `inset 0 1px 0 var(--border-specular)` and soft wide-radius ambient glow (`--glow`) rather than flat gray borders or harsh drop shadows.
- **Typography Contrast:** Pair crisp modern sans/grotesque with high-contrast editorial *italic serif* foil-gradient accent words (always include `padding-inline-end: 0.15em` to prevent italic right-edge clipping).

### Step 3: Small-Catalog Elevation (1–4 Flagship Projects)
When the project list is small, **never** pad it with empty ghost cards (`"Slot kosong"`) or broken horizontal carousels:
1. Give each real project a **rich framed UI preview** (browser/laptop bezel with real screenshot or 6–10s muted video loop).
2. **Productize AI/ML coursework:** Frame strong ITS AI/Data work as named products with crisp visual dashboards, inference previews, or clean pipeline visuals.
3. **Elevate genuine engineering craft:** Showcase the re-skinned raw-WebGL Verlet physics engine as an explicit Interactive Graphics / Creative Coding piece.

### Step 4: Progressive Disclosure (Layer 0 → Layer 1)
- **Layer 0 (Homepage Preview Hub):** ~75–80% visual surfaces, mockups, lighting, and breathing room; ≤ 420 words total across the entire landing page.
- **Layer 1 (Case Study Modal / Drawer / Sub-view):** Opens on click for Problem, Architecture, Key Decisions, Outcome, Full Stack, and Live/GitHub links.

## Validation Checklist
- [ ] First real portfolio visual is visible on initial load or within 1 short scroll (`< 900px` from top).
- [ ] Zero ghost/placeholder cards and zero single-letter fallback visuals.
- [ ] Visual-to-text ratio is ≥ 75:25 across every desktop and mobile viewport.
- [ ] Every flagship card showcases actual product UI, data visualization, or live interactive craft.
- [ ] Technical depth is accessible in 1 click without bloating the homepage.
