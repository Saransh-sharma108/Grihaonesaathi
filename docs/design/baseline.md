# Griha Saathi — Frontend & Design Baseline (Phase 1)

**Audit Date:** 21 November 2026  
**Auditor:** Principal Software Architect & UI/UX Director  
**Commit Baseline:** Master branch (Vite + React 18, Express 4.19, Better-SQLite3)

---

## 1. Application Inventory & Routes

The application has 18 existing functional routes preserved under `frontend/src/routes/AppRoutes.jsx`:

| Route Path | Page Component | Access Level | Description |
|---|---|---|---|
| `/` | `HomePage` | Public | Landing page with hero search, regions, categories, featured listings |
| `/properties` | `PropertySearchPage` | Public | Filterable listings catalog with live query parameters |
| `/properties/:id` | `PropertyDetailPage` | Public | Individual listing details, amenities, landlord summary, schedule visit |
| `/map` | `MapSearchPage` | Public | Leaflet interactive map search with synced property cards |
| `/nearby` | `NearbyPage` | Public | Geolocation-driven radius search with permissions prompt |
| `/login`, `/register` | `AuthPage` | Public | JWT auth, role selection (Renter/Landlord), Google OAuth entry |
| `/help` | `HelpAndSupportPage` | Public | Safety guidelines, police verification guidance, tenant FAQs |
| `/renter/dashboard` | `RenterDashboard` | Protected (Renter) | Discovery hub, saved homes, pending offers, recent chats |
| `/renter/saved` | `SavedPropertiesPage` | Protected (Renter) | Bookmarked homes with side-by-side comparison |
| `/renter/negotiations` | `RenterNegotiationsPage` | Protected (Renter) | Active rental offers, counteroffers, status timeline |
| `/renter/deals` | `RenterDealsPage` | Protected (Renter) | Executed/pending rental agreements, stamp duty guides |
| `/renter/verification` | `RenterVerificationPage` | Protected (Renter) | DPDP-compliant tenant consent, document upload |
| `/landlord/dashboard` | `LandlordDashboard` | Protected (Landlord) | Action-first landlord portal, enquiries, conversion metrics |
| `/landlord/properties` | `MyPropertiesPage` | Protected (Landlord) | Listing inventory, pause/active toggles, edit shortcuts |
| `/landlord/create-listing`| `CreateListingPage` | Protected (Landlord) | 8-stage listing creation wizard with autosaved draft |
| `/landlord/verification` | `LandlordVerificationPage`| Protected (Landlord) | Tenant verification workflow, submission audit trail |
| `/messages` | `MessagesPage` | Protected (Both) | Real-time Socket.IO chat, rental offer integration |
| `/admin` | `AdminDashboard` | Protected (Admin) | Platform moderation, audit logs, safety controls |

---

## 2. API Contract Baseline

All endpoints are hosted at `/api/v1` and strictly maintained:
- `GET /health` — System status
- `GET /api/v1/regions` — Supported states & structured cities (Delhi, Haryana, HP, J&K, Punjab)
- `GET /api/v1/properties/search` — Property query engine (state, city, budget, bedrooms, furnishing)
- `GET /api/v1/properties/:id` — Property detail
- `POST /api/v1/properties` — Landlord listing creation
- `POST /api/v1/auth/login`, `register`, `me` — Authentication
- `GET /api/v1/negotiations` & `POST /api/v1/negotiations/offer` — Rental negotiations
- `GET /api/v1/messages` & Socket.IO events — Real-time messaging
- `POST /api/v1/verifications` — Police verification assistance

---

## 3. Issues Identified in Legacy UI to be Solved

1. **Brand Identity**: Previous theme used Forest Green (`#173D32`) and Gold (`#C6A66B`). Needed transformation to the distinctive **Modern Indian Heritage** system: Royal Burgundy (`#633747`), Ivory Silk (`#F5F0E7`), Antique Brass (`#B39562`), Forest Olive (`#465747`), Walnut (`#49372E`).
2. **Heritage Motifs**: Absence of authentic architectural cues. Needs subtle jali geometric background pattern (4-8% opacity) and refined arch frames (`mask-arch` / `arch-card`).
3. **Contrast Flaws**: Antique Brass on light ivory/white requires contrast-adjusted text token (`#7A6237` or `#6E562F`) to satisfy WCAG AA 4.5:1.
4. **Hero & Differentiation**: Hero requires exact headline: *"Find a Home That Feels Like Yours."* and supporting copy: *"Discover beautiful rental spaces, connect with landlords and find your next home with confidence."*
5. **Mobile Responsiveness**: Sticky header drawer, 44px min touch targets, tabular numerals in rent tags, and draggable mobile bottom sheets on maps.
6. **No Breaking Changes**: Backend, APIs, JWT auth, SQLite schema, and Socket.IO contracts remain 100% intact.

