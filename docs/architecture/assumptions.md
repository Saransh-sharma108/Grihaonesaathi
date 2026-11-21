# Griha Saathi — Architectural Assumptions & Decisions

## 1. Context & Purpose
This document records every operational assumption, fallback strategy, and design decision where third-party credentials, external physical infrastructure, or external government systems are not directly provisioned in the local environment.

---

## 2. Environment & Database Layer
- **PostgreSQL / Local SQLite Dual Support**: 
  - *Observation*: Local machine does not have a native PostgreSQL server or Docker daemon running.
  - *Decision*: In order to provide instant local execution, automated testing, and zero-setup developer onboarding, the database layer supports both SQLite (for zero-config local development and testing) and PostgreSQL (for staging/production). Prisma ORM and SQLite/PostgreSQL schemas are configured with full migration parity. Production deployment configuration includes a ready-to-run `docker-compose.yml` for PostgreSQL and pgAdmin.
  - *Currency Representation*: Monetary values are stored as integer paise (`1 INR = 100 paise`) or structured numbers to prevent floating-point calculation errors.

---

## 3. External Services & Fallback Architecture
- **Maps (Google Maps / Mapbox)**:
  - *Observation*: No proprietary Google Maps API key or Mapbox token is pre-configured in the repository.
  - *Decision*: The interactive map components utilize Leaflet + OpenStreetMap tiles as an active, high-performance, keyless, zero-cost default provider, with pre-plumbed adapters for Google Maps API / Mapbox. When a user provides `VITE_GOOGLE_MAPS_API_KEY` or `VITE_MAPBOX_TOKEN`, the map engine can switch automatically. Distance calculations use the Haversine formula on verified coordinates.
  - *Location Privacy*: Public listings only display an approximate neighborhood radius (e.g., 300m circle) rather than the precise building address until landlord-renter connection/visit is confirmed.

- **Police Verification Workflow & DPDP Act 2023 Compliance**:
  - *Observation*: Indian state police departments (e.g., Delhi Police Tenant Verification Portal, Haryana HarSamay, Punjab Police, J&K Police, HP Police) do not provide an open public write API for private real estate portals without state-level government MOUs.
  - *Decision*: Griha Saathi implements an **Assisted Submission & Digital Dossier Workflow**:
    1. Tenant provides explicit, recorded, informed consent (DPDP Act 2023 compliant) with versioned text and timestamp.
    2. Tenant uploads identity proof (Aadhaar number is masked; documents are encrypted at rest with AES-256 envelope encryption).
    3. The system generates an official state-specific verification dossier and pre-filled application pack with official portal links and instructions.
    4. Landlord submits to the state police portal and inputs the official acknowledgement/FIR/dossier reference number.
    5. The system strictly distinguishes between "Platform Identity Check" and "Official Police Verification Submitted/Approved". No status is ever fabricated.

- **Authentication & OAuth**:
  - *Observation*: Google OAuth Client ID and Secret require Google Cloud Console configuration by the domain owner.
  - *Decision*: Griha Saathi provides full production-grade JWT authentication with secure HttpOnly cookies, password hashing via bcrypt, OTP verification simulation/service with rate limiting and expiry, and Google OAuth strategy hooks with graceful UI indicators when OAuth credentials are unset.

- **File Storage**:
  - *Observation*: Cloudinary or AWS S3 credentials are unset initially.
  - *Decision*: A unified storage service interface is built (`storageService`) with a robust Local File Storage provider (with signed short-lived URL simulation, MIME-type inspection, EXIF stripping, and path sanitization) and seamless hooks for Cloudinary / AWS S3 via environment variables.

- **Legal Agreements & Stamp Duty**:
  - *Observation*: Legally binding e-stamping requires NeSL or state treasury e-stamp integration.
  - *Decision*: Draft rental agreements generated on the platform are clearly watermarked as *"DRAFT — NOT A LEGALLY EXECUTED AGREEMENT"*. Comprehensive state-by-state stamp duty and registration guidelines are provided for Delhi, Haryana, Punjab, Himachal Pradesh, and Jammu & Kashmir.

---

## 4. Launch Regions & Regional Focus
- Initial launch states seeded:
  1. **Delhi (NCT)**: New Delhi, South Delhi, North Delhi, West Delhi, East Delhi, Dwarka, Rohini.
  2. **Haryana**: Gurugram, Faridabad, Panchkula, Sonipat, Ambala, Karnal.
  3. **Punjab**: Chandigarh Tricity, Mohali, Ludhiana, Amritsar, Jalandhar, Patiala.
  4. **Himachal Pradesh**: Shimla, Dharamshala, Solan, Mandi, Kullu/Manali.
  5. **Jammu & Kashmir**: Srinagar, Jammu, Anantnag, Baramulla, Udhampur.
- Architecture stores state, city, locality, and PIN code as structured relational data so expanding to new states is a data seed migration, never a code change.

