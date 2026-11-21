# Griha Saathi — Design Assumptions & Technical Decisions

**Document Version:** 1.0.0  
**Last Updated:** 21 November 2026

---

## 1. Design & Styling Assumptions

1. **Light-First Architecture**:
   - The primary aesthetic is light-first, grounded in Ivory Silk (`#F5F0E7`) and Pearl White (`#FFFFFF`), with Walnut (`#49372E`) and Royal Burgundy (`#633747`) providing architectural gravity and high contrast.
   - Dark surfaces are used deliberately and sparingly (e.g. the global footer, featured callouts, navigation active states, landlord sidebar).
2. **Typography Font Loading**:
   - We utilize Google Fonts CDN for editorial headings (`Cinzel` and `Playfair Display`), sans-serif UI (`Plus Jakarta Sans`), and Devanagari script for Hindi support. Fallbacks are set to standard system sans-serif and serif families.
3. **Heritage Motifs (Jali & Arch)**:
   - Jali geometric lattice pattern is implemented as an ultra-light SVG background utility (`.bg-jali`) at 5% opacity. It renders purely via CSS background and SVG data URI, adding zero network overhead and no heavy assets.
   - Architectural arches are applied to imagery and category cards via CSS border-radii (`border-radius: 9999px 9999px 0 0` or rounded tops) and subtle SVG accents.
4. **Contrast Adjustment for Antique Brass**:
   - Pure Antique Brass (`#B39562`) has a contrast ratio of ~2.4:1 on white/ivory, which fails WCAG AA 4.5:1 for body copy.
   - Rule: Antique Brass is strictly for decorative borders, rules, and icon accents. Any brass-toned text uses `--color-detail-text` (`#7A6237`), providing a 4.6:1 WCAG AA compliant ratio against Ivory Silk.
5. **No Breaking Changes**:
   - All REST API routes, schemas, JWT headers, and database tables remain untouched.
   - The design transformation is purely presentation, layout, visual hierarchy, and user interaction.
