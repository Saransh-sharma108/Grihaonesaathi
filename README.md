# GRIHA SAATHI (गृह साथी)
### Premium, Secure, Intelligent and Fully Functional Indian Rental Ecosystem

> **Geographical Focus**: Delhi (NCT) • Haryana • Punjab • Himachal Pradesh • Jammu & Kashmir  
> **Compliance**: Digital Personal Data Protection (DPDP) Act 2023 • UIDAI Aadhaar Regulations • State Stamp Acts

---

## 1. Project Overview

**Griha Saathi** is an Indian rental property discovery and management ecosystem engineered to bridge the trust gap between tenants and property owners. The platform replaces fragmented classifieds and unrecorded verbal agreements with a transparent, digital-first rental journey:

1. **Property Discovery & Map Explorer**: Search verified homes, independent floors, apartments, and PGs with structured regional indexing, approximate neighborhood privacy circles, and interactive map pins.
2. **Recorded Rent Negotiation Hub**: Turn-based, immutable negotiation ledger supporting monthly rent, security deposit, and move-in date bargaining with atomic deal creation.
3. **Assisted Police Verification Workflow**: DPDP Act 2023 compliant tenant verification system capturing versioned informed consent, encrypted masked identity documents, state-specific police portal integration guidance, and official acknowledgement tracking.
4. **Draft Lease Agreement Generator**: Automatic creation of standardized draft lease agreements watermarked with explicit legal notices and regional stamp duty / registration rules.
5. **Real-time Messaging**: Socket.IO powered property-specific chat threads with safety advisories against advance wire-transfer fraud.
6. **Unified Dual-Role Switching**: Seamlessly switch between **Renter** and **Landlord** modes from a single authenticated account.

---

## 2. Monorepo Architecture

```
GRIHA-SAATHI/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment configuration & fail-fast checks
│   │   ├── constants/       # Regional state configurations (Delhi, HR, PB, HP, JK)
│   │   ├── controllers/     # Slim HTTP request controllers
│   │   ├── db/              # SQLite transactional database engine & realistic seeds
│   │   ├── middleware/      # JWT auth, role RBAC, rate limiting, audit logging
│   │   ├── routes/          # Versioned API routes (/api/v1)
│   │   ├── services/        # Business logic, state machines, encryption
│   │   ├── sockets/         # Socket.IO authenticated chat & typing handlers
│   │   ├── utils/           # AES-256 envelope crypto, Haversine, standard envelopes
│   │   ├── validators/      # Zod request validation schemas
│   │   ├── app.js           # Express application builder
│   │   └── server.js        # Server bootstrap & graceful shutdown
│   ├── tests/               # Automated unit & integration tests
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── public/              # Icons, logo, SVGs
│   ├── src/
│   │   ├── components/      # Common header/footer, maps, property cards, modals
│   │   ├── constants/       # Design tokens, launch region definitions
│   │   ├── contexts/        # AuthContext with dual-role switching
│   │   ├── i18n/            # English & Hindi translation dictionaries
│   │   ├── pages/           # Discovery, details, dashboards, negotiations, verification
│   │   ├── routes/          # React Router route tree with RBAC guards
│   │   ├── services/        # Centralized fetch API client
│   │   ├── styles/          # Tailwind CSS heritage tokens & accessibility rules
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── database/
│   ├── schema/              # schema.sql (Production PostgreSQL DDL with 21 entities)
│   ├── migrations/
│   └── seeds/
│
├── docs/
│   ├── architecture/        # Implementation plan, ADRs, assumptions
│   ├── database/            # Schema ERD & data dictionary
│   └── security/            # Cybersecurity policy, threat model
│
├── docker-compose.yml       # Production PostgreSQL + Backend + Nginx orchestration
├── package.json             # Root monorepo workspace scripts
└── README.md
```

---

## 3. Technology Stack

- **Frontend**: React 18, Vite 5, Tailwind CSS, Leaflet (OpenStreetMap), Lucide Icons, i18next (English & Hindi)
- **Backend**: Node.js 24, Express.js, Socket.IO, Better-SQLite3 (local dev/test), Zod, Helmet, bcryptjs, JWT
- **Database**: PostgreSQL (Production DDL) & Better-SQLite3 (Zero-setup local development with WAL mode and foreign keys)
- **Security**: AES-256 envelope encryption, HttpOnly cookie tokens, Aadhaar masking, audit logging, rate limiting

---

## 4. Quick Start (Local Development)

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)

