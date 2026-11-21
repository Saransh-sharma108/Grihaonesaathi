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

## 5. Instant Demo Credentials

For quick evaluation, click the **⚡ Instant Demo Logins** on `/auth` or log in manually:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Landlord** | `landlord.sharma@grihasaathi.in` | `GrihaSaathi@2026` | Verified Landlord (Hauz Khas & Gurugram Listings) |
| **Renter** | `renter.verma@grihasaathi.in` | `GrihaSaathi@2026` | Renter with active negotiations, saved homes & deals |
| **Admin** | `admin@grihasaathi.in` | `GrihaSaathi@2026` | Super Administrator (Moderation Queue & Audit Logs) |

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
- JWT authentication for landlords and renters (`/api/v1/auth/login`)
- Rejection of invalid credentials

---

## 7. Production Docker Deployment

To launch the full production stack with managed PostgreSQL, backend API, and Nginx frontend:

```bash
docker-compose up --build -d
```
Services exposed:
- **Web Application**: `http://localhost:80`
- **Backend API**: `http://localhost:5000`
- **PostgreSQL Database**: `localhost:5432`

---

## 8. External Service Configurations (Optional)

| Service | Environment Variable | Default Behavior if Unset |
| :--- | :--- | :--- |
| **Google OAuth** | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Graceful email + demo password authentication |
| **Interactive Maps** | `VITE_GOOGLE_MAPS_API_KEY` / `VITE_MAPBOX_TOKEN` | Uses high-performance OpenStreetMap tiles via Leaflet |
| **Cloud Storage** | `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` | Uses local AES-256 encrypted file storage |
| **PostgreSQL** | `DATABASE_URL` | Uses synchronous Better-SQLite3 local file |

---

## 9. Legal & Regulatory Disclaimers

1. **Police Verification**: Griha Saathi assists in preparing dossiers and tracking application acknowledgements. Official verification certificates are issued exclusively by state police authorities.
2. **Draft Agreements**: Rental agreements generated on the platform are watermarked pre-execution drafts. Legally enforceable tenancy requires compliance with applicable state stamp duty and registration under the Registration Act 1908.
3. **DPDP Compliance**: Personal data is collected under informed consent with purpose limitation strictly enforced.

