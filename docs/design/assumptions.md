# Griha Saathi — Design Assumptions & Technical Decisions

**Document Version:** 2.0.0  
**Last Updated:** 21 November 2026

---

## 1. Architectural 3D Implementation (Lightweight SVG & CSS Transforms)
1. **Zero Heavyweight WebGL Dependencies**:
   - Heavy 3D libraries (e.g. Three.js, Babylon.js) add ~600 KB to bundle size, increase initial parse time by >1.2s, and degrade performance on low-to-mid-range mobile devices.
   - All 3D architectural depth, colonnades, stepped facades, niches, and portals are engineered with handcrafted, modular inline SVG compositions with multi-stop linear/radial lighting gradients, CSS perspective transforms, and subtle drop shadows.
   - Total budget: < 150 KB for all architectural visual assets combined (< 25 KB uncompressed per composition, < 6 KB gzipped).

2. **Lighting & Shadow Model**:
   - Directional light: Fixed upper-left to lower-right (45° azimuth, 35° elevation) for unified spatial coherence across all pages.
   - Surfaces: Champagne (`#EBDDBF`) highlights, Sandstone (`#D9C7A8`) faces, Taupe (`#8B7D6B`) shade planes, and Deep Walnut (`#3A2E28`) contact shadows.

## 2. Saathi AI Grounding & Capability Disclosures
1. **Privacy & API Security**:
   - No sensitive documents, unmasked Aadhaar numbers, or credentials are sent to external services.
   - API keys remain on the server; none are embedded in frontend client bundles.
2. **Real Data Grounding**:
   - Property recommendations are strictly grounded against live listings fetched via `api.searchProperties`. The assistant never invents listings, pricing, or locations.
   - Platform navigation queries output actionable button triggers ("Go to Negotiations", "List Property", "Map View").
   - Move-in and negotiation checklist advice is formatted as structured checklists with one-click copy to clipboard.
   - Clear AI Disclaimers: Transparently labelled as an automated assistant that can make mistakes and does not provide legal advice.

## 3. Launch Geography & Privacy Protection
1. **5 Regional Launch States**: Delhi (NCT), Haryana, Punjab, Himachal Pradesh, and Jammu & Kashmir.
2. **Privacy Radius**: Public search maps feature an intentional 350m approximate location circle. Exact unit addresses are revealed only upon mutual agreement or connection.

## 4. Police Verification Dossier Assistance
1. **Honest Claims**: Griha Saathi does not claim direct automated government database integration. It provides structured dossier preparation, tenant DPDP consent management, and official state police portal acknowledgement tracking.

---

## 5. Next-Level Creative Background Transformation
1. **Scope Isolation**:
   - Presentation layer only: artwork, flowing contours, corner curves, dot matrices, and silhouettes.
   - Zero modifications to layout, routes, components, database schemas, APIs, auth, or property card structures.
2. **Palette Preservation**:
   - Primary page base color strictly remains the existing cream/beige (`#F5F0E7`).
   - No new hues introduced; all decorative vectors use `--bg-cream`, `--art-burgundy`, `--art-brown`, `--art-gold`, `--art-sandstone`, `--art-beige`, and `--art-ivory`.
3. **Usability & Accessibility Guardrails**:
   - Opacity ceiling: $\le 12\%$ for elements behind/beside content (except peripheral corner curves and hero backdrop).
   - All interactive content sits on solid `#FFFFFF` or `#F5F0E7` surfaces.
   - Root containers use `overflow: clip` / `overflow: hidden` to eliminate horizontal scrollbar regressions.
   - Non-interactive vector layers use `pointer-events: none` and `aria-hidden="true"`.

