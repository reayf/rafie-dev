---
name: copy-distiller
description: >-
  Use when writing, editing, auditing, or trimming headlines, bios, project
  summaries, navigation labels, CTAs, skill descriptions, or js/config.js text
  on a minimal-text portfolio. Enforces quantitative word-count budgets, cuts
  filler prose, removes self-deprecating disclaimers and AI buzzwords, and
  sharpens natural Indonesian/bilingual editorial micro-copy.
---

# Copy Distiller (Anti-Text-Bloat Editor)

Enforce ruthless text restraint so visual work dominates every viewport while every remaining word earns its pixel budget.

Consult [copy-budgets.md](./references/copy-budgets.md) for hard word caps and Before → After Indonesian voice examples.

## Workflow

### Step 1: Word-Count Audit
Before writing or editing copy, count existing words per section (Hero, Nav, Works, About, Skills, Footer) and flag every slot exceeding the caps in [copy-budgets.md](./references/copy-budgets.md). Target **≤ 350–450 words total across the entire landing page**.

### Step 2: Cut-First Pass (Remove ≥50% Fluff)
Delete immediately:
- Self-explanatory instructions (*"Nyalain tombol di sebelah..."*, *"Scroll ke bawah untuk melihat..."*, *"Selamat datang di portfolio saya"*).
- Redundant section intros and chapter numbers (`01`, `02`, `03`...) that repeat the navbar.
- Self-referential skill notes (*"Website ini, tanpa framework"* repeated across 3 cards).
- Multi-paragraph About essays on the homepage (compress to 1–2 punchy lines; move backstory to a drawer/page if needed).

### Step 3: Confidence & Credibility Calibration
Eliminate defensive student phrasing that undercuts internship/project readiness:
- Never ship labels like `"Lagi Belajar Bikin Web"` or `"masih tahap praktikum"` on primary portfolio surfaces.
- Replace apologies with **concrete artifacts**: state what was built, the problem solved, or the system engineered.
- Keep Rafie's natural tone (sharp, modern Indonesian + accurate English technical terms) without sounding overly slangy (*"Tentang Gw / Senjata Gw / Klik Gw"*) OR stiffly corporate.

### Step 4: Anti-AI Prose Sweep
Strip common LLM writing tells:
- Generic hype words: *passionate, seamless, innovative, cutting-edge, crafting digital experiences, pushing boundaries, elevating*.
- Excessive em-dashes, repetitive rule-of-three noun triplets, and vague claims without proof.

### Step 5: Precision Micro-Copy
- Every CTA uses an exact verb + destination (`Buka Live ↗`, `Detail Proyek`, `Salin Email`, `Unduh CV`).
- Every project card uses strict anatomy: **Title (2–4 words)** + **1-line outcome/what it does (≤12–14 words)** + **≤3 stack tags**.
- Ensure functional UI text stays **≥11px** (Impeccable `undersized-ui-text` rule) — never shrink bad copy to 9px to hide bloat; cut the words instead.

## Validation Checklist
- [ ] Total landing-page body copy is ≤ 420 words.
- [ ] Hero headline ≤ 8 words; Hero total copy ≤ 35 words.
- [ ] Every project card summary fits cleanly on 1–2 short lines (≤ 14 words) with ≤ 3 tags.
- [ ] Zero self-deprecating disclaimers, zero placeholder comments, zero AI buzzwords.
- [ ] No functional micro-copy is styled smaller than `11px`.
