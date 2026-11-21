# ADR 003: Finite State Machine & Immutable Counteroffer Ledger for Rent Negotiations

## Status
Accepted

## Context
Renting in India involves nuanced negotiation of monthly rent, security deposit amounts, and move-in dates. Traditional platforms allow free-text messaging without structured term tracking, leading to disputes, competing offers, and double-booking.

## Decision
1. **Explicit State Machine**:
   - `PENDING`: Initial renter proposal.
   - `COUNTEROFFER_RECEIVED`: Other party countered with new terms.
   - `ACCEPTED`: Agreed by receiver; snapshots terms into an uneditable `rental_deals` record and rejects competing offers.
   - `REJECTED`: Proposal declined.
   - `EXPIRED`: 48-hour response limit elapsed.
2. **Turn-Based Enforcement**: Only the party whose turn it is can respond or counter. A party cannot counter their own proposal.
3. **Draft Agreement Trigger**: Acceptance atomically generates a draft residential lease agreement clearly watermarked as "DRAFT — NOT A LEGALLY EXECUTED AGREEMENT", complete with jurisdiction-specific stamp duty guidance.

## Consequences
- Clean, auditable, dispute-free rental agreements that transition into verified tenancies.

