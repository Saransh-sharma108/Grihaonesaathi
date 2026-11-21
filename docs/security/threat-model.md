# Griha Saathi — STRIDE Threat Model

## 1. Spoofing
- **Threat**: Attacker attempts to impersonate a landlord and create fraudulent property listings.
- **Mitigation**: Multi-factor authentication, verified landlord badges with document validation, phone number verification, and moderation queue checks before public listing indexation.
- **Threat**: Attacker fakes police verification approval.
- **Mitigation**: Absolute ban on auto-approval or simulated green badges. Verification requests require official government portal reference numbers, and the UI explicitly differentiates between platform ID check and official police verification.

## 2. Tampering
- **Threat**: Attacker alters agreed rent amounts or moves dates after terms are negotiated.
- **Mitigation**: Immutable negotiation counteroffer ledger. Accepting an offer snapshots terms into an uneditable `rental_deals` record. Subsequent listing edits do not propagate to established deals.

## 3. Repudiation
- **Threat**: A party denies making an offer or withdrawing consent.
- **Mitigation**: Tamper-evident append-only `audit_logs` recording actor ID, IP address, timestamp, action type, and state diffs. DPDP consent captures versioned text, user ID, and ISO timestamp.

## 4. Information Disclosure
- **Threat**: Competitor scrapes exact residential addresses or homeowner phone numbers.
- **Mitigation**: Search results and public maps return only approximate locality circles (~300m radius) and obfuscate exact building numbers until connection requests are accepted. Rate limiting on search APIs prevents automated mass harvesting.

## 5. Denial of Service
- **Threat**: Flooding chat messaging or search filters with heavy queries.
- **Mitigation**: Parameter validation via Zod schemas, indexed queries with cursor-based pagination, Socket.IO payload size caps (max 10KB/message), and Express rate-limiters.

## 6. Elevation of Privilege
- **Threat**: Regular renter attempts to access `/api/v1/admin` routes or approve their own listings.
- **Mitigation**: Backend role authorization middleware (`authorizeRole('ADMIN')`) verifies user roles loaded from the database session, not from frontend client tokens or claims.

