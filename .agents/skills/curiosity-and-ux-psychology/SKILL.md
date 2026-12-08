---
name: curiosity-and-ux-psychology
description: >-
  Use when designing user journeys, emotional pacing, curiosity hooks,
  interactive teasers, micro-rewards, compact floating navigation, or CTA
  conversion flows for a luxury/editorial portfolio. Applies Loewenstein's
  Curiosity Gap, Zeigarnik Effect, Don Norman's Emotional Design, Tension &
  Release micro-interactions, and Peak-End Rule without cheap clickbait.
---

# Curiosity & Emotional UX Psychology (`rafie.dev`)

Engineer quiet emotional gravity so visitors naturally feel curious (*penasaran*) to scroll, hover, inspect previews, and reach out — using behavioral psychology executed with quiet-luxury restraint (never loud popups, clickbait, or gimmicky clutter).

Read [psychology-playbook.md](./references/psychology-playbook.md) for concrete copy patterns, micro-interaction specs, and anti-patterns.

## The 5 Psychological Engines

### 1. Visceral Trust First (Aesthetic-Usability Effect + Norman's Visceral Layer)
- Visitors form an emotional judgment in `< 500ms`. A calm, dimensional obsidian canvas with a compact `42–46px` floating glass navbar, refined serif-italic contrast, and uncluttered negative space signals high competence *before* a single sentence is read.
- **Anti-pattern to avoid:** Loud carnival colors, oversized `72px+` full-width navbars packed with toggles, or decorative curtains blocking the core headline.

### 2. Curiosity Gap & Spatial Teasing (Loewenstein's Information Gap)
- **Visual Peek Above the Fold:** Let the top edge of the Hero Preview Strip (`NOW / BUILDING / LAB / CONTACT`) or Project #1 subtly peek near the bottom of the first viewport — creating visual tension that pulls the eye downward naturally.
- **Outcome-Driven Hook Copy:** Replace flat labels (*"ExpenseTracker — Web pencatat pengeluaran"*) with concise intrigue (*"Melacak ke mana uang kuliah hilang dalam 3 detik, langsung di browser."*).
- **Controlled Withholding (Progressive Disclosure):** Never dump full technical stories on the homepage. Show just enough visual proof + 1 intriguing line to make clicking `View Case Study →` feel irresistible.

### 3. Anticipation → Tension → Release (Micro-Interaction Dopamine Loop)
Every interactive element follows a calm 3-beat rhythm:
- **Anticipation:** Subtle pointer-tracking specular border highlight (`radial-gradient` glow along the `1px` card rim) signals a card is alive and reactive.
- **Tension:** Resting project cards display clean framed UI; on hover, a crisp reveal emerges (smooth zoom/live preview shift, hidden metric tag, or tactile card tilt).
- **Release:** Clicking opens a fluid Case Study Drawer/Modal, triggers a tactile card flip (revealing the back of the Lanyard ID Card), or unleashes a View Transitions circular theme wave.

### 4. Zeigarnik Effect (Tactile Open Loops)
Unfinished loops linger in memory and encourage exploration:
- **Interactive Preview Hub Tiles:** In the Explore Bento section, leave subtle, touchable invitations — e.g., the Verlet Lanyard card gently sways on hover with a subtle `"Tarik / balik kartu"` hint, and the WebGL Lab preview reacts immediately to cursor movement.
- **Subtle Exploration Counter / Progress (optional in Case Study Drawer):** Show reading/step progress (`01 / 03`) or interactive tabs (`Preview` | `Architecture` | `Live`) so visitors feel drawn to check the next tab.
- **Hidden Craft Discovery:** Tuck power-user delight (like `⌘K` quick palette or `/llms.txt`) quietly out of the way rather than shouting with oversized navbar buttons — rewarding observant recruiters/engineers.

### 5. Peak-End Rule (Memorable Climax + Intimate Closing)
People judge the entire portfolio by its **emotional peak** and its **ending**:
- **Peak:** Touching a 60fps interactive artifact (live mockup / WebGL craft / physics lanyard) that feels unmistakably hand-engineered.
- **End:** Replace cold generic contact forms with an **intimate 2-step conversational prompt** (Step 1: choose intent — *Magang / Proyek Web / Kolaborasi AI* → Step 2: instant pre-filled Email / WhatsApp / copy action) so closing feels personal and effortless.

## Compact Floating Navbar Discipline
- **Desktop height:** `42px–48px` max (floating translucent glass capsule, `top: 18px–24px`, `border-radius: 9999px`).
- **Item cap:** Max **4–5 short links** (`12px–13px`, weight `400/500`, zero chapter numbers `01..06`, zero loud buttons like yellow `SFX` or `>_`).
- **Smart scroll behavior:** Gently hide or stay unobtrusively floating when scrolling down, and glide back instantly on scroll up (`transform` GPU-only).

## Validation Checklist
- [ ] Navbar height is `≤ 48px` on desktop, floating cleanly without crowding the hero.
- [ ] Above the fold triggers visceral calm + subtle curiosity peek (zero visual chaos).
- [ ] Every flagship card has an intrigue-driven 1-line hook + tactile hover reveal (`Anticipation → Tension → Release`).
- [ ] At least 2 tasteful open loops / tactile discoveries exist without obstructing core portfolio visibility.
- [ ] Contact closing applies Peak-End Rule with frictionless intent selection.
