# Griha Saathi — Implementation Plan: Next-Generation UI/UX Transformation

**Date:** 21 November 2026  
**Status:** In Execution  
**Goal:** Deliver BOLD ARCHITECTURAL 3D × CONTEMPORARY LUXURY × ADVANCED TECHNOLOGY × INTELLIGENT SIMPLICITY across the entire Griha Saathi ecosystem without breaking existing backend APIs, database schemas, or authentication flows.

---

## Phase 0: Baseline & Architectural Foundation (Completed)
- [x] Complete codebase & route audit documented in `docs/design/baseline.md`.
- [x] Define the 10 distinct category background compositions in `docs/design/backgrounds.md`.
- [x] Document technical assumptions for lightweight SVG 3D and Saathi AI grounding in `docs/design/assumptions.md`.
- [x] Establish WCAG 2.2 AA contrast matrix in `docs/design/colour-contrast.md`.

---

## Phase 1: Global Design System & Architectural 3D Visual Language
- [ ] Add extended color tokens to `tailwind.config.js` and `frontend/src/styles/index.css`:
  - `--color-brand`: `#633747` (Burgundy)
  - `--color-brand-hover`: `#502A38`
  - `--color-ivory`: `#F5F0E7` (Architectural Ivory)
  - `--color-sandstone`: `#D9C7A8` (Sandstone)
  - `--color-champagne`: `#EBDDBF` (Champagne)
  - `--color-taupe`: `#8B7D6B` (Taupe)
  - `--color-text-strong`: `#3A2E28` (Deep Walnut)
  - `--color-text`: `#292B29` (Charcoal)
  - `--color-surface`: `#FFFFFF` (White)
- [ ] Build reusable Architectural Kit in `frontend/src/components/architectural/`:
  - `ArchElement.jsx`
  - `ColumnElement.jsx`
  - `SteppedFacadeElement.jsx`
  - `NicheElement.jsx`
  - `ScreenElement.jsx`
  - `PlinthElement.jsx`
- [ ] Construct the 10 distinct architectural 3D background compositions in `frontend/src/components/architectural/`:
  - `HomepageHeroBackground.jsx` (Strong)
  - `AuthBackground.jsx` (Strong)
  - `DiscoveryBackground.jsx` (Light)
  - `DetailBackground.jsx` (Minimal)
  - `RenterDashboardBackground.jsx` (Light)
  - `LandlordDashboardBackground.jsx` (Light)
  - `MessagingBackground.jsx` (Minimal)
  - `TrustVerificationBackground.jsx` (Light)
  - `SaathiAIBackground.jsx` (Light)
  - `HelpBackground.jsx` (Minimal)
  - `index.js` export barrel.
- [ ] Update `/design-system` (`DesignSystemPage.jsx`) to showcase tokens, 3D kit, button system, and background compositions.

---

## Phase 2: Navigation, Homepage & Responsive Layouts
- [ ] Update `Header.jsx`:
  - Maintain 5 primary links (Home, Find Property, Map Search, List Property/Dashboard, Help).
  - Clean sticky behavior with architectural branding accents.
  - Accessible drawer on mobile with language switcher and auth entry.
- [ ] Update `HomePage.jsx`:
  - Mount `HomepageHeroBackground` behind clean foreground surface.
  - Hero headline: *"Find a rental home, connect directly with landlords and agree terms, all in one place"*.
  - Autocomplete location input, budget, property type, and single "Search" button.
  - Dual entry points: "Find a home" and "List your property".
  - Real API featured properties with clean empty state.
  - Verified region tiles and category shortcuts.
  - 4-step "How Griha Saathi works" and landlord CTA band.
  - Mobile above-the-fold optimization (visible on 375×667 without scrolling).

---

## Phase 3: Property Discovery, Search, Maps & Property Details
- [ ] Update `PropertySearchPage.jsx` & `PropertyFilters.jsx`:
  - Mount `DiscoveryBackground` behind search filter bar.
  - Filter chips with one-click clear, live count, sort order, and URL sync.
  - Interactive property card with photo carousel, tabular rent, key amenities, and verification badge.
  - Property comparison modal (2-3 properties side by side, stacked on mobile).
- [ ] Update `MapSearchPage.jsx`:
  - Muted warm Leaflet base map with Burgundy price pills turning Brass when selected.
  - "Search this area" trigger on pan/zoom without unnecessary reload.
  - Approximate 350m privacy circle for public pins.
  - Synced list and map selection.
- [ ] Update `PropertyDetailPage.jsx`:
  - Mount `DetailBackground` in header.
  - Key facts summary block, image gallery lightbox, sticky offer/contact card, report listing modal.

---

## Phase 4: Renter & Landlord Dashboards
- [ ] Update `RenterDashboard.jsx`:
  - Mount `RenterDashboardBackground`.
  - Action-first "what needs attention" card (pending offers, active chats).
  - Compact search bar, saved properties comparison shortcut, activity timeline.
- [ ] Update `LandlordDashboard.jsx`:
  - Mount `LandlordDashboardBackground` (deeper taupe & burgundy facade).
  - Action-first overview ("X enquiries waiting", listing health).
  - Quick-launch to 8-step listing wizard (`CreateListingPage.jsx`).
  - Listing management table/cards with status controls (active, paused, draft).

---

## Phase 5: Connections, Messaging, Negotiations & Rental Workflows
- [ ] Update `MessagesPage.jsx`:
  - Mount `MessagingBackground` in header.
  - Two-pane desktop / stacked mobile layout.
  - Burgundy-tinted own bubbles, safety fraud advisories, property context bar.
- [ ] Update `RenterNegotiationsPage.jsx` & `LandlordNegotiationsPage.jsx`:
  - Offer & counteroffer cards with structured rent, deposit, and move-in terms.
  - "Whose turn" indicator and expiry timers.
- [ ] Update `RenterDealsPage.jsx` & `LandlordDealsPage.jsx`:
  - Deal progression step tracker and legal draft agreement preview.

---

## Phase 6: Saathi AI, Trust & Verification Interfaces
- [ ] Implement `SaathiAIAssistant.jsx`:
  - Floating button (bottom-right, clear of `MobileBottomNav`).
  - Slide-out side panel (desktop) / full-height sheet (mobile).
  - Backed by `SaathiAIBackground` (architectural niche/alcove).
  - Grounded property discovery using `api.searchProperties`.
  - Platform navigation assistance with action buttons.
  - Checklist generator for landlord questions.
  - Transparent AI disclaimers and empty/loading/error states.
  - Mounted globally in `App.jsx`.
- [ ] Update `RenterVerificationPage.jsx` & `LandlordVerificationPage.jsx`:
  - Mount `TrustVerificationBackground`.
  - Honest status badges ("Email verified", "Phone verified", "Identity check completed", "Police verification: not started / submitted / verified").
  - DPDP Act 2023 consent step and masked Aadhaar privacy notices.

---

## Phase 7: Accessibility, Performance & Final Verification
- [ ] WCAG 2.2 AA contrast audit across all background compositions.
- [ ] Responsive viewport checks (1920×1080 down to 320×568).
- [ ] Run backend test suite (`npm run test`) — 100% pass required.
- [ ] Run frontend production build (`npm --prefix frontend run build`) — 0 errors required.
- [ ] Update `docs/design/test-report.md`.

