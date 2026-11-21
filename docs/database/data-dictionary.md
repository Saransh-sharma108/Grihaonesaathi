# Griha Saathi — Data Dictionary & Field Reference

## Currency Conventions
All monetary values in the Griha Saathi database are stored as **integer paise** (`1 INR = 100 paise`):
- `monthly_rent_paise = 4500000` corresponds to ₹45,000.00.
- `security_deposit_paise = 9000000` corresponds to ₹90,000.00.
This eliminates IEEE-754 floating-point precision hazards during rent calculations, stamp duty estimation, and security deposit reconciliation.

---

## State Transition Definitions

### 1. Listing Lifecycle (`listing_status_enum`)
- `DRAFT`: Incomplete or unsubmitted listing.
- `PENDING_REVIEW`: Awaiting platform content moderation (if moderation queue is active).
- `ACTIVE`: Publicly visible in search and map discovery.
- `PAUSED`: Temporarily hidden by landlord (e.g., renovations or pending visits).
- `RENTED`: Tenancy finalized and deal active.
- `ARCHIVED`: Listing permanently concluded.
- `REJECTED`: Declined by moderator with explicit reason stored in `rejection_reason`.

### 2. Negotiation Lifecycle (`negotiation_status_enum`)
- `PENDING`: Initial offer submitted by renter; awaiting landlord review.
- `COUNTEROFFER_RECEIVED`: Other party responded with new rent, deposit, or date.
- `ACCEPTED`: Agreed by both parties; triggers rental deal creation and locks listing.
- `REJECTED`: Declined by receiving party.
- `EXPIRED`: Offer crossed `expires_at` threshold without response.
- `CANCELLED`: Withdrawn by proposer prior to response.

### 3. Police Verification Lifecycle (`verification_status_enum`)
- `NOT_STARTED`: Verification workflow has not been triggered.
- `CONSENT_PENDING`: Request initiated; awaiting tenant's recorded informed consent under DPDP Act 2023.
- `DOCUMENTS_PENDING`: Consent given; awaiting tenant identity proof upload.
- `SUBMITTED`: Official reference number issued by State Police Portal entered by landlord.
- `UNDER_REVIEW`: Application currently processing with local Police Thana / Station.
- `VERIFIED`: Official clearance certificate uploaded or recorded from state authority.
- `REJECTED`: Official verification adverse report returned by police.
- `ACTION_REQUIRED`: Additional clarification or re-upload requested by police authority.

---

## Sensitive Fields & Privacy Protections
1. **Aadhaar Numbers**: Never stored in plaintext. If submitted, UI masks all except the last 4 digits (`XXXX-XXXX-1234`).
2. **Identity Documents**: Stored with AES-256 envelope encryption. Only decrypted dynamically when requested through an authorized, time-limited signed URL.
3. **Exact Property Address**: Hidden on public search. Public map renders an approximate radius circle (300m) to protect tenant and homeowner privacy until mutual connection is accepted.

