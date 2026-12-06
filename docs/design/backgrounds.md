# Griha Saathi — Architectural 3D Background Compositions

## 1. Architectural 3D Visual Philosophy

The platform's design identity is:
**BOLD ARCHITECTURAL 3D × CONTEMPORARY LUXURY × ADVANCED TECHNOLOGY × INTELLIGENT SIMPLICITY**

### Core Principles
1. **Depth with Purpose**: Architectural depth, perspective, light and shadow are applied to large background compositions and hero visuals, derived from classical and contemporary Indian architectural forms (monumental arches, stepped facades, colonnades, recessed niches, and geometric plinths).
2. **Foreground Restraint**: The foreground remains calm, functional, and uncluttered. Content always sits on clean, high-contrast surfaces (`--color-surface: #FFFFFF` or crisp softstone boundaries).
3. **Layered Rule**: Every page is structured in three explicit layers:
   - **Layer 1 (Background)**: Distinct architectural 3D composition.
   - **Layer 2 (Surfaces)**: Clean high-contrast cards, tables, and modal containers.
   - **Layer 3 (Interactions)**: Standardized buttons, chips, links, and forms.
   *Content is never rendered directly over high-contrast or busy sections of a 3D composition.*
4. **Consistent Lighting**: All 3D architectural compositions follow a unified lighting model:
   - Primary directional light: Upper-left to lower-right (45° azimuth, 35° elevation).
   - Warm highlights: Champagne (`#EBDDBF`) and Sandstone (`#D9C7A8`).
   - Deep structural shadows: Taupe (`#8B7D6B`) and deep Walnut (`#3A2E28`) with soft ambient occlusion.
5. **Zero Heavyweight Libraries**: Compositions are engineered with pure inline and modular SVG gradients, CSS 3D perspective transforms, and optimized vector geometry (< 150 KB per composition, zero Three.js/WebGL overhead).

---

## 2. Category Background Composition Matrix

| Page Category | Composition Name | Visual Motif & Geometry | Lighting & Palette | Depth Intensity | Component File |
|---|---|---|---|---|---|
| **Homepage Hero** | `HomepageHeroBackground` | Monumental multi-tiered colonnade and central monumental arch with deep isometric courtyard perspective | Champagne illumination, warm sandstone surfaces, soft walnut shadows | **Strong** | `HomepageHeroBackground.jsx` |
| **Authentication & Role Selection** | `AuthBackground` | Grand archway portal and recessed courtyard framing the central sign-in / registration card | Deep burgundy accents, sandstone plinth, upper-left directional beam | **Strong** | `AuthBackground.jsx` |
| **Find Property & Map Search** | `DiscoveryBackground` | Quiet, stepped horizontal facade band with geometric window recesses positioned behind the search bar only; flat ivory below | Sandstone and champagne horizontal light, minimal shadow falloff | **Light** | `DiscoveryBackground.jsx` |
| **Property Details** | `DetailBackground` | Subtle architectural frieze and plinth band at the page header; calm ivory and white canvas below | Minimal warm sandstone accents, soft taupe separation | **Minimal** | `DetailBackground.jsx` |
| **Renter Dashboard** | `RenterDashboardBackground` | Soft sandstone stepped facade and colonnade header header band with clean ivory workspace | Sandstone tones, warm ivory ambient light, subtle depth steps | **Light** | `RenterDashboardBackground.jsx` |
| **Landlord Dashboard** | `LandlordDashboardBackground` | Structured multi-column civic facade with deep taupe and burgundy structural pilasters | Deep taupe, walnut shadow faces, burgundy header accents | **Light** | `LandlordDashboardBackground.jsx` |
| **Messaging, Negotiations & Deals** | `MessagingBackground` | Streamlined geometric lintel and subtle recessed frieze in the header ribbon; flat canvas below for messaging clarity | Softstone and champagne accents, low-contrast shadow planes | **Minimal** | `MessagingBackground.jsx` |
| **Trust & Verification** | `TrustVerificationBackground` | Reassuring fortified gateway and arch motif symbolizing legal protection and DPDP security | Olive-tinted sandstone, solid arch keystones, grounded plinth | **Light** | `TrustVerificationBackground.jsx` |
| **Saathi AI Assistant** | `SaathiAIBackground` | Deep architectural niche / alcove with subtle interior ambient shadow framing the chat panel | Warm champagne backlight, taupe inner shadow, burgundy header accent | **Light** | `SaathiAIBackground.jsx` |
| **Help, Profile & Support** | `HelpBackground` | Subtle architectural entablature and pillared crest at top; flat ivory surfaces for guides and FAQs | Warm sandstone rule, subtle shadow separation | **Minimal** | `HelpBackground.jsx` |

---

## 3. Reusable Architectural Kit Components

Located in `frontend/src/components/architectural/`:

1. **`ArchElement`**: Parametric SVG/CSS arch featuring extruded depth layers, keystone detail, and directional shadow.
2. **`ColumnElement`**: Fluted vertical colonnade element with capital molding, shaft, and pedestal plinth.
3. **`SteppedFacadeElement`**: Multi-tiered architectural terraces exhibiting progressive depth planes and angled shadow surfaces.
4. **`NicheElement`**: Recessed architectural alcove with soft interior radial ambient occlusion.
5. **`ScreenElement`**: Geometric perforated screen creating subtle decorative shadow projections.
6. **`PlinthElement`**: Grounding platform with bevel and contact shadow for hero containers.

---

## 4. Accessibility & Performance Guardrails

- **File Budget**: Every vector composition is under 40 KB uncompressed (< 8 KB gzipped).
- **Reduced Motion**: All depth parallax and transform animations are disabled when `prefers-reduced-motion: reduce` is active.
- **Contrast Guarantee**: Background elements in text areas never exceed an opacity that would compromise WCAG 2.2 AA (4.5:1) text contrast.

