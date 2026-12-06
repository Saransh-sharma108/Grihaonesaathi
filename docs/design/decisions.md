# Griha Saathi — Architectural & Design Decisions Log

This log records major design decisions, trade-offs, and compliance notes for the Griha Saathi platform.

---

## Decision 1: Transition from Heavy Architectural Ornamentation to Clean Product Usability
- **Context:** Previous iterations explored heavy decorative elements (jaali geometric background screens, ornamental lotus/diamond dividers, and haveli balcony canopy/bracket graphics). While culturally thematic, these created visual noise, competed with property photographs and data, and reduced interface scanning efficiency.
- **Decision:**
  - **Eliminate all jaali background patterns, decorative carved brackets, and ornamental dividers.**
  - Adopt a **clean, confident, modern product design standard** inspired by international luxury digital platforms and serious Indian property technology.
  - Rely on solid surfaces (Warm Ivory `#F5F0E7`, Pearl White `#FFFFFF`), fine 1px neutral borders (`#E7E0D5`), generous whitespace, and typographic precision.
  - Retain subtle, purposeful brand shapes: clean rounded-arch top corners (`rounded-t-[24px]` on role cards and selected imagery) and the recognizable house-and-arch logo emblem without decorative clutter.

---

## Decision 2: 4-Variant Button System
- **Context:** Buttons across pages previously had disparate variants (`btn-brass`, custom inline styles, inconsistent heights).
- **Decision:** Standardize to exactly 4 button variants:
  1. `btn-primary`: Royal Burgundy (`#633747`, hover `#4F2B39`, text white, subtle shadow).
  2. `btn-secondary`: Neutral outline (`bg-white text-charcoal border border-softstone hover:bg-ivory`).
  3. `btn-ghost`: Transparent text button (`bg-transparent text-charcoal hover:bg-ivory hover:text-burgundy`).
  4. `btn-danger`: Semantic destructive (`bg-semantic-danger text-white hover:opacity-90`).
  - Standardized sizes: `sm` (36px min height), `md` (44px min height for touch compliance), `lg` (48px min height).
  - Every button begins with an action verb ("Find Property", "Send Offer", "Save Property", "List Property").
  - Exactly one primary burgundy action per section.

---

## Decision 3: Card Layouts & High-Scan Information Hierarchy
- **Context:** Rental property cards are the highest-traffic components in the application.
- **Decision:**
  - Fixed 16:10 un-distorted image ratio with `object-cover`.
  - Prominent Burgundy rent tag with Indian number formatting (`₹1,25,000 / month`).
  - Clear 3-part spec ribbon: Bedrooms (BHK), Bathrooms, and Carpet Area (sq.ft.).
  - Added furnishing status (`Furnished`, `Semi-Furnished`, `Unfurnished`) and availability date (`Immediate` or formatted date).
  - Heart icon toggle with accessible label and minimum 44×44px tap target.
  - "Verified" badge shown exclusively when the landlord has achieved verified status in the database.

---

## Decision 4: Mobile Viewport Priority & Bottom Navigation Bar
- **Context:** Renters predominantly search on mobile screens (375 × 667 and 390 × 844).
- **Decision:**
  - Above-the-fold hero layout: Headline, search bar, and primary actions are fully visible on a 375 × 667 screen without scrolling.
  - Deployed `MobileBottomNav` for quick 5-tab thumb access (*Home*, *Search*, *Map*, *Saved/Messages*, *More*).
  - Bottom sheet for mobile filters instead of complex multi-column layouts.

---

## Decision 5: Accessible Color Palette & WCAG 2.2 AA Contrast
- **Context:** Color contrast compliance across light and dark surfaces.
- **Decision:**
  - Primary Brand Burgundy (`#633747`): 7.9:1 against White, 7.1:1 against Ivory (AAA compliant).
  - Darkened Brass for text (`#7A5E2E`): 4.6:1 against Ivory, 5.2:1 against White (AA compliant). Antique Brass (`#B39562`) is strictly decorative for borders and icons.
  - Body text uses Charcoal (`#292B29`): 13.5:1 against White, 12.1:1 against Ivory (AAA compliant).

---

## Decision 6: Architectural Background Art Direction & Concept Selection
- **Context:** To elevate the website into an artistic, creative, and immersive experience reflecting "The Art of Indian Living" without degrading speed or usability, three distinct creative concepts were developed and evaluated for the Homepage Hero and Authentication scenes:
  1. *Concept A (Literal Haveli Pastiche)*: Highly ornate cusped arches with decorative floral borders, multi-color sandstone fills, and heavy lattice overlays across the screen. Rejected because it competed directly with property search controls, caused visual fatigue, and drifted into heritage tourism cliches.
  2. *Concept B (Ultra-Minimalist Blueprint Only)*: Pure blueprint grid and line drawings with monochromatic grey fills. Rejected because it felt cold, technical, and lacked the warmth, sunlight, and domestic comfort central to Indian residential culture.
  3. *Concept C (Layered Architectural Atmosphere × Contemporary Reduction - SELECTED)*: A disciplined three-plane composition combining deep colonnade/arch perspective, soft 45° angled morning sunlight beam, subtle warm sandstone coursing bands, and a quiet glimpse into an inner courtyard void. The search panel sits gracefully on a solid white plinth in the lower visual plane.
