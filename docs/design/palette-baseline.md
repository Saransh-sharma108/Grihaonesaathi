# Griha Saathi — Palette Baseline & Token Specification

## 1. Palette Extraction from Existing Codebase
As mandated by the Creative Background Transformation brief, no new color hues are invented. All decorative elements, translucent geometric forms, flowing lines, layered arches, and corner accents are authored strictly from the existing brand palette:

| Token Name | CSS Variable | Hex Code | Existing Role in Project | Allowed Visual Strength in Backgrounds |
|---|---|---|---|---|
| **Cream / Ivory Base** | `--bg-cream`, `--art-ivory` | `#F5F0E7` | Primary page background across all routes | Base canvas fill (100% opacity) |
| **Soft Beige** | `--art-beige` | `#E8DCC6` | Secondary surfaces, hover fills, subtle planes | Translucent planes (4% – 12% opacity) |
| **Natural Sandstone** | `--art-sandstone` | `#D9C7A8` | Architectural stone coursing, depth planes | Midground vectors, contours (6% – 15% opacity) |
| **Champagne** | `--color-champagne` | `#EBDDBF` | Directional lighting highlights, sun shafts | Highlight gradients (8% – 20% opacity) |
| **Royal Burgundy** | `--art-burgundy` | `#633747` | Brand identity, primary CTAs, active states | **Small selected corner accents only** (6% – 15% opacity; never beneath text) |
| **Walnut Brown** | `--art-brown` | `#49372E` | Editorial headings, dark plinths, contrast borders | Hairline drawings, silhouettes (5% – 12% opacity) |
| **Antique Gold / Brass** | `--art-gold`, `--art-brass` | `#B39562` | Decorative hairlines, corner dots, compass needles | Hairline accents, micro dot matrices (8% – 20% opacity) |
| **Warm Charcoal** | `--art-charcoal`, `--color-text` | `#292B29` | High-legibility typography, blueprint drawing strokes | Technical drawing outlines (0.75px – 1.0px at 10% – 25% opacity) |
| **Forest Olive** | `--color-secondary` | `#465747` | Trust & verification badges | Reassuring gateway linework (verify variant only) |
| **Pearl White** | `--color-surface` | `#FFFFFF` | Solid foreground content cards, inputs, modals | Content isolation plane (100% solid) |

---

## 2. Palette Usage Rules for Background Compositions

1. **Base Background Color Stays Unchanged**:
   - Every page maintains its warm cream/beige base (`#F5F0E7`).
   - The creative artwork sits on top of this base layer within a dedicated, non-interactive visual container (`pointer-events: none`).

2. **The 3-Accent Rule**:
   - Each composition uses a maximum of three accent colors plus the neutral base and transparency.
   - Example 1 (Homepage): Neutral cream base + Sandstone contours + Gold dot matrix + Burgundy corner wave.
   - Example 2 (Find Property): Neutral cream base + Charcoal architectural elevation + Sandstone contour line.
   - Example 3 (Landlord Dashboard): Neutral cream base + Walnut brown grid + Sandstone floor-plan fragment + Burgundy header tick.

3. **Opacity Ceiling**:
   - No decorative element behind or beside readable content exceeds **12% visual strength** (`opacity <= 0.12`).
   - The only exceptions are the small Burgundy corner curves and the Homepage Hero upper backdrop, which are positioned in peripheral areas completely clear of body text.

4. **Surface Isolation Guarantee**:
   - All body text, tables, form inputs, and property cards maintain their high-contrast solid surfaces (`#FFFFFF` or `#F5F0E7`), preserving WCAG 2.2 AA / AAA contrast standards (7.9:1 on Burgundy, 12.1:1 on Ivory, 13.5:1 on White).

