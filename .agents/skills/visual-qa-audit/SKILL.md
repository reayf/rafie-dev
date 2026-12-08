---
name: visual-qa-audit
description: >-
  Use after implementing UI or layout changes, before shipping a redesign
  milestone, or whenever auditing responsive breakpoints, theme contrast,
  anti-AI-slop rules, console errors, broken media/links, or Core Web Vitals on
  the local dev server or deployed portfolio.
---

# Visual QA Audit & Pre-Ship Gate

Never judge a visual redesign from source code alone. Verify both deterministically (Impeccable engine) and visually in a live browser across all viewports and themes.

Consult [pre-ship-rubric.md](./references/pre-ship-rubric.md) for the full viewport matrix and 10-point scoring rubric.

## Workflow

### Step 1: Deterministic Anti-Slop Scan (`impeccable detect`)
Run the local Impeccable binary against the running dev server URL (preferred, because parsed-DOM rules check real computed contrast and font sizes) or built HTML:
```powershell
.agent/skills/impeccable/scripts/impeccable.cmd detect http://localhost:5500
# Fallback if no local server is running:
.agent/skills/impeccable/scripts/impeccable.cmd detect index.html css/style.css
```
- **Gate:** Resolve every failure (`low-contrast`, `broken-image`, `undersized-ui-text`, `cramped-padding`, `side-tab`, `pulsing-dot`, `marquee`, `small-touch-target`). Only ignore a rule via `npx impeccable ignores` if it is a deliberate, documented brand invariant.

### Step 2: Live Multi-Viewport Visual Inspection
Start a static server (`npx serve -l 5500 .` or `python -m http.server 5500`) and inspect visually via Playwright MCP, Chrome DevTools, or the browser subagent across **all 5 breakpoints**:
1. `1440×900` (Desktop wide — verify above-the-fold project visibility & whitespace rhythm)
2. `1280×800` (Standard laptop)
3. `768×1024` (Tablet — specifically verify no side rails/fixed elements overlap content)
4. `390×844` (iPhone 14/15 — verify theme switcher accessibility, tap targets `≥44×44px`, zero horizontal scroll)
5. `360×800` (Compact Android — verify fluid `clamp()` typography & no text clipping)

### Step 3: Multi-Theme & Visual Edge-Case Sweep
Switch through every enabled theme (`electics`, `kertas`, `rimba`, `arang` or finalized set) and check:
- Body contrast `≥ 4.5:1`, large text/UI icons `≥ 3:1`.
- Italic/gradient/display headings have zero right-edge glyph clipping (add `padding-inline-end` when italic overhangs clip inside `background-clip: text`).
- All project covers/videos/icons load cleanly (`naturalWidth > 0`, zero ORB/CORS errors — prefer local assets or inline SVG).
- Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).

### Step 4: Runtime, Links & Accessibility Check
- **Console & Network:** 0 uncaught JS errors, 0 failed network requests (`>= 400`).
- **Links:** Every navbar link, CTA, social URL, project live/repo link, and footer link resolves (zero `404` or dead `#` placeholders).
- **Keyboard & Motion:** Tab focus ring visible on all interactive elements; modal/drawer traps focus & closes on `Escape`; `prefers-reduced-motion: reduce` verified.
- **Performance:** LCP `< 2.0s`, CLS `< 0.05`, no background rAF ticking when idle.

### Step 5: Emit Defect Report (`P0`–`P3`)
Report any remaining findings strictly in this format before patching:
`[Severity P0-P3] | file:line | viewport & theme | observed defect | concrete fix`
Fix all `P0` and `P1` defects, then re-verify visually once after batching fixes.