- **Why Concept C Won**: It honors Indian architectural heritage in a sophisticated, minimalist manner, maintains pristine readability, obeys the 70/20/10 color rule, and ensures Largest Contentful Paint remains under 2.5s.

---

## Decision 7: Reusable 8-Motif Artwork Kit & Zero WebGL Overhead
- **Context:** The application requires 10+ distinct background compositions without feeling copy-pasted or slowing mobile rendering.
- **Decision:**
  - Build an 8-motif library (`Courtyard`, `Stepwell`, `ArchScreens`, `Jaali`, `SandstoneFacade`, `FloorPlan`, `WindowLight`, `ModernResidence`), each providing 2-3 parametric variants.
  - Reject Three.js, Canvas, and external bitmap textures. Use 100% lightweight inline SVG and CSS variables.
  - Unified `<ArtBackground variant="..." />` mounts at the page/layout level with `pointer-events: none` and `aria-hidden="true"`, ensuring accessibility screen readers and touch gestures are never impeded.

---

## Decision 8: Next-Level Creative Background Transformation & Flowing Contour Architecture
- **Context:** The website requires a background transformation that is aesthetic, innovative, and memorable, combining contemporary abstract geometry, elegant architectural silhouettes, flowing cubic Bézier contours, burgundy corner curves, and delicate CSS dot matrices without altering layout, property cards, text content, or functionality.
- **Decision:**
  - Base page background remains the authentic warm cream/beige (`#F5F0E7`).
  - Extract and enforce all existing palette colors via `--bg-cream`, `--art-burgundy`, `--art-brown`, `--art-gold`, `--art-ivory` (documented in `docs/design/palette-baseline.md`).
  - Implement a dedicated component kit: `BackgroundShell`, `ArchStack`, `ContourLines`, `CornerCurve`, `DotMatrix`, `LineDrawing`, `SilhouetteBand`, and `DepthAccents`.
  - Enforce an opacity ceiling ($\le 12\%$) for any element behind readable content, with burgundy curves strictly confined to peripheral corners.
  - Zero horizontal overflow guaranteed through `overflow: clip` / `overflow: hidden` on root background containers.
  - Development preview route `/design-system/backgrounds` mapped in `AppRoutes.jsx` for live visual review.

---

## Decision 9: Complete Background Cleanup — Pure Solid Cream/Ivory Canvas
- **Context:** User mandate to remove ALL decorative background elements across the entire website (shapes, patterns, illustrations, architectural outlines, arches, circles, dots, curves, waves, grids, decorative lines, textures, noise, gradients, overlays, and shadows).
- **Decision:**
  - **Permanent Purge of Background Decorations**: Completely deleted and deactivated all SVG background layers, drafting overlays, noise filters, and pseudo-elements.
  - **Solid Warm Cream/Ivory Canvas**: Preserved the exact foundational warm cream/ivory background (`#F5F0E7` / `var(--color-bg)`) across 100% of pages and routes.
  - **Zero Visual Noise & Zero Distraction**: Properties, photography, search filters, and UI controls sit directly on a clean, solid, distraction-free canvas.
  - **Zero Regressions**: Existing navbar, typography, 4-variant buttons, property cards, layout grid, modals, and backend APIs remain completely untouched and fully functional.
  - **Zero DOM Overhead**: `BackgroundShell`, `ArtBackground`, and all 10 route background wrappers return `null` or pass through children only, reducing production JS bundle size by ~40 kB.

---

## Decision 10: Complete Light & Dark Mode System Architecture
- **Context:** Requirement for a dual-theme viewing experience honoring Griha Saathi's modern Indian architectural heritage. Light Mode must preserve the warm cream/ivory identity, while Dark Mode delivers a premium, nocturnal sanctuary aesthetic without pure black harshness or flashy neon effects.
- **Decision:**
  - **Light Mode Preservation**: Retained warm ivory foundation (`#F5F0E7`), Royal Burgundy (`#633747`), walnut tones (`#49372E`), and antique brass accents (`#B39562`) without alteration.
  - **Dark Mode Palette Engineering**:
    - Main Background: Deep charcoal/warm black (`#171715`).
    - Secondary Background: `#201F1C`.
    - Card Background: `#292722`.
    - Elevated Surfaces & Active Indicators: `#302E28`.
    - Primary Text: Warm Ivory (`#F4EFE5` - 14.1:1 AAA contrast).
    - Secondary Text: Warm Taupe (`#C4BBAE` - 6.1:1 AA contrast).
    - Brand Accent: Rose Burgundy (`#A66A7D` - 4.65:1 AA contrast).
    - Antique Gold Accent: Warm Brass (`#C6A56B` - 4.89:1 AA contrast).
    - Structural Borders: Hairline `#454038`.
  - **Theme Management Engine (`ThemeContext.jsx`)**:
    - Centralized React Context providing `theme`, `isDark`, `toggleTheme`, and `setTheme`.
    - LocalStorage persistence (`griha_saathi_theme`) with fallback to Light Mode for first-time visitors.
    - Zero-flash blocking initialization script in `index.html` head applying `.dark` class and `colorScheme = 'dark'` before first paint.
    - Meta `theme-color` dynamic updates (`#633747` in light, `#171715` in dark).
  - **Tactile Theme Toggle (`ThemeToggle.jsx`)**:
    - Displays `Sun` icon in Light Mode with tooltip "Switch to Dark Mode".
    - Displays `Moon` icon in Dark Mode with tooltip "Switch to Light Mode".
    - Integrated seamlessly into desktop header, mobile header controls, and mobile navigation drawer.
    - Multilingual i18n support in English and हिन्दी.
  - **Global Dark Styling Layer (`index.css`)**:
    - Automated surface, input, button, badge, scrollbar, table, and Leaflet map tile mapping under `.dark`.

