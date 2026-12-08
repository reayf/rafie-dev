# Viewport Matrix & 10-Dimension Pre-Ship Rubric

## Mandatory Viewport Matrix

| Label | Dimensions | Primary Checks |
|---|---|---|
| Desktop Wide | `1440×900` | Visual:text ratio ≥ 75:25, first project visible above/near fold, balanced margins |
| Laptop | `1280×800` | Hero ceiling fits cleanly, navbar doesn't wrap, modal fits viewport height |
| Tablet | `768×1024` | Grid reflows smoothly (2-col → 1-col where needed), zero fixed-element collisions |
| Mobile Modern | `390×844` | Theme switcher accessible, tap targets ≥ 44×44px, zero horizontal overflow |
| Mobile Compact | `360×800` | Fluid `clamp()` display type never overflows horizontally, readable body ≥ 15–16px |

## 10-Dimension Pre-Ship Scorecard (Pass ≥ 8.5 / 10 avg, Zero P0/P1)

1. **Above-the-Fold Portfolio Proof:** Real work or interactive craft is unmistakable within 5 seconds.
2. **Text Restraint:** Landing page body ≤ 400 words; zero filler paragraphs or self-deprecating disclaimers.
3. **Visual Hierarchy & Whitespace:** Clear focal point per viewport, ≥ 35% intentional negative space, no card-in-card nesting.
4. **Typography Craft:** Clean font pairing, `text-wrap: balance/pretty`, functional text ≥ 11px, zero italic glyph clipping.
5. **Color & Contrast:** Tinted neutrals, WCAG AA ≥ 4.5:1 across all themes, no gray-on-colored-surface failure.
6. **Media & Asset Integrity:** Real UI mockups/videos/demos for every project, zero broken `<img>` or ORB-blocked external SVGs, zero ghost slots.
7. **Motion & WebGL Discipline:** 60fps, off-screen rAF pause, zero LCP block, `prefers-reduced-motion` parity.
8. **Responsive & Touch Ergonomics:** Zero horizontal scroll across all 5 viewports, mobile theme switcher present, touch targets ≥ 44px.
9. **Accessibility & Links:** Semantic landmarks, single `<h1>`, visible `:focus-visible`, zero `404` or `#` dead links.
10. **Deterministic Engine Gate:** `impeccable detect` returns **0 anti-patterns** (or only explicitly documented brand ignores).
