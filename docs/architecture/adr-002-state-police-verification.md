# ADR 002: DPDP Act 2023 Compliant Assisted Police Verification Workflow

## Status
Accepted

## Context
Indian state police departments (Delhi, Haryana, Punjab, Himachal Pradesh, Jammu & Kashmir) do not offer open public write APIs for private startups without formal government MOUs. Claiming automated "police verified" badges without authorized government integration is unlawful and deceptive. Furthermore, handling identity documents requires strict compliance with India's Digital Personal Data Protection (DPDP) Act, 2023.

## Decision
1. **Honest Assisted Workflow**: Griha Saathi provides an assisted preparation workflow. It captures informed tenant consent, collects encrypted identity proofs, prepares the state-specific verification pack, provides official portal links, and allows the landlord to record the official reference number and submission date.
2. **Clear Label Differentiation**: The platform strictly distinguishes between "Platform ID check" and "Official Police Verification Submitted / Approved".
3. **Aadhaar Privacy**: In accordance with UIDAI regulations, full 12-digit plaintext Aadhaar numbers are never stored in databases. Files are masked and encrypted at rest with AES-256 envelope encryption.

## Consequences
- The platform maintains complete legal honesty and regulatory compliance.
- Users receive real value through state portal guidance, prefilled dossiers, and official acknowledgement tracking.

