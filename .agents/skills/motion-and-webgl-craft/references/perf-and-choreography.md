# Performance Budgets & Motion Choreography Reference

## Hard Performance Budgets
- **Frame time:** `< 16.6ms` (steady 60fps on integrated laptop GPUs); maintain auto-lite downgrade if FPS `< 40` for 2 consecutive seconds.
- **Canvas resolution cap:** `Math.min(window.devicePixelRatio || 1, 2)`.
- **Media weight:** Looping project demo videos `.mp4`/`.webm` `< 2MB` (`autoplay muted loop playsinline` + `poster` image); static covers `.webp` `< 250KB` with explicit `width` and `height` (CLS `< 0.05`).
- **Simultaneous active `<canvas>` loops:** Max **1** active rAF loop in any single viewport.

## Mandatory Off-Screen & Idle Pause Pattern (Vanilla JS)
```js
export function createManagedLoop(tick) {
  let rafId = 0;
  let visible = false;
  let active = true;

  function frame(now) {
    if (!visible || document.hidden || !active) {
      rafId = 0;
      return;
    }
    const shouldContinue = tick(now);
    rafId = shouldContinue === false ? 0 : requestAnimationFrame(frame);
  }

  function wake() {
    if (!rafId && visible && !document.hidden && active) {
      rafId = requestAnimationFrame(frame);
    }
  }

  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : wake()));

  function pause() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  return {
    observe(el) {
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        visible ? wake() : pause();
      }, { rootMargin: "120px" });
      io.observe(el);
      return io;
    },
    wake,
    pause,
    destroy() {
      active = false;
      pause();
    },
  };
}
```

## Timing & Easing Tokens
```css
:root {
  --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-micro: 150ms;
  --dur-ui: 260ms;
  --dur-reveal: 520ms;
}
```

## CSS Scroll-Driven Animations Guard
Always gate native scroll-linked animations behind both `@supports` and motion preference:
```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal-card {
      animation: card-rise var(--dur-reveal) var(--ease-out-expo) both;
      animation-timeline: view();
      animation-range: entry 0% cover 26%;
    }
  }
}
```

## View Transitions Theme Reveal (Safe Wrapper)
```js
export function switchThemeWithReveal(nextTheme, x, y, applyTheme) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) {
    applyTheme(nextTheme);
    return;
  }
  const vt = document.startViewTransition(() => applyTheme(nextTheme));
  vt.ready.then(() => {
    const endRadius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    );
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}
```