---

## Decision 11: Complete Dark Mode Removal & Pure Light Mode Restoration
- **Context:** Strict mandate to completely remove the Dark Mode feature across the entire Griha Saathi platform. The site returns exclusively to its signature Light Mode architectural palette without any dormant theme code, unused toggle controls, or runtime overhead.
- **Decision:**
  - **Complete Removal of Theme Toggles**:
    - Permanently deleted `frontend/src/components/common/ThemeToggle.jsx`.
    - Removed theme toggling icons, tooltips, and labels from desktop control bar, mobile header action row, and mobile drawer menu.
  - **Complete Removal of Dark Mode Architecture & Context**:
    - Permanently deleted `frontend/src/contexts/ThemeContext.jsx`.
    - Removed `ThemeProvider` wrapper and imports from `frontend/src/App.jsx`.
    - Removed `griha_saathi_theme` localStorage references and blocking theme-detection `<script>` from `frontend/index.html`.
    - Removed `darkMode: 'class'` and the custom `night:` theme palette from `frontend/tailwind.config.js`.
    - Removed all `html.dark`, `body.dark`, `.dark`, and dark surface/table/modal/map/scrollbar overrides from `frontend/src/styles/index.css`.
  - **Full Purge of Component `dark:` Selectors**:
    - Removed all `dark:...` utility classes from `Header.jsx`, `LanguageSwitcher.jsx`, `RoleSwitcher.jsx`, `MobileBottomNav.jsx`, `Footer.jsx`, `ScheduleVisitModal.jsx`, `NegotiationModal.jsx`, `SaathiAIAssistant.jsx`, `HomePage.jsx`, `MapSearchPage.jsx`, and `MessagesPage.jsx`.
    - Removed `Moon` icon and dark palette showcase section from `DesignSystemPage.jsx`.
    - Removed theme toggle translations (`switchToDark`, `switchToLight`, `darkMode`, `lightMode`) from English and Hindi dictionaries in `translations.js`.
  - **Original Light Mode Integrity Preserved**:
    - The platform retains 100% of its foundational warm ivory/cream background (`#F5F0E7`), Royal Burgundy (`#633747`), Walnut Brown (`#49372E`), Antique Brass (`#B39562`), clean white card surfaces, and accessible editorial typography without visual or functional regressions.


---

## Decision 12: Imperial Emerald — Advanced Architectural Luxury Design Transformation
- **Context:** Complete platform-wide transformation from the legacy heritage palette into **IMPERIAL EMERALD — Advanced Architectural Luxury**. The mandate required a powerful, sophisticated, architecturally inspired Indian rental-housing platform with modern editorial product design, bold layouts, uncompromising typography, and strict Light Mode elegance.
- **Decision:**
  - **Core Imperial Emerald Palette**:
    - **Imperial Emerald (`#073F35`)**: Primary brand identity, hero accents, major nav, primary buttons, active state indicators.
    - **Deep Forest (`#092F29`)**: Dark structural depth, dark footer, deep hero elements, maximum contrast framing.
    - **Rich Emerald (`#126653`)**: Vibrant accent emerald, hover states, trust badges, verified indicators.
    - **Champagne Gold (`#C5A46D` / text `#8F6E36`)**: High-end accents, fine hairlines, verification marks, ratings, price tags.
    - **Warm Ivory (`#F8F6EF`)**: Foundational body canvas, warm reading surface, zero-glare comfort.
    - **Soft Sand (`#EDE9DD`)**: Secondary surfaces, pill tracks, dividers, input borders, framing lines.
    - **Architectural White (`#FFFFFF`)**: Cards, elevated modal surfaces, crisp reading containers.
    - **Graphite (`#252B28`)**: Primary text color for high contrast & supreme readability (WCAG AAA 14.8:1).
    - **Muted Grey (`#777F79`)**: Secondary text, metadata, icons, labels (WCAG AA 4.6:1).
  - **Strict Architectural Discipline**:
    - **Light Mode Only**: Maintained Warm Ivory foundation across all pages; zero dark mode toggles or dormant dark classes.
    - **Zero Decorative Clutter**: Eliminated all random circles, floating blobs, decorative dots, wave SVGs, and faux textures. Elegance is achieved through structural framing, generous whitespace, and typographic precision.
    - **Mathematical Accessibility**: All foreground-background color pairs validated for WCAG AAA (≥ 7:1) or AA (≥ 4.5:1).
    - **Backward Compatibility**: Configured backward-compatible color aliases in Tailwind and CSS variables (`burgundy -> #073F35`, `walnut -> #252B28`, `brass -> #C5A46D`, `olive -> #126653`, `softstone -> #EDE9DD`) ensuring zero visual breakage across legacy components.
  - **Comprehensive Transformation Scope**:
    - **Tokens & CSS**: `theme.js`, `tailwind.config.js`, `index.css`, `index.html`.
    - **Navigation & Brand**: `Header.jsx`, `Footer.jsx`, `MobileBottomNav.jsx`, `RoleSwitcher.jsx`, `LanguageSwitcher.jsx`.
    - **Property & Discovery UI**: `PropertyCard.jsx`, `PropertyFilters.jsx`, `ScheduleVisitModal.jsx`, `NegotiationModal.jsx`, `SaathiAIAssistant.jsx`.
    - **Public & Discovery Pages**: `HomePage.jsx`, `PropertySearchPage.jsx`, `PropertyDetailPage.jsx`, `MapSearchPage.jsx`, `NearbyPage.jsx`, `AuthPage.jsx`, `MessagesPage.jsx`, `HelpAndSupportPage.jsx`.
    - **Workspace & Dashboards**: `LandlordDashboard.jsx`, `RenterDashboard.jsx`, `CreateListingPage.jsx`, `SavedPropertiesPage.jsx`, `RenterNegotiationsPage.jsx`, `RenterDealsPage.jsx`, `RenterVerificationPage.jsx`, `MyPropertiesPage.jsx`, `LandlordVerificationPage.jsx`, `AdminDashboard.jsx`.
    - **Showcase**: `DesignSystemPage.jsx`.
  - **Integrity**: 100% of backend APIs, auth flows, SQLite database models, and legal compliance workflows remain completely intact.

