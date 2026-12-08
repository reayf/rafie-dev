---
name: motion-and-webgl-craft
description: >-
  Use when designing, tuning, optimizing, or trimming animations, WebGL shaders,
  Canvas 2D physics (Verlet curtain or lanyard), CSS scroll-driven animations,
  View Transitions API theme reveals, or diagnosing jank and sensory overload on
  an interactive Vanilla HTML/CSS/JS portfolio.
---

# Motion & WebGL Craft (60fps Without Gimmick Overload)

Preserve genuine interactive engineering craft while eliminating competing motion gimmicks, GPU waste, and LCP delays.

Read [perf-and-choreography.md](./references/perf-and-choreography.md) for exact FPS budgets, rAF lifecycle patterns, and easing curves.

## Workflow

### Step 1: Signature vs. Gimmick Triage
Limit the entire portfolio to **at most 2 signature interactive moments**:
- **Keep & Elevate:**
  1. **Raw WebGL Verlet Engine** (re-skinned to personal `rafie.dev` procedural/theme-reactive visuals, non-blocking, or featured inside an interactive Lab/Hero stage).
  2. **2D Verlet Physics Lanyard ID Card** (tactile, personal, auto-sleeps cleanly when idle) + **Circular View Transitions API** theme switch.
- **Cut / Ban:**
  - Permanent full-screen background canvas loops (`#bgCanvas`), infinite auto-scrolling marquees (`.strap`), infinite decorative pulsing status dots, wheel scroll-hijacking rails, Konami party clutter, and unsolicited SFX toggles in the main navbar.

### Step 2: Zero-Blocking First Paint (LCP Protection)
- **Never** hide the hero headline, bio, or flagship visual at `opacity: 0` waiting for WebGL texture initialization or a multi-second fallback timer.
- Render semantic HTML + critical CSS immediately (`LCP < 2.0s`); layer WebGL/Canvas progressively so the page looks complete even before JS executes.

### Step 3: Strict `requestAnimationFrame` & GPU Hygiene
1. Animate ONLY GPU-composited properties (`transform`, `opacity`, `clip-path`). Never animate `top`, `left`, `width`, `height`, `box-shadow`, or `filter` continuously.
2. **Pause every rAF loop when invisible:** Attach both `IntersectionObserver` (pause when off-screen) and `document.addEventListener("visibilitychange", ...)` (pause on background tabs).
3. **Auto-sleep physics & cursor loops:** Stop ticking once pointer/body velocity settles below threshold (`< 0.25`); restart cleanly on next `pointermove` or `pointerdown`.
4. **Cap DPR:** `const dpr = Math.min(window.devicePixelRatio || 1, 2);` for all `<canvas>` / WebGL buffers.
5. Handle `webglcontextlost` gracefully with a clean static visual fallback.

### Step 4: Restrained Choreography & Easing
- Use deliberate exponential deceleration (`cubic-bezier(0.22, 1, 0.36, 1)`), never cartoonish bounce easings.
- Keep timing tight: micro-feedback `120–180ms`, card/hover transitions `220–300ms`, scroll reveals `420–600ms`, stagger delay `≤ 50ms` per item.
- Keep `document.startViewTransition` wrapped in feature detection + `prefers-reduced-motion` guard.

### Step 5: Input & Accessibility Parity
- Enforce `@media (prefers-reduced-motion: reduce)` in CSS AND `matchMedia("(prefers-reduced-motion: reduce)").matches` in JS (disable WebGL motion/parallax; keep instant or subtle fade).
- Disable custom cursors and magnetic hover pulls under `@media (hover: none), (pointer: coarse)` so touchscreens stay clean.
- Keep interactive physics cards keyboard-accessible (`tabindex="0"`, `Enter`/`Space` flip/action).

## Validation Checklist
- [ ] Hero is visible immediately on paint (`< 1.0s` FCP, `< 2.0s` LCP) with no multi-second curtain block.
- [ ] Zero rAF loops run when the page is idle or scrolled past canvas sections.
- [ ] Zero horizontal wheel-hijacking (`wheel` listener does not trap vertical scroll).
- [ ] Theme switcher works cleanly on BOTH desktop and mobile (`<= 860px`) with View Transitions fallback.
- [ ] `prefers-reduced-motion: reduce` and touch devices degrade gracefully without visual breakage.
