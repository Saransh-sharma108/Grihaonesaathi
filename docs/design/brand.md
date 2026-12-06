# Griha Saathi — Brand Identity & Architecture Guidelines

## 1. Brand Philosophy
**Modern Indian Heritage × Contemporary Luxury × Advanced Technology**

Griha Saathi ("गृह साथी" — Home Companion) connects renters and landlords with architectural integrity, transparent negotiations, and official police verification assistance.

---

## 2. Logo System

The Griha Saathi logo combines:
1. **The Architectural Arch & Jali House Symbol**: A clean architectural silhouette blending traditional Indian multi-foil archway curves with modern residential lines and an antique brass apex keystone.
2. **The Serif Wordmark**: Set in refined editorial serif with balanced tracking and the bilingual tagline ("गृह साथी").

### Logo Variants:
- **Primary Horizontal Lockup**: For desktop navigation and headers (`frontend/public/logo.svg`).
- **Dark Inverted Lockup**: For Walnut / Burgundy footers (`frontend/public/logo-dark.svg`).
- **App Symbol**: 1:1 square icon for favicon, PWA, and mobile navigation (`frontend/public/logo-symbol.svg`).

### Clear Space & Minimum Dimensions:
- Minimum width (Horizontal Lockup): 140px on screen.
- Minimum height (Symbol): 16px (scalable SVG down to 16×16 favicon).
- Minimum clear space: Equal to 0.5 × symbol width on all four boundaries.

---

## 3. Heritage Architectural Motifs

1. **Jali Lattice (`.bg-jali`)**:
   - An eight-point geometric star and lattice pattern drawn with fine 1px strokes.
   - Rendered at 4% to 8% opacity against Ivory Silk or Pearl White.
   - Used strictly on: Hero header, Global footer, Auth background, Empty states.
   - Never placed beneath dense data tables or body paragraphs.
2. **Arch Geometry (`.mask-arch`, `.arch-badge`, `.rounded-arch`)**:
   - Top corners rounded (`border-radius: 9999px 9999px 0 0` or proportional arch curves).
   - Applied to hero photography, category discovery tiles, and role selection cards.
3. **Antique Brass Rules**:
   - Fine 1px divider rule with centered decorative diamond accent separating primary homepage sections.