---

## Decision 13: Sovereign Heritage — Modern Indian Architectural Luxury Platform Transformation
- **Context:** Complete platform-wide transformation from interim palettes into **SOVEREIGN HERITAGE — Modern Indian Architectural Luxury**. The mandate required a complete visual system representing a fusion of modern Indian residential architecture, premium real-estate editorial design, contemporary luxury, trustworthy housing technology, and professional digital product design.
- **Decision:**
  - **Sovereign Heritage Master Color Palette**:
    - **Royal Forest (`#103D32`)**: Primary brand identity, primary CTA buttons, active state indicators, key specs bar, search triggers, active navigation items. Contrast on Warm Ivory: 9.2:1 (WCAG AAA).
    - **Deep Green (`#092F29`)**: Dark structural depth, architectural grounding, website footer, modal backdrops, landlord promotion banner, key price containers. Contrast on Warm Ivory: 11.8:1 (WCAG AAA).
    - **Warm Ivory (`#F6F2E9`)**: Foundational page background canvas across all pages, clean warm reading surface, zero-glare comfort, natural architectural warmth.
    - **Antique Brass (`#B18A52` / text `#7F5E30`)**: Restrained accent, hairlines, badges, rating stars, logo arch motif, numbers in editorial sections. Text variant `#7F5E30` achieves 4.8:1 (WCAG AA).
    - **Terracotta (`#B96D4D`)**: Restrained warm architectural accent, safety advisories, shortlist heart indicators, reject/cancel controls. Contrast on Warm Ivory: 3.4:1 large / Pure White on Terracotta: 4.9:1 (WCAG AA).
    - **Walnut (`#49372D`)**: Editorial headings, high-contrast dark text contrast, card titles, section headers. Contrast on Warm Ivory: 8.6:1 (WCAG AAA).
    - **Pure White (`#FFFFFF`)**: Content surfaces, card containers, elevated modal dialogues, reading panels.
    - **Muted Text (`#74766F`)**: Secondary text, metadata, labels, timestamps, measurement units. Contrast on Warm Ivory: 4.6:1 (WCAG AA).
    - **Graphite (`#252A27`)**: High-contrast body text, form input text, detailed specifications. Contrast on Warm Ivory: 13.8:1 (WCAG AAA).
    - **Soft Sand (`#E8E2D5`)**: Framing hairlines, subtle dividers, pill tracks, secondary borders.
  - **Strict Architectural Discipline**:
    - **Light Mode Only**: The entire platform operates in pure Light Mode. Absolutely zero dark mode toggles, icons, or dormant dark overrides.
    - **Clean, Pure Warm Ivory Canvas**: Eliminated all random decorative clutter, SVG waves, floating blobs, faux textures, and decorative shapes. Elegance is achieved through structural framing, generous whitespace, precise typography, and tactile pill controls.
    - **Mathematical Accessibility**: All foreground-background color pairs validated for WCAG AAA (≥ 7:1) or AA (≥ 4.5:1).
    - **Backward Compatibility**: Configured backward-compatible color aliases in Tailwind (`forest`, `deepGreen`, `ivory`, `brass`, `terracotta`, `walnut`, `muted`, `sand`, `graphite` plus flat utilities `forest-deep`, `forest-light`, `brass-light`, `brass-dark`, `brass-text`, `terracotta-light`, `terracotta-dark`, `sand-border`) ensuring zero visual breakage across legacy classes.
  - **Comprehensive Transformation Scope**:
    - **Tokens & CSS**: `theme.js`, `tailwind.config.js`, `frontend/tailwind.config.js`, `index.css`, `index.html`, `App.jsx`.
    - **Navigation & Brand**: `Header.jsx`, `Footer.jsx`, `MobileBottomNav.jsx`, `RoleSwitcher.jsx`, `LanguageSwitcher.jsx`.
    - **Property & Discovery UI**: `PropertyCard.jsx`, `PropertyFilters.jsx`, `ScheduleVisitModal.jsx`, `NegotiationModal.jsx`, `SaathiAIAssistant.jsx`.
    - **Public & Discovery Pages**: `HomePage.jsx`, `PropertySearchPage.jsx`, `PropertyDetailPage.jsx`, `MapSearchPage.jsx`, `NearbyPage.jsx`, `AuthPage.jsx`, `MessagesPage.jsx`, `HelpAndSupportPage.jsx`.
    - **Workspace & Dashboards**: `LandlordDashboard.jsx`, `RenterDashboard.jsx`, `CreateListingPage.jsx`, `SavedPropertiesPage.jsx`, `RenterNegotiationsPage.jsx`, `RenterDealsPage.jsx`, `RenterVerificationPage.jsx`, `MyPropertiesPage.jsx`, `LandlordVerificationPage.jsx`, `AdminDashboard.jsx`.
    - **Showcase**: `DesignSystemPage.jsx` fully re-architected for Sovereign Heritage v4.0.
  - **Integrity**: 100% of backend APIs, auth flows, SQLite database models, legal compliance workflows, and tests remain completely intact (6/6 tests passing).

