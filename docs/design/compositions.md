# Griha Saathi — Background Compositions Specification Matrix
## Clean Solid Canvas Foundation

---

### 1. Route-Wise Background Composition Matrix

All routes across Griha Saathi share a 100% clean, solid warm cream/ivory foundation (`#F5F0E7`) with **zero decorative background elements**:

| Route / Page Category | Composition Variant | Composition Specification | Background Elements Present |
|---|---|---|---|
| **Homepage** (`/`) | `home` | Pure solid warm cream/ivory foundation. Content floats cleanly on solid white cards. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Find Property** (`/properties`, `/search`) | `search` | Clean solid cream background. Filter bar and listing cards sit on `#FFFFFF`. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Map Search** (`/map`) | `map` | Clean solid cream background with 100% vector-unobstructed map canvas. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Property Details** (`/properties/:id`) | `detail` | Clean solid cream background. Media gallery and specifications retain prominent contrast. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Saved Properties** (`/renter/saved`) | `saved` | Clean solid cream background. Property shortlist cards sit on `#FFFFFF`. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Sign In / Registration** (`/auth`) | `auth` | Clean solid cream background. Auth card and photo split sit on solid `#FFFFFF`. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Renter Dashboard** (`/renter/dashboard`) | `renter` | Clean solid cream background. Action cards and metrics sit on solid `#FFFFFF`. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Landlord Dashboard** (`/landlord/dashboard`) | `landlord` | Clean solid cream background. Listing management cards sit on solid `#FFFFFF`. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Connections & Messages** (`/messages`) | `messages` | Clean solid cream background. Active conversation thread is pure white. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Help & Support** (`/help`) | `help` | Clean solid cream background. Knowledge base and contact drawer sit on `#FFFFFF`. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Negotiations** (`/renter/negotiations`) | `negotiations` | Clean solid cream background. Counteroffer cards sit on clean `#FFFFFF` surfaces. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Verification** (`/renter/verification`) | `verify` | Clean solid cream background. DPDP verification cards sit on clean `#FFFFFF` surfaces. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Rental Deals** (`/renter/deals`) | `deals` | Clean solid cream background. Lease document review panels sit on `#FFFFFF`. | **None (Zero shapes, Zero textures, Zero gradients)** |
| **Platform Admin** (`/admin`) | `admin` | Clean solid cream background. Audit log tables sit on clean `#FFFFFF` surfaces. | **None (Zero shapes, Zero textures, Zero gradients)** |

---

### 2. Architecture & Implementation
1. **`BackgroundShell`**: Lightweight container rendering `null` by default (or `{children}`). All decorative shapes, lines, grids, dots, textures, and gradient overlays have been completely removed.
2. **`ArtBackground`**: Clean wrapper returning `children || null`.
3. **Category Wrappers**: `HomepageHeroBackground`, `DiscoveryBackground`, `DetailBackground`, `AuthBackground`, `RenterDashboardBackground`, `LandlordDashboardBackground`, `MessagingBackground`, `TrustVerificationBackground`, `HelpBackground`, and `SaathiAIBackground` all return `null`.
4. **CSS Foundation**: `body` in `index.css` applies solid `background-color: var(--color-bg)` (`#F5F0E7`) with zero background images, zero pseudo-element overlays, and zero decorative gradients.
