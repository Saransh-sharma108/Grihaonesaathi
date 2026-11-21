# Griha Saathi — Relational Database Schema Specification

## 1. Overview
The Griha Saathi database architecture is designed with ACID compliance, relational integrity, zero-float currency representation (paise integers), and strict privacy controls mandated by India's Digital Personal Data Protection (DPDP) Act, 2023.

Both PostgreSQL (for containerized and managed cloud deployments) and SQLite via `better-sqlite3` (for local development and integration tests) maintain schema equivalence.

---

## 2. Entity-Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : "has roles"
    USERS ||--o| RENTER_PROFILES : "renter details"
    USERS ||--o| LANDLORD_PROFILES : "landlord details"
    USERS ||--o{ PROPERTIES : "lists"
    PROPERTIES ||--|| PROPERTY_LOCATIONS : "located at"
    PROPERTIES ||--o{ PROPERTY_IMAGES : "has photos"
    PROPERTIES ||--o{ PROPERTY_AMENITIES : "features"
    USERS ||--o{ SAVED_PROPERTIES : "saves"
    USERS ||--o{ CONNECTIONS : "connects"
    USERS ||--o{ CONVERSATIONS : "participates"
    CONVERSATIONS ||--o{ MESSAGES : "contains"
    PROPERTIES ||--o{ NEGOTIATIONS : "has"
    NEGOTIATIONS ||--o{ COUNTEROFFERS : "history"
    NEGOTIATIONS ||--o| RENTAL_DEALS : "concludes in"
    RENTAL_DEALS ||--|| RENTAL_AGREEMENTS : "documented by"
    RENTAL_DEALS ||--o| VERIFICATION_REQUESTS : "initiates"
    VERIFICATION_REQUESTS ||--o{ VERIFICATION_DOCUMENTS : "dossier"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "logs actions"
```

---

## 3. Core Tables Summary

| Entity | Primary Key | Description | Critical Constraints |
| :--- | :--- | :--- | :--- |
| `users` | `id (UUID)` | Core identity record | Unique `email`, unique `google_id`, terms timestamp |
| `user_roles` | `id (UUID)` | Multi-role assignment (RENTER, LANDLORD, ADMIN) | Unique `(user_id, role)` |
| `properties` | `id (UUID)` | Rental listing details | Rent in integer paise, soft delete via `deleted_at` |
| `property_locations` | `id (UUID)` | Geocoded and structured regional location | Exact address protected, lat/long indexed |
| `property_images` | `id (UUID)` | Photo URLs and cover photo order | Foreign key cascade on property |
| `connections` | `id (UUID)` | Landlord-renter mutual connection state | Unique `(renter_id, landlord_id, property_id)` |
| `negotiations` | `id (UUID)` | Offer / counteroffer state machine | Atomic unit locking, expiration date |
| `rental_deals` | `id (UUID)` | Immutable deal agreed state | Snapshot terms, 1 active deal per unit |
| `verification_requests`| `id (UUID)` | State police verification workflow | DPDP consent timestamp & version required |
| `verification_documents`| `id (UUID)` | Encrypted identity documents | AES-256 envelope, masked identifier only |
| `audit_logs` | `id (UUID)` | Append-only security audit trail | Tamper-evident actor and resource record |