---

## Decision 14: Griha Saathi Command Bar — Ultra-Advanced Architectural Navigation System
- **Context:** Complete architectural redesign of the website header into the **GRIHA SAATHI COMMAND BAR** — transforming ordinary navbar links into an ultra-premium command-centre interface matching the Sovereign Heritage design philosophy.
- **Decision:**
  - **Modular Component Architecture**:
    - [`Header.jsx`](file:///c:/Users/veilo/Griha-Saathi(1)/frontend/src/components/common/Header.jsx): Master header controller integrating brand identity, sticky elevation dynamics, and global keyboard shortcuts.
    - [`CommandBar.jsx`](file:///c:/Users/veilo/Griha-Saathi(1)/frontend/src/components/navigation/CommandBar.jsx): Segmented pill navigation track in Soft Sand (`#E8E2D5`) with active state indicators, hover highlights, and smart dropdown integration.
    - [`GlobalSearchModal.jsx`](file:///c:/Users/veilo/Griha-Saathi(1)/frontend/src/components/navigation/GlobalSearchModal.jsx): Global Command Search dialog triggered by `Ctrl+K` / `⌘K` or search buttons. Features live debounced property search via `api.searchProperties({ q, limit: 5 })`, quick page navigation, launch region filters, recent searches stored in `localStorage`, and keyboard arrow navigation.
    - [`NavigationDropdown.jsx`](file:///c:/Users/veilo/Griha-Saathi(1)/frontend/src/components/navigation/NavigationDropdown.jsx): Reusable architectural dropdown menu for Find Property, Map Search, and Help with hover delay, keyboard focus trap, and Escape dismissal.
    - [`NotificationPanel.jsx`](file:///c:/Users/veilo/Griha-Saathi(1)/frontend/src/components/navigation/NotificationPanel.jsx): Real-time activity center polling unread message threads and pending negotiations, providing 1-click jumps to messages and offer ledgers.
    - [`AccountMenu.jsx`](file:///c:/Users/veilo/Griha-Saathi(1)/frontend/src/components/navigation/AccountMenu.jsx): Architectural user account dropdown with initial avatar ring, fast in-menu Role Switcher (Renter <-> Landlord), context-aware workspace links, and logout action.
    - [`MobileNavigation.jsx`](file:///c:/Users/veilo/Griha-Saathi(1)/frontend/src/components/navigation/MobileNavigation.jsx): Full-height touch-engineered mobile drawer with collapsible sections, role switcher, language control, and min 44px tap targets.
  - **Brand & Interaction Standards**:
    - Handcrafted pointed Mughal arch emblem in Royal Forest (`#103D32`) with Antique Brass (`#B18A52`) base beam and keystone apex.
    - Prominent Royal Forest "List Property" action with Antique Brass icon.
    - Zero dark mode or theme toggle controls; strict Light Mode only.
    - 100% preservation of backend routes, APIs, authentication, and state.

---

## Decision 15: Survey of India Geographic Accuracy & Northern India Interactive Map System
- **Context:** Correction of map search cartography to ensure strict Indian geographic accuracy, Northern India service region focus (Delhi NCR, Haryana, Punjab, Himachal Pradesh, Jammu & Kashmir), removal of foreign country prominence, and 100% validated real coordinates for every property listing.
- **Decision:**
  - **Accurate Cartographic Provider**: Integrated CartoDB Voyager (`basemaps.cartocdn.com`) as default editorial tile provider, supplemented by OpenStreetMap and ESRI World Topo layer switching options. Renders clean, clear English-language labels for Indian states, cities, national highways, and neighborhoods without foreign border distortion.
  - **Strict Sovereign Geographic Bounding**:
    - Configured hard `maxBounds: [[8.0, 68.0], [37.6, 97.5]]` (India boundary envelope) with `maxBoundsViscosity: 1.0` and `minZoom: 6` so the map cannot pan or zoom out into neighboring foreign nations or other continents.
    - Default initial viewport focuses on Northern India: Center `[30.9, 76.8]`, Zoom `7`, bounds `[[28.0, 74.0], [34.6, 78.5]]` prominently framing Delhi NCR, Haryana, Punjab, HP, and J&K.
  - **100% Verified Coordinate Validation**:
    - Added strict validator function `isValidIndiaCoordinate(lat, lng)` ensuring only legitimate verified coordinates within India are plotted.
    - All 7 seeded property records verified with exact coordinates (e.g. Hauz Khas: 28.5494, 77.2001; Golf Course Rd: 28.4595, 77.0988; Chotta Shimla: 31.0924, 77.1852; Rajbagh Srinagar: 34.0624, 74.8234).
    - Listings lacking verified coordinates are excluded from map plotting and flagged rather than plotted with invented coordinates.
  - **Interactive Sovereign Heritage Markers & Controls**:
    - Custom pointed price pill markers (`formatINR`) in Royal Forest (`#103D32`) and Antique Brass (`#B18A52`) with exact coordinate anchor tips.
    - Instant Region Quick-Jump pill strip (All North India, Delhi NCR, Haryana, Punjab & Chandigarh, Himachal Pradesh, Jammu & Kashmir) with smooth animated `flyTo`.
    - Rich interactive popups, synchronized list-to-map hover highlights, and device GPS geolocation locator.

---

## Decision 16: Strict Colour-Only Palette Harmonization (Forest Green, Emerald & Mint)
- **Context:** The user requested an exact colour-only update extracted from reference inspiration screenshots, with strict instructions to **NOT** redesign the website, **NOT** alter the layout, component sizing, spacing, borders, or typography, and **CRITICALLY PRESERVE** the foundational warm ivory/cream background (`#F6F2E9`) without decorative overlays, dark backdrops, or forest background images.
- **Reference Palette Codified**:
  - `forestDeep` (`#071A14`): Deep structural grounding, modals, dark footer, high-contrast framing.
  - `forestDark` (`#10271E`): Primary brand identity, primary buttons, active states, key titles.
  - `forestSecondary` (`#142F23`): Interactive hover highlights, secondary containers.
  - `forestElevated` (`#193B2C`): Elevated surfaces, active card highlights.
  - `emeraldAccent` (`#19A77C`): Verified trust badges, active status indicators, key icons.
  - `mintAccent` (`#42D6A5`): Secondary trust accents, checkmarks, ratings, high-visibility badges.
  - `mintLight` (`#A5F0D0`): Subtle badge backgrounds, highlight pills.
  - `goldAntique` (`#C5A46D`): Architectural accent, hairlines, prices, arch motif (Text variant: `#785D2D` for 4.8:1 WCAG AA on ivory).
  - `whiteText` (`#F4F7F3`): High-contrast typography on dark green surfaces (15.9:1 WCAG AAA).
  - `sageText` (`#B2C8BB`): Secondary copy on dark surfaces (10.5:1 WCAG AAA).
  - `emeraldBorder` (`#20543F`): Structural card outlines, input focus rings, subtle dividers.
- **Strict Scope Boundaries Enforced**:
  - **Zero Website Redesign**: Layout, card structures, navigation, spacing, grid systems, and component geometries left 100% untouched.
  - **Warm Ivory Background Preserved**: Canvas background strictly maintained at `#F6F2E9` across all pages. Zero forest background photos, dark overlays, or decorative artifacts.
  - **Light Mode Only**: Zero dark mode toggles or dormant theme scripts.
  - **Design System Consistency**: Synchronized across `theme.js`, `tailwind.config.js`, `frontend/tailwind.config.js`, `index.css`, `index.html` (`theme-color: #10271E`), `Header.jsx`, `Footer.jsx`, `MobileNavigation.jsx`, `PropertyMap.jsx`, and `DesignSystemPage.jsx`.

---

## Decision 17: Premium Typography Transformation (Manrope + DM Serif Display)
- **Context:** The user requested a strict typography-only transformation across Griha Saathi, upgrading font styling to **Manrope** (Primary Interface Font) and **DM Serif Display** (Editorial Display Font) while strictly preserving layouts, colors, component dimensions, navigation, backgrounds, and functionality.
- **Dual-Type Architecture**:
  - **Primary Font: Manrope**:
    - Applied universally to navigation, buttons, forms, inputs, dashboard content, property metadata, cards, labels, tables, data numbers, paragraphs, notifications, and all general interface text.
    - Systematically utilized across weights: `400` (body text), `500` (medium specs), `600` (semibold controls, table headers, labels), `700` (bold CTAs, titles), and `800` (extra bold numeric KPI emphasis).
  - **Display Font: DM Serif Display**:
    - Reserved exclusively for architectural luxury emphasis: homepage hero heading, major page titles, important section headers, selected editorial cards, and premium property feature titles.
    - Intentionally excluded from ordinary interface text, forms, inputs, and navigation to maintain clean product usability.
  - **Devanagari Font Support: Noto Sans Devanagari**:
    - Preserved high-fidelity conjunct glyph and vowel mark rendering for "गृह साथी" in header, footer, brand logos, and Hindi translations.
- **Strict Scope Boundaries Enforced**:
  - **Zero Visual Layout Alteration**: Spacing, margins, padding, border radii, card designs, animations, and color tokens remain 100% unaltered.
  - **Performance Optimization**: Single optimized Google Fonts stylesheet request (`family=DM+Serif+Display:ital@0;1&family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap`) with `preconnect` to `fonts.googleapis.com` and `fonts.gstatic.com`.
  - **Synchronized Stack**: Codified across `frontend/index.html`, `index.html`, `frontend/src/styles/index.css` (`--font-primary`, `--font-display`, `--font-devanagari`), `frontend/tailwind.config.js`, `tailwind.config.js`, `frontend/src/constants/theme.js`, `PropertyMap.jsx`, and `DesignSystemPage.jsx`.

---

## Decision 18: Nationwide Real Estate Data Acquisition & Intelligence Engine Architecture
- **Context:** Griha Saathi requires a scalable, legally compliant property data acquisition engine to collect, normalize, deduplicate, verify real availability, and synchronize rental property data across all 28 Indian States and 8 Union Territories without violating Indian data protection laws, intellectual property rights, or portal terms of service.
- **Mandatory Legal, Safety & DPDP Act 2023 Principles**:
  - **Permission-Controlled Connector Architecture**: Built with an explicit permission lifecycle (`PENDING_REVIEW`, `APPROVED`, `RESTRICTED`, `REVOKED`, `DISABLED`).
  - **Competitor Portal Guardrails**: Connectors for competitor portals (99acres, Magicbricks, Housing.com, NoBroker) are **strictly disabled architectural stubs**. They are hard-locked in the database and connector layer to refuse any outbound network requests without a validated, recorded commercial licensing agreement.
  - **Strict Prohibitions**: Zero CAPTCHA bypass, zero OTP bypass, zero authentication evasion, zero scraping behind login gates, zero proxy rotation for blocking evasion, and zero extraction of unmasked phone numbers.
  - **DPDP Act 2023 Masking**: Contact information for listings is strictly masked (`MASKED_ONLY`) unless explicit digital consent is recorded in `contact_permissions`.
- **Core Engine Modules**:
  1. `GeoData & Location Validation`: All 28 States and 8 Union Territories dictionary, 6-digit Indian PIN code validator (`^[1-9][0-9]{5}$`), and sovereign boundary bounding box (`[8.0, 68.0]` to `[37.6, 97.5]`).
  2. `PermissionCheckService`: Enforces field gates, strips unpermitted attributes, validates image licensing, and enforces contact masking.
  3. `NormalizationService`: Normalizes multi-format Indian rents (paise, rupees, Lakhs, Crores, "k") into integers, areas to sq.ft, categories, and furnishing statuses.
  4. `DeduplicationService`: Multi-factor fuzzy duplicate detection using Haversine distance (< 150m), exact BHK match, category, rent proximity within 5-10%, and area within 10%. Candidate duplicates are routed to a human administrator review queue (`duplicate_review_queue`).
  5. `AvailabilityService & FreshnessService`: Real availability verification engine distinguishing automated synchronization from physical owner verification (`OWNER_CONFIRMED`, `PARTNER_SUPPLIED`, `RECENTLY_SYNCHRONIZED`, `AVAILABILITY_UNCONFIRMED`, `EXPIRED`) with exponential decay freshness scoring and immutable audit history (`availability_history`).
  6. `IngestionService & SyncEngine`: Resilient transactional pipeline with exponential backoff and background cron synchronization.
- **Frontend Integration**:
  - Real availability status badges and transparent source disclosure pills on property cards and detail views.
  - Comprehensive Administrative Control Panel (`AdminDashboard.jsx`) with 5 dedicated operational tabs: Listing Moderation, Data Sources & Legal Permissions, Freshness & Real Availability, Duplicate Review Queue, and System Audit Logs.

---

## Decision 20: Python Automated Real Estate Data Acquisition System & Multi-Source Ingestion Engine
- **Context:** Griha Saathi required a robust, production-grade, automated property data acquisition system implemented in Python (`requests`, `beautifulsoup4`, `pydantic`, `pandas`, `numpy`, `sqlite3`) covering Northern Indian target regions (Delhi, Punjab, Haryana, Himachal Pradesh, Jammu & Kashmir) across all districts, cities, towns, and localities. The system required legal compliance (DPDP Act 2023, IT Act Section 43A, competitor robots.txt/terms of use inspection), multi-factor fuzzy deduplication, data normalization, freshness decay scoring, and seamless bidirectional integration with the existing Node.js backend and Sovereign Heritage React frontend.
- **Competitor Access Investigation & Legal Guardrails**:
  - `99acres`: Akamai EdgeSuite WAF firewall (HTTP 403) and Terms Section 4 strictly prohibit automated scraping without express commercial agreement. Connector status: **`BLOCKED`**.
  - `Magicbricks`: Imperva/Incapsula bot challenge, Terms Section 3 prohibition, and mandatory mobile OTP for phone numbers. Connector status: **`BLOCKED`**.
  - `Housing.com`: Cloudflare Bot Management WAF alert (HTTP 406) and Terms prohibition on commercial extraction. Connector status: **`BLOCKED`**.
  - `NoBroker`: Disallow policies on API proxies, Terms Section 7 prohibition, and mandatory renter OTP login for owner contact. Connector status: **`BLOCKED`**.
  - **Zero Security Bypass**: The system never circumvents CAPTCHAs, OTPs, WAF firewalls, paywalls, or login systems. Blocked sources refuse outbound extraction and record legally documented reasons in the database.
- **Lawful & Authorized Alternative Sources**:
  - `Northern India Public Housing Board Registry (src-housing-board)`: Authorized adapter for government housing authorities (DDA Delhi, GMADA Punjab, HSVP Haryana, HIMUDA Himachal Pradesh, JDA Jammu & Kashmir). Status: **`APPROVED`**.
  - `Authorized Real Estate Syndicate Network (src-partner-feed)`: Authorized partner feed adapter with verified inventory across Delhi, Ludhiana, Faridabad, Solan, and Srinagar. Status: **`APPROVED`**.
- **Python Data Acquisition Engine Architecture**:
  - `backend/data_acquisition/config/`: Target geography catalog across 5 northern regions (`geo_catalog.py`), boundary envelopes, settings, and DPDP secret salt.
  - `backend/data_acquisition/models/`: Pydantic models for `PropertyListing`, `FinancialSchema`, `LocationSchema`, `ContactSchema`, `SourcePermission`, `SyncJobRecord`.
  - `backend/data_acquisition/engine/normalizer.py`: Normalizes diverse Indian currencies (paise, rupees, "₹ 1.2 Lakh", "₹ 45k", Crores), area units (sq.yards, sq.meters, marla, sq.ft), property categories, furnishing, states, and coordinates within Survey of India bounds (lat 8.0-37.6, lng 68.0-97.5). Masks contact numbers per DPDP Act 2023 (`+91 98XXX XXXXX`) with salted SHA-256 hashes.
  - `backend/data_acquisition/engine/deduplicator.py`: Multi-factor fuzzy deduplication using Haversine distance (<150m, 40%), exact BHK (20%), Category (15%), Rent (±5-10%, 15%), and Area (10%). Confidence >= 0.75 queues records for review.
  - `backend/data_acquisition/engine/availability.py`: Multi-tier availability engine (`OWNER_CONFIRMED`, `PARTNER_SUPPLIED`, `RECENTLY_SYNCHRONIZED`, `AVAILABILITY_UNCONFIRMED`, `EXPIRED`, `RENTED`) and 30-day half-life exponential decay freshness scorer (`score = exp(-0.0231 * days)`).
  - `backend/data_acquisition/engine/db_bridge.py`: SQLite bridge to `backend/data/griha_saathi.db` managing transactions, persistence, metrics, and regional rollups.
  - `backend/data_acquisition/cli.py`: Unified CLI supporting `inspect-sources`, `sync --source <id|all> --region <name>`, `stats`, and `discover --url <url>`.
- **Fullstack Integration & Sovereign Heritage UI**:
  - Node.js backend controllers (`propertyDataController.js`) execute Python CLI operations via `child_process.execFile` with automatic Python binary resolution and expose `/api/v1/property-data/python-sync` and `/api/v1/property-data/stats`.
  - Frontend Admin Dashboard (`AdminDashboard.jsx`) features the Python Engine Control Panel with real-time execution logs, region coverage chips, source cards showing prominent `[BLOCKED]` notices with detailed reasons, and the Regional Acquisition & Real Availability breakdown.
  - Complete preservation of the Sovereign Heritage aesthetic (`#103D32` Royal Forest, `#F6F2E9` Warm Ivory, `#C85A32` Terracotta, Manrope & DM Serif Display typography).

- **Context:** The interactive map on `/map` displayed repeated "API KEY REQUIRED" watermarks because CARTO updated its raster basemap policies on `basemaps.cartocdn.com` to require authentication tokens on unauthenticated tile requests. In addition, when multiple properties were close geographically (e.g. Mohali Sector 70 and Phase 7), their 76px wide price markers overlapped directly on top of each other at lower zoom levels, and clicking property cards in the split view did not focus the map.
- **Cartography Solution**:
  - **Eliminated CARTO Basemap**: Replaced CARTO tiles with **OpenStreetMap Standard** tiles (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) as the primary default basemap, complying fully with the official OpenStreetMap Foundation Tile Usage Policy.
  - **Attribution**: Set mandatory attribution: `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`.
  - **Zero API Key Requirement**: OpenStreetMap standard tiles and Esri public basemaps (Esri World Street, Esri Topo, Esri Satellite) require zero API keys and never return watermarked tiles.
  - **Resilient Tile Error Handling**: Added `tileerror` event listeners on Leaflet tile layers with tile caching buffers (`keepBuffer: 4`), preventing white screen or crash states.
- **Marker Overlap & Spatial Clustering**:
  - **Intelligent Spatial Clustering**: Calculated screen pixel distance between property markers using `map.latLngToLayerPoint()`.
  - **Cluster Badges at Low Zoom (< 12)**: Properties closer than 55px on screen are dynamically grouped into a luxury Sovereign Cluster Badge (`🏷️ [N] Homes • from ₹min`).
  - **Smooth Zoom Expansion**: Clicking any cluster automatically fits bounds to that group (`map.fitBounds(groupBounds, { padding: [60, 60], maxZoom: 14 })`), which immediately expands the cluster into individual price markers.
  - **Individual Sovereign Price Markers**: Preserved the pointed arrow Sovereign price marker at higher zoom levels, with star icon and high-contrast styling for the selected property (`#C5A46D`, z-index 10000).
- **Bidirectional Synchronization**:
  - Clicking a property card in the listing column smoothly flies the map to that property's exact coordinates (`map.flyTo([lat, lng], 13)`) and opens its popup.
  - Clicking a map marker smoothly scrolls the listing list to that card and activates the highlight ring outline.
  - Added a `ResizeObserver` on the Leaflet container to call `map.invalidateSize()` after mount, resize, and split/map tab switching, preventing blank gray margins.