### Step 1: Install Dependencies
```bash
# In backend:
cd backend
npm install

# In frontend:
cd ../frontend
npm install
```

### Step 2: Seed Database
The backend automatically initializes and seeds the database on startup. To re-seed manually:
```bash
cd backend
npm run seed
```

### Step 3: Run Development Servers
Open two terminal windows:

**Terminal 1 (Backend API & Socket.IO):**
```bash
cd backend
npm run dev
# Server active on: http://localhost:5000 (Base API: http://localhost:5000/api/v1)
```

**Terminal 2 (Frontend Client):**
```bash
cd frontend
npm run dev
# App active on: http://localhost:5173
```

---

## 5. Email and Password Authentication

The authentication interface supports email/password registration and sign-in. Registration activates an account only after email OTP verification. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `FROM_EMAIL` in `backend/.env` to deliver verification and password-recovery messages; requests fail explicitly when email delivery is unavailable. Set independent `JWT_SECRET` and `REFRESH_TOKEN_SECRET` values in production. Seeded sample accounts are not sign-in credentials.

---

## 6. Automated Testing

Run the automated backend test suite:
```bash
cd backend
npm test
```
The test suite validates:
- API health check (`/health`)
- Launch regions and structured cities endpoint (`/api/v1/regions`)
- Property search with pagination and integer paise conversion (`/api/v1/properties/search`)
- Email registration, OTP verification, duplicate registration and password hashing
- Cookie-backed sign-in, logout, password recovery and account persistence after process restart
- OTP expiry, incorrect-code limits and resend cooldowns
- Rejection of invalid and seeded sample-account credentials

---

## 7. Production Docker Deployment

To launch the full production stack with managed PostgreSQL, backend API, and Nginx frontend:

```bash
docker-compose up --build -d
```
Services exposed:
- **Web Application**: `http://localhost:80`
- **Backend API**: `http://localhost:5000`
- **Database**: SQLite file configured by `DB_FILE`

---

## 8. External Service Configurations (Optional)

| Service | Environment Variable | Default Behavior if Unset |
| :--- | :--- | :--- |
| **Email delivery** | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL` | Registration and recovery fail explicitly; no email success is simulated |
| **Legacy Google OAuth API** | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional backend endpoints only; not shown in the authentication interface |
| **Interactive Maps** | `VITE_GOOGLE_MAPS_API_KEY` / `VITE_MAPBOX_TOKEN` | Uses high-performance OpenStreetMap tiles via Leaflet |
| **Cloud Storage** | `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` | Uses local AES-256 encrypted file storage |
| **Database** | `DB_TYPE=sqlite`, `DB_FILE` | SQLite via synchronous Better-SQLite3. PostgreSQL is not currently implemented or selected by `DATABASE_URL`. |
| **Saathi AI** | `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`, `AI_TIMEOUT_MS` | Listing search and rental calculations work without a model; general guidance requires a configured OpenAI-compatible provider |

Saathi AI searches current Griha Saathi inventory for listings and comparisons, and calculates recurring rental costs from user-provided amounts. Model-generated conversational responses require an OpenAI-compatible provider. Product answers are grounded in implementation-derived product documents; legal answers require approved, current official sources and are withheld when sources are missing, stale, or conflicting. Property search does not treat source attestation or owner identity checks as full property verification.

Knowledge sources are stored in SQLite with jurisdiction, issuer, source URL, publication/check dates, content hashes, and review status. Administrators can manage legal sources through `GET/POST /api/v1/assistant/admin/sources`, `PATCH /api/v1/assistant/admin/sources/:id/status`, and `POST /api/v1/assistant/admin/sources/:id/refresh`. Public citations are available from `GET /api/v1/assistant/sources`. Automatic refresh is restricted to HTTPS `.gov.in` and `.nic.in` HTML or plain-text documents (up to 1 MB); changed documents require review before use, and failed refreshes mark a source stale. No legal corpus is bundled with the application.

---

## 9. Legal & Regulatory Disclaimers

1. **Police Verification**: Griha Saathi assists in preparing dossiers and tracking application acknowledgements. Official verification certificates are issued exclusively by state police authorities.
2. **Draft Agreements**: Rental agreements generated on the platform are watermarked pre-execution drafts. Legally enforceable tenancy requires compliance with applicable state stamp duty and registration under the Registration Act 1908.
3. **DPDP Compliance**: Personal data is collected under informed consent with purpose limitation strictly enforced.

