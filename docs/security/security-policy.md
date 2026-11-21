# Griha Saathi — Cybersecurity & Privacy Policy

## 1. Compliance Mandates
Griha Saathi is engineered in strict compliance with:
- **Digital Personal Data Protection (DPDP) Act, 2023 (India)**:
  - Explicit, itemized, informed consent prior to personal identity processing.
  - Granular purpose limitation: documents collected for police verification cannot be used for advertising, marketing, or general profile enrichment.
  - Right to withdraw consent and right to erasure (subject to legal lease dispute preservation periods).
- **UIDAI Aadhaar Regulations**:
  - Absolute prohibition against storing 12-digit plaintext Aadhaar numbers in databases.
  - Aadhaar file uploads must be masked copies.
- **OWASP Top 10 & API Security Top 10 Guidelines**.

---

## 2. Authentication & Session Security
- **Access Tokens**: Short-lived JWTs (15 minutes lifespan) signed with HMAC-SHA256.
- **Refresh Tokens**: Rotating 7-day refresh tokens stored in `HttpOnly`, `Secure`, `SameSite=Strict` cookies. Tokens are NEVER accessible via JavaScript `document.cookie` or stored in `localStorage`.
- **Password Storage**: Passwords are hashed using `bcrypt` with cost factor 10.
- **Brute Force & Rate Limiting**:
  - Global API rate limiting: 100 requests / minute / IP.
  - Authentication endpoints: 5 failed attempts / 15 minutes trigger temporary lockout.
  - OTP verification: 3 failed attempts invalidate the active OTP challenge.

---

## 3. Cryptographic Storage of Sensitive Files
- Verification identity files are encrypted at rest using AES-256-CBC with an initialization vector (IV) stored alongside the encrypted payload.
- Keys are loaded from `process.env.ENCRYPTION_KEY` and never hardcoded in source control.
- Access to verification dossiers is restricted to the specific tenant and landlord party.

---

## 4. Insecure Direct Object Reference (IDOR) Mitigation
Every data mutation or retrieval query validates:
1. Valid JWT authentication token.
2. Ownership match (`user.id === resource.owner_id` OR `user.role === 'ADMIN'`).
3. For mutual conversations and negotiations: both participants are verified against `renter_id` and `landlord_id`.

