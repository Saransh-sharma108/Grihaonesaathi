# ADR 001: Monorepo Architecture and Dual-Tier Database Persistence

## Status
Accepted

## Context
Griha Saathi requires a cohesive rental ecosystem connecting renters, landlords, and administrators. The solution must support fast local development and testing without requiring Docker or PostgreSQL daemons to be installed, while providing full production PostgreSQL schema and Docker Compose definitions for cloud deployment.

## Decision
1. We structure the project as a clean monorepo with `frontend/` (Vite, React 18, Tailwind CSS, Leaflet) and `backend/` (Express.js, Socket.IO, Better-SQLite3, Zod).
2. For local zero-config runs and fast unit/integration testing, SQLite via `better-sqlite3` runs in WAL mode with enforced foreign keys.
3. For staging and production, `database/schema/schema.sql` provides production-grade PostgreSQL DDL, indexes, and constraints, orchestrated via `docker-compose.yml`.
4. Monetary values are strictly stored as integer paise (`1 INR = 100 paise`) across all tables.

## Consequences
- Developers can clone the repository and run `npm run dev` or tests immediately with zero database installation friction.
- Production environments migrate to PostgreSQL seamlessly with zero schema redesign.

