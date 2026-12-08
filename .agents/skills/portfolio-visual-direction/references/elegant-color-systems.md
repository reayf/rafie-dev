# Quiet-Luxury & Editorial Color Systems for `rafie.dev`

WCAG 2.1 AAA/AA verified color architectures following the **90 / 8 / 2** restraint rule (90% stepped chromatic dark neutrals, 8% specular hairlines & typography hierarchy, 2% low-chroma metallic/mineral accent).

## Shared Materiality Recipes
- **No flat `#000000` / `#FFFFFF`:** Use subtle chromatic undertones (`OKLCH chroma 0.003–0.020`) across stepped luminance tiers (`~14% → ~18% → ~22%`).
- **Specular Hairline Card Depth:**
  ```css
  .preview-card {
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: 0 12px 32px -12px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 var(--border-specular);
  }
  .glass-nav {
    background: var(--elevated-glass);
    backdrop-filter: blur(14px) saturate(140%);
    border: 1px solid var(--border);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45), inset 0 1px 0 0 var(--border-specular);
  }
  .hero-italic-accent {
    font-style: italic;
    padding-inline-end: 0.14em; /* prevent italic gradient clipping */
    background: var(--accent-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  ```

## 1. Obsidian & Champagne Silk (Best Pick — Timeless Quiet Luxury)
- **Mood:** Leica M Monochrom × Apple Natural Titanium. Neutral warm obsidian lets colorful project previews shine without color clash.
- **Light counterpart:** `#F6F3ED` canvas, `#FFFFFF` surface, `#161412` ink, `#8A6A3B` antique gold.
```css
:root[data-palette="obsidian-champagne"] {
  --bg: #0B0A09;               /* oklch(14.6% 0.003 69) */
  --surface: #141210;          /* oklch(18.4% 0.005 68) */
  --elevated: #1D1A17;         /* oklch(22.0% 0.007 68) */
  --elevated-glass: rgba(29, 26, 23, 0.78);
  --border: rgba(244, 238, 228, 0.08);
  --border-specular: rgba(244, 238, 228, 0.16);
  --text: #F4EFE6;             /* 17.3:1 AAA */
  --text-2: #B5ADA0;           /* 8.4:1 AAA */
  --text-3: #8A8378;           /* 5.0:1 AA */
  --accent: #D4B483;           /* 10.0:1 AAA */
  --accent-2: #EFE2CB;
  --accent-gradient: linear-gradient(135deg, #F5ECDC 0%, #D4B483 55%, #B48F59 100%);
  --glow: rgba(212, 180, 131, 0.11);
}
```

## 2. Midnight Slate & Platinum Ice (Architectural Tech Elegance)
- **Mood:** Linear Precision × Swiss Sapphire Horology — authoritative AI & Systems Engineering tone.
- **Light counterpart:** `#F5F7FA` canvas, `#FFFFFF` surface, `#0D121C` ink, `#2C5AA0` architectural cobalt.
```css
:root[data-palette="midnight-platinum"] {
  --bg: #07090E;               /* oklch(14.0% 0.012 266) */
  --surface: #0E121B;          /* oklch(18.3% 0.020 266) */
  --elevated: #151B28;         /* oklch(22.3% 0.027 265) */
  --elevated-glass: rgba(21, 27, 40, 0.76);
  --border: rgba(214, 226, 245, 0.09);
  --border-specular: rgba(224, 236, 255, 0.18);
  --text: #EEF2F8;             /* 17.7:1 AAA */
  --text-2: #9AA7BE;           /* 7.7:1 AAA */
  --text-3: #76849C;           /* 5.0:1 AA */
  --accent: #8FB3E8;           /* 9.3:1 AAA */
  --accent-2: #DCE6F5;
  --accent-gradient: linear-gradient(135deg, #EEF3FA 0%, #B8CFEF 52%, #7DA4DF 100%);
  --glow: rgba(143, 179, 232, 0.12);
}
```

## 3. Nocturne Jade & Brushed Brass (Signature Rare Editorial Prestige)
- **Mood:** British Racing Emerald × Japanese Lacquer × Heirloom Brass — ultra-distinctive signature rarely seen in dev portfolios.
- **Light counterpart:** `#F4F5F0` canvas, `#FCFDFB` surface, `#0F1A16` ink, `#185E49` heritage emerald.
```css
:root[data-palette="nocturne-jade"] {
  --bg: #070C0A;               /* oklch(14.8% 0.010 170) */
  --surface: #0E1613;          /* oklch(19.1% 0.013 170) */
  --elevated: #15201C;         /* oklch(23.2% 0.017 170) */
  --elevated-glass: rgba(21, 32, 28, 0.78);
  --border: rgba(218, 236, 228, 0.09);
  --border-specular: rgba(226, 240, 232, 0.17);
  --text: #F1F3EE;             /* 17.6:1 AAA */
  --text-2: #A1B2AA;           /* 8.3:1 AAA */
  --text-3: #768A81;           /* 5.0:1 AA */
  --accent: #6DC2A4;           /* 9.3:1 AAA */
  --accent-2: #D4BE8A;
  --accent-gradient: linear-gradient(135deg, #E8DFC5 0%, #D4BE8A 48%, #7CC9AE 100%);
  --glow: rgba(109, 194, 164, 0.11);
}
```

## 4. Espresso Charcoal & Burnished Copper (Warm Atelier Studio)
- **Mood:** Smoked Architectural Bronze × Stripe Press Editorial — human-crafted creative technologist warmth.
- **Light counterpart:** `#F7F2EC` canvas, `#FFFDFB` surface, `#1C1512` ink, `#9C4F32` deep terracotta.
```css
:root[data-palette="espresso-copper"] {
  --bg: #0D0A09;               /* oklch(14.8% 0.006 37) */
  --surface: #171210;          /* oklch(18.8% 0.009 45) */
  --elevated: #211A17;         /* oklch(22.5% 0.013 44) */
  --elevated-glass: rgba(33, 26, 23, 0.78);
  --border: rgba(244, 228, 218, 0.09);
  --border-specular: rgba(246, 230, 218, 0.17);
  --text: #F5EEE9;             /* 17.2:1 AAA */
  --text-2: #B8A89F;           /* 8.1:1 AAA */
  --text-3: #938279;           /* 5.1:1 AA */
  --accent: #D98C6C;           /* 7.4:1 AAA */
  --accent-2: #F0C7B0;
  --accent-gradient: linear-gradient(135deg, #F7E1D3 0%, #E2A98E 52%, #C97A5B 100%);
  --glow: rgba(217, 140, 108, 0.11);
}
```
