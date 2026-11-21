# Griha Saathi — Implementation Plan & Phase Roadmap

## Project Vision & Quality Objectives
Griha Saathi is an Indian rental property discovery and management platform built with enterprise-level code quality, uncompromising security, strict DPDP Act 2023 compliance, Indian architectural heritage design aesthetics, and a cohesive monorepo structure.

---

## Roadmap & Phase Progress

### PHASE 1 — Existing Project Inspection & Architecture Setup
- [x] Inspect existing workspace (confirmed empty workspace; initialized Git repository).
- [x] Create `.gitignore` for node, builds, environment secrets, and databases.
- [x] Create `docs/architecture/assumptions.md` with explicit legal, environment, and external service assumptions.
- [x] Establish monorepo structure with `frontend/`, `backend/`, `database/`, `docs/`, and `scripts/`.
- [x] Root `package.json` with scripts to run frontend, backend, and full suite concurrently.

### PHASE 2 — Monorepo Setup & Heritage Design System
- [x] Initialize Express.js backend with layered architecture (`app.js`, `server.js`, controllers, services, middleware, routes, validators).
- [x] Initialize React + Vite + Tailwind CSS frontend.
- [x] Implement Indian heritage color palette & design tokens:
  - Deep Forest Green (`#173D32`)
  - Rich Emerald (`#245C49`)
  - Warm Ivory (`#F8F6F0`)
  - Muted Gold (`#C6A66B`)
  - Charcoal (`#252A27`)
  - Soft Grey (`#EAECE8`)
  - Pure White (`#FFFFFF`)
  - Semantic success/warning/error/info tokens meeting WCAG AA contrast.
- [x] Configure Tailwind theme and CSS variables for colors, typography, spacing, shadows, and radii.
- [x] Set up i18n support (English and Hindi translation dictionaries with language switcher).
- [x] Responsive navigation, layout containers, and design token showcase component.

### PHASE 3 — Authentication & Role Management
- [x] User, Role, RenterProfile, LandlordProfile database models.
- [x] Password hashing with bcrypt, secure JWT access tokens & HttpOnly refresh cookies.
- [x] OTP generation with cryptographic randomness, attempt rate limiting, and hashing.
- [x] Google OAuth configuration hooks & graceful fallback.
- [x] Unified welcome & auth screen with Griha Saathi heritage branding.
- [x] Post-login Role Selection screen ("CONTINUE AS RENTER" / "CONTINUE AS LANDLORD") with seamless role switching.
- [x] Protected routes, auth contexts, audit logging for security events.

### PHASE 4 — Renter & Landlord Dashboards
- [x] Renter Dashboard with metrics (saved properties, recent searches, active conversations, pending offers, deal status, verification progress).
- [x] Landlord Dashboard with metrics (total listings, active/inactive listings, enquiries, pending negotiations, confirmed deals, verification requests).
- [x] Navigation drawer / mobile bottom bar with WCAG AA compliance and touch targets ≥ 44px.
- [x] Empty states, loading skeletons, and interactive quick action buttons.

### PHASE 5 — Property Listing & Discovery Engine
- [x] Multi-step listing wizard for landlords (Category, Details, Rent/Deposit, Amenities, Photos, Address/Map, Preferences, Review & Publish).
- [x] Listing lifecycle state machine: `DRAFT` -> `ACTIVE` <-> `PAUSED` -> `RENTED` / `ARCHIVED`.
- [x] Advanced discovery engine for renters with multi-dimensional filtering (State, City, Locality, PIN code, Type, Rent range, Deposit, Furnishing, Bedrooms, Amenities, Tenant preferences).
- [x] Structured location seeding for J&K, Haryana, Himachal Pradesh, Delhi, and Punjab.
- [x] Property Detail page with photo galleries, neighborhood view, landlord verified badges, and privacy-preserving approximate location circles.

### PHASE 6 — Interactive Maps & Nearby Search
- [x] Interactive map component with Leaflet & OpenStreetMap tiles (and pluggable Mapbox/Google Maps adapter).
- [x] Marker clustering, bounds-based fetching, and property preview cards on marker click.
- [x] Landlord pin-drop coordinate selector during listing creation.
- [x] Haversine formula distance calculation from user location or selected landmark.
- [x] Responsive Map/List toggle for mobile devices.

### PHASE 7 — Connections & Real-Time Messaging
- [x] Connection request lifecycle (`PENDING` -> `ACCEPTED` / `REJECTED` / `BLOCKED`).
- [x] Property-specific conversation threading.
- [x] Socket.IO real-time server with room authorization, handshake authentication, and fallback to REST polling.
- [x] Message persistence, delivery/read receipts, typing indicators, fraud-awareness safety banners.
- [x] Property visit scheduling system (propose slots, accept, reschedule, cancel).

### PHASE 8 — Rent Negotiation & Rental Deals
- [x] Negotiation state machine (`PENDING` -> `ACCEPTED` / `REJECTED` / `COUNTEROFFER_RECEIVED` / `EXPIRED` / `CANCELLED`).
- [x] Terms negotiation: Monthly rent, security deposit, move-in date, special conditions.
- [x] Atomicity & transaction handling: accepting an offer locks listing unit and creates a deal.
- [x] Rental deal management: Snapshot of agreed terms, draft agreement document generator with clear "DRAFT" watermarking.
- [x] State-specific stamp duty and registration guidelines for the 5 initial regions.

### PHASE 9 — Tenant Police Verification System
- [x] DPDP Act 2023 compliant consent collection with versioned consent text and timestamp.
- [x] Masked Aadhaar / ID capture with AES-256 envelope encryption.
- [x] State-specific assisted submission dossiers (Delhi Police, Haryana HarSamay, Punjab Police, HP Police, J&K Police).
- [x] Landlord submission tracking and official reference number recording.
- [x] Transparent status tracking: `NOT_STARTED`, `CONSENT_PENDING`, `DOCUMENTS_PENDING`, `SUBMITTED`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`.
- [x] Strict prohibition of fabricated badges: clear distinction between "Platform ID check" and "Police Verified".

### PHASE 10 — Administration & Moderation
- [x] Secure Admin portal with role-based access (Super Admin, Moderator, Verification Ops).
- [x] Listing moderation queue with approval, rejection with reasons, and flagged listing review.
- [x] User and landlord account suspension / restriction controls.
- [x] Platform audit logs viewer (tamper-evident log records).
- [x] Platform-wide analytics (listings by region, deal funnels, verification stats).

### PHASE 11 — Cybersecurity, Data Integrity & Quality Assurance
- [x] Security headers with Helmet, CORS whitelist, parameter validation with Zod.
- [x] Rate limiting (auth, OTP, messages, listing creation).
- [x] Unit tests for negotiation state machine, validation, and distance calculation.
- [x] Integration tests for auth, listings, negotiations, and messaging.
- [x] Security policy and threat model documentation in `docs/security/`.

### PHASE 12 — Performance Optimization & Deployment Readiness
- [x] Route-based code splitting and lazy loading in frontend.
- [x] Docker Compose setup for production database, backend, and frontend.
- [x] Production build verification (`npm run build` succeeds cleanly).
- [x] Health check endpoint (`/health`, `/api/v1/health`).
- [x] Comprehensive README and operational manual.
