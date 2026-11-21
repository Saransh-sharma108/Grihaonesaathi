<USER_REQUEST>
# GRIHA SAATHI — COMPLETE PREMIUM UI/UX TRANSFORMATION
## DESIGN IDENTITY: MODERN INDIAN HERITAGE × CONTEMPORARY LUXURY × ADVANCED TECHNOLOGY

Act as a world-class creative director, premium product designer, UI/UX architect, design system specialist and senior frontend engineer.

Your task is to completely transform the existing Griha Saathi website into a sophisticated, powerful, modern, traditional, premium and exceptionally user-friendly digital rental platform.

I do not want an ordinary property website.

I do not want a generic SaaS template.

I do not want an outdated traditional website.

I want an original, distinctive visual identity combining contemporary Indian heritage, international luxury design standards and advanced digital product experiences.

The website must look like a professionally developed, established Indian property technology brand.

IMPORTANT: Preserve existing functionality, APIs, database, authentication, backend and integrations.

Do not rebuild the project from scratch.

**How to use this brief**

- "Must", "never" and "mandatory" are hard requirements. "Should" is a strong default that you may depart from only with a written reason.
- If instructions conflict, priority is: (1) existing functionality keeps working, (2) usability and accessibility, (3) performance, (4) visual polish, (5) decoration.
- If something is ambiguous or missing (for example a logo file, photography, a font licence), choose the safest reasonable option, note it in `docs/design/assumptions.md`, and continue.
- This is a visual and interaction transformation. Change presentation, layout, components and styling. Do not change backend logic, API contracts, database schema or authentication flows unless a UI requirement cannot be met otherwise, and then explain why.

# 1. DESIGN PHILOSOPHY

Create a visual identity based on five principles:

1. MODERN INDIAN HERITAGE
2. CONTEMPORARY LUXURY
3. ADVANCED TECHNOLOGY
4. EXCEPTIONAL USABILITY
5. TRUST AND PROFESSIONALISM

Take subtle inspiration from Indian architectural craftsmanship, heritage residences, contemporary luxury hospitality and modern international product design.

Use traditional elements intelligently.

Include subtle references to:
- Indian architectural arches.
- Jali-inspired geometric patterns.
- Sandstone surfaces.
- Refined brass details.
- Traditional architectural proportions.
- Contemporary Indian residential photography.

Do not overdecorate.

The website must remain clean, modern and functional.

**How each principle is applied in practice**

- *Modern Indian heritage:* arch-shaped image masks on hero and category imagery, a single reusable jali pattern (SVG, 4 to 8 percent opacity) used only on the hero, footer, empty states and the authentication screen, thin brass rules between major sections, and generous architectural proportions (wide margins, calm vertical rhythm).
- *Contemporary luxury:* restraint. Large calm spaces, high-quality photography, few colours, fine 1 px borders, soft warm shadows, and precise alignment. Luxury comes from spacing and quality, not from effects.
- *Advanced technology:* fast, smooth, responsive behaviour. Instant filter feedback, live map and list sync, real-time message and status updates, skeleton loading and clear system status. Technology must be felt in how the product works, not displayed as glowing or futuristic decoration.
- *Exceptional usability:* one primary action per screen, plain language, visible progress, forgiving forms, and the most important property facts (rent, deposit, location, availability, verification) visible without scrolling on mobile.
- *Trust and professionalism:* consistent components, honest labels and badges, clear privacy cues, and no exaggerated claims. A trust badge appears only when the underlying fact is genuinely true.

**Heritage guardrails.** Do not use: loud festival colours, heavy mandala or paisley backgrounds behind content, stock "Indian-style" clip art, gradients that dominate a screen, neon or glow effects, glassmorphism everywhere, or any ornament that reduces readability or slows the page.

**Differentiation check.** Before finalizing the homepage, confirm it could not be mistaken for a generic real-estate or SaaS template: the arch masks, jali detail, brass rules, palette and serif headings must make it recognizably Griha Saathi.

# 2. PREMIUM COLOUR SYSTEM

Implement the following palette:

ROYAL BURGUNDY: #633747
IVORY SILK: #F5F0E7
ANTIQUE BRASS: #B39562
FOREST OLIVE: #465747
WALNUT: #49372E
PEARL WHITE: #FFFFFF
CHARCOAL: #292B29
SOFT STONE: #E7E0D5

Usage:
- Ivory and pearl for primary backgrounds.
- Burgundy for primary brand elements and actions.
- Forest olive for secondary highlights.
- Antique brass for restrained premium detailing.
- Walnut and charcoal for typography and contrast.

Use a balanced light-first design.

Avoid making every page dark.

Establish reusable design tokens and consistent colour usage.

**Role mapping (tokens)**

| Token | Colour | Use |
|---|---|---|
| `--color-brand` | Royal Burgundy #633747 | Primary buttons, active navigation, key links, brand moments |
| `--color-brand-hover` | Burgundy darkened about 10 percent | Hover and pressed states |
| `--color-secondary` | Forest Olive #465747 | Secondary highlights, "Verified" and success cues, selected chips |
| `--color-detail` | Antique Brass #B39562 | Decorative borders, rules, icons, focus accents |
| `--color-detail-text` | Brass darkened to reach AA contrast | Any brass-coloured text on light backgrounds |
| `--color-bg` | Ivory Silk #F5F0E7 | Page background |
| `--color-surface` | Pearl White #FFFFFF | Cards, forms, modals, dropdowns |
| `--color-surface-alt` | Soft Stone #E7E0D5 | Alternate sections, hover fills, dividers, input borders |
| `--color-text` | Charcoal #292B29 | Body text and headings |
| `--color-text-strong` | Walnut #49372E | Serif headings, key figures, footers |
| `--color-text-muted` | Walnut or Charcoal lightened, verified for contrast | Secondary text |

**Colour rules**

- Brass #B39562 is decorative. It does not meet text contrast on ivory or white. Use it for borders, icons, rules and ornaments only. Where brass-coloured text is needed, use `--color-detail-text`, a darker brass that passes WCAG AA.
- Verify every text and background pairing against WCAG AA (4.5:1 for normal text, 3:1 for large text and interactive component boundaries). Fix any failure by adjusting the token, and record final values in `docs/design/colour-contrast.md`.
- Add semantic colours that harmonize with the palette: success (olive family), warning (warm amber), error (muted brick red) and information (stone-blue or walnut). Each has a text colour, tint background and border. Never convey status with colour alone: pair it with an icon and a text label.
- One primary burgundy button per section. Secondary actions use an outlined or ghost style.
- Dark areas (footer, sidebar or a feature band) may use Walnut or deep Burgundy with ivory text, in limited amounts, so the experience stays light-first. Do not ship a half-finished full dark mode. Add dark mode only if it is complete and verified.
- Define all colours once, as CSS variables and Tailwind theme values, and never hardcode hex values inside components.

# 3. PREMIUM TYPOGRAPHY

Use a sophisticated typography combination.

Recommended:
- Manrope.
- Inter.
- DM Sans.
- A refined editorial serif for selected headings.

Maintain:
- Clear visual hierarchy.
- Consistent typography.
- Balanced heading sizes.
- Comfortable paragraph spacing.
- Excellent mobile readability.

Avoid oversized decorative typography.

**Specification**

- Pairing: one refined editorial serif (for example Cormorant Garamond, Playfair Display or Fraunces) for the hero headline, page titles and section headings, and one sans-serif (Manrope, Inter or DM Sans) for interface text, body, forms, tables, numbers and dashboards. Use only these two families.
- Hindi: Noto Sans Devanagari for body and a matching Devanagari serif for headings, so Hindi is as polished as English. Provide a language switcher (English, Hindi, and Hinglish copy where appropriate) using an internationalization library.
- Scale: define a fluid type scale (for example using `clamp()`) for display, H1 to H4, body, small and caption. Body text is at least 16 px on mobile and nothing meant to be read goes below 13 px.
- Rhythm: body line height 1.5 to 1.7, line length about 60 to 75 characters, consistent spacing between headings and paragraphs.
- Serif headings are used selectively so dashboards stay fast to scan. Rent and other figures use the sans-serif with tabular numerals and Indian number formatting (for example ₹1,25,000).
- Fonts are self-hosted or preloaded with `font-display: swap` and system fallbacks, and only the weights actually used are loaded.

# 4. BRAND IDENTITY

Create a distinctive Griha Saathi identity.

The logo should combine a contemporary house symbol with subtle Indian architectural geometry.

Use a premium wordmark.

It should work on:
- Desktop navigation.
- Mobile navigation.
- Login screens.
- Property cards.
- Footer.
- App icon.

Do not use emojis as the permanent brand logo.

**Deliverables**

- Create the logo as clean, hand-optimized SVG: a symbol (a simple house form whose roofline or doorway echoes an arch or jali geometry), a wordmark in the heading serif or a custom-spaced variant, and a stacked and a horizontal lockup.
- Provide versions for light backgrounds (burgundy), dark backgrounds (ivory), and one-colour use, plus a square app icon and favicon set (including maskable icon and Apple touch icon) and an Open Graph share image.
- The symbol must stay recognizable at 16 px and the wordmark must stay legible at the smallest navigation size. Define clear space and minimum size rules.
- If a logo file already exists, evaluate it first. Replace it only if the new one is clearly better, and keep the old one in version control.
- Document the logo usage rules in `docs/design/brand.md`.

# 5. COMPLETE HOMEPAGE REDESIGN

Create an exceptional homepage.

Hero headline:

"Find a Home That Feels Like Yours."

Supporting text:

"Discover beautiful rental spaces, connect with landlords and find your next home with confidence."

Include:
- Premium navigation.
- Beautiful architectural photography.
- Prominent property search.
- Location selection.
- Property category selection.
- Budget filters.
- Search action.
- Renter and landlord entry points.

Below the hero:
- Popular locations.
- Featured properties.
- Explore by property type.
- Nearby properties.
- Interactive map discovery.
- How Griha Saathi works.
- Why choose Griha Saathi.
- Landlord listing promotion.
- Trust and verification.
- Professional footer.

Use refined layouts and beautiful photography.

**Detailed requirements**

- *Hero:* keep the headline and supporting text exactly as written. Use a large architectural image inside an arch-shaped or arch-accented frame, with a subtle jali pattern as a background detail. The search panel sits prominently over or beside the image with: location (with autocomplete and "use my current location" that asks permission only when pressed), property category, budget range, and one clear burgundy "Search" button. Below it, two clear entry points: "I'm looking for a home" and "I want to list my property".
- *Above-the-fold on mobile:* headline, search panel and primary button must be visible without scrolling on a 375 × 667 screen.
- *Popular locations:* cards for the launch regions (Jammu and Kashmir, Haryana, Himachal Pradesh, Delhi, Punjab) that link to real filtered search results. Show real listing counts, not invented numbers.
- *Featured properties and Nearby properties:* read from the real API. If there are no listings yet, show a designed empty state with a clear action, never fake listings presented as real. Any demo content is labelled "Demo".
- *Explore by property type:* arch-framed category tiles (Apartments, Independent houses, PG, Rooms, Shared, Hostels, Studios, Commercial).
- *Interactive map discovery:* a real, working map preview with a link to the full map search.
- *How it works:* three or four clear steps for renters and for landlords (Search, Connect, Negotiate, Move in) with simple line icons.
- *Why choose Griha Saathi and Trust and verification:* only truthful claims. Describe verification honestly (for example "Landlord-initiated tenant verification through official processes") and never claim official police integration unless it exists. No invented statistics or testimonials. Use real data or leave the block out.
- *Landlord promotion:* a calm, confident section explaining free listing, enquiry management and tenant verification, with a "List your property" action.
- *Footer:* grouped links, language switcher, social links, contact, privacy and terms, with a deep walnut or burgundy background, a thin brass top rule and ivory text.
- *Photography:* use photographs you are licensed to use, the owner's own photographs, or properly licensed stock that shows contemporary Indian homes and architecture. Do not scrape or hotlink images. Provide alt text for every image and keep a `docs/design/image-credits.md` file with source and licence for each. Use responsive images (multiple sizes, WebP or AVIF) and reserve space to avoid layout shift.
- *Performance:* the hero image is optimized and preloaded, and everything below the fold is lazy-loaded.

# 6. ADVANCED NAVIGATION

Create a sophisticated and simple navigation system.

Include:
- Logo.
- Home.
- Find Property.
- Map Search.
- List Property.
- Help.
- Language.
- User profile.

Group secondary items intelligently.

Do not overcrowd the navigation.

Create separate navigation experiences for renters and landlords.

**Specification**

- *Public header:* logo at left, primary links (Home, Find Property, Map Search, List Property, Help) in the centre or right, then language switcher and a Login or profile menu. Maximum of five primary links visible. Secondary items (Help centre, About, Contact, Privacy) go in a "More" menu or the footer.
- *Behaviour:* sticky header that stays slim on scroll, with a subtle border or shadow after scrolling. Active page is clearly marked (burgundy text with a brass underline). Full keyboard support, a "skip to content" link, and visible focus.
- *Renter experience:* in-app navigation focused on discovery. Desktop uses a left sidebar (or top bar) with Home, Find Property, Nearby Homes, Map Search, Saved, Connections, Messages, Negotiations, Rental Requests, My Deals, Profile and Help. Mobile uses a bottom navigation bar with the five most-used items (Home, Search, Saved, Messages, Profile) and the rest in a "More" sheet.
- *Landlord experience:* a visibly different workspace (for example a walnut or burgundy-accented sidebar) so users always know which mode they are in, with a persistent "List property" button and a clear role switcher where the user has both roles.
- *Indicators:* unread message and pending-action badges on Messages, Negotiations and Police Verification, driven by real data.
- *Mobile menu:* a full-height drawer with large touch targets, grouped sections and the language switcher.

# 7. RENTER INTERFACE

Build a premium renter dashboard.

Include:
- Home.
- Find Property.
- Nearby Homes.
- Map Search.
- Saved Properties.
- Connections.
- Messages.
- Negotiations.
- Rental Requests.
- My Deals.
- Profile.
- Help.

Make property discovery the primary focus.

**Detailed requirements**

- The dashboard home opens with a compact search bar and "Continue where you left off" (recent searches, saved homes with price changes or availability changes, active conversations, offers waiting for a response).
- A clear "next step" card at the top ("2 offers need your reply", "Complete your profile to send requests") driven by real data.
- Summary tiles (Saved, Active conversations, Pending offers, Active deals) are links to the relevant pages.
- Each section has a designed empty state with a helpful action, a loading skeleton and an error state with a retry action.
- Saved properties support quick comparison of two or three homes (rent, deposit, size, amenities, distance).
- The verification progress indicator is shown only when relevant, with honest status labels.

# 8. LANDLORD INTERFACE

Build a separate landlord dashboard.

Include:
- Dashboard.
- List Property.
- My Properties.
- Manage Listings.
- Tenant Enquiries.
- Connections.
- Messages.
- Negotiations.
- Rental Deals.
- Police Verification.
- Profile.
- Settings.

Make property management simple and efficient.

**Detailed requirements**

- The dashboard shows an action-first overview: enquiries awaiting reply, offers awaiting response, listings needing attention (expired availability, missing photos), verification requests needing action, and simple performance figures per listing (views, saves, enquiries) taken from real data.
- "List property" opens a guided multi-step form with a visible progress indicator ("Step 3 of 8"), autosaved drafts, inline validation, photo upload with drag-to-reorder and a clear cover photo, and a final review screen. Existing listing logic and validation must keep working.
- "My Properties" uses a table on desktop and cards on mobile, with status badges (Draft, Active, Paused, Rented), quick actions (edit, pause, activate, duplicate) and bulk actions where useful.
- Tenant Enquiries and Negotiations use a clear inbox layout with filters, status badges and one obvious next action per item.
- Police Verification is a dedicated area with a status tracker per tenant request (see section 13).
- Settings include profile, notification preferences, language, privacy and account security.

# 9. PROPERTY DISCOVERY

Create visually premium property cards.

Each card should contain:
- High-quality property photography.
- Property title.
- Location.
- Rent.
- Property category.
- Bedrooms and bathrooms.
- Furnishing.
- Amenities.
- Availability.
- Save action.
- Details action.

Implement:
- Advanced search filters.
- Budget filtering.
- Location filtering.
- Property type filtering.
- Sorting.
- Map/list switching.

Use different relevant photographs for different listings.

**Detailed requirements**

- *Card design:* white card, 1 px soft-stone border, rounded corners (about 12 to 16 px), a photo with a fixed aspect ratio (no distortion, `object-fit: cover`), an image carousel with swipe on mobile, and a heart icon to save. Rent is prominent in burgundy with "/ month". Show title, locality, bedrooms, bathrooms, furnishing, availability date and two or three key amenity icons. A "Verified" badge appears only when genuinely earned. Hover on desktop gives a subtle lift and image zoom (limited to 200 ms), with no layout shift.
- *Listing grid:* adaptive columns (one on small mobile, two on tablet, three or four on desktop), with skeletons while loading and pagination or infinite scroll with a visible result count.
- *Filters:* a persistent side panel on desktop and a bottom sheet on mobile, with applied-filter chips that can be removed, a "Clear all" action and a live result count. Filter state is stored in the URL so searches can be shared and the back button works.
- *Sorting:* latest, lowest rent, highest rent and relevance.
- *Map and list switching:* a clear toggle, with synchronized selection (hovering a card highlights its marker, and selecting a marker highlights its card).
- *Property detail page:* image gallery with lightbox, key facts block, sticky contact and offer panel (desktop) or sticky bottom bar (mobile), amenities, description, approximate location map, landlord summary, similar properties and a "Report listing" action.
- *Photographs:* each listing shows its own photographs. Never reuse one photo across unrelated listings. Use a neutral designed placeholder for listings without photos rather than a random picture.

# 10. INTERACTIVE MAP EXPERIENCE

Create a modern and advanced map interface.

Include:
- Interactive property markers.
- Location search.
- Nearby property discovery.
- Property previews.
- Approximate distances.
- Map/list switching.
- Responsive controls.

Use real geographic data.

Do not fabricate coordinates or distances.

**Detailed requirements**

- Style the map to match the brand (muted, warm base map where the provider allows it) with custom markers: burgundy price pills ("₹12,000") that turn olive or brass when selected, and clustering when markers overlap.
- Clicking a marker opens a compact preview card (photo, title, rent, distance, "View details" and "Save").
- Search by location with autocomplete. "Use my location" requests permission only when pressed, and a manual location choice is always available if permission is denied.
- "Search this area" button appears after the map moves, so the map does not reload on every drag.
- Distances are computed from real stored coordinates and labelled as approximate. Public pins show approximate locations. Exact addresses are shared only according to the landlord's privacy choice.
- Desktop: map and list side by side. Mobile: full-screen map with a draggable bottom sheet listing results, plus a list toggle.
- Accessible alternative: every map function has an equivalent list-based path, and map controls are keyboard-operable and labelled.
- If the map provider fails or is not configured, show a clear message and keep the list view working.

# 11. AUTHENTICATION

Create an elegant login experience.

Include:
- Continue with Google.
- Email authentication.
- Renter role selection.
- Landlord role selection.
- Account recovery.

Preserve existing authentication integrations.

Support secure role switching where authorized.

**Detailed requirements**

- Desktop: a split layout with architectural photography in an arch frame on one side and the sign-in card on the other. Mobile: a single-column screen with the logo, a short welcome line and the sign-in card.
- Primary action is "Continue with Google", followed by email sign-in, with clear inline validation, a show-password toggle and helpful error messages ("That password doesn't match. Try again or reset it.").
- After sign-in, the role selection screen shows two arch-framed cards, "Continue as Renter" and "Continue as Landlord", each with a one-line description of what the role does, a clear selected state, and a note that roles can be switched later.
- Account recovery uses a simple three-step flow with reassuring wording. Responses never reveal whether an email exists.
- Privacy policy and terms links are visible. This work changes only the presentation. Do not alter the existing authentication logic, tokens, sessions or OAuth configuration.

# 12. MESSAGING AND NEGOTIATION

Design a modern communication system.

Include:
- Messaging interface.
- Conversation history.
- Connection requests.
- Rental offers.
- Counteroffers.
- Negotiation status.
- Rental deal tracking.

Use elegant, readable and intuitive components.

**Detailed requirements**

- *Messaging:* a two-pane layout on desktop (conversation list and thread) and a stacked list-to-thread flow on mobile. Each conversation shows the property thumbnail and title, the other person's name, last message, time and an unread badge. The thread has clear message bubbles (burgundy-tinted for own messages, white for others), timestamps, delivery and read indicators, a property context bar at the top, and an input with a clear send button. Include a safety note about not paying money or sharing OTPs outside the platform.
- *Connection requests:* a simple card with accept and decline actions and a short explanation of what accepting allows.
- *Offers and counteroffers:* offer cards inside the conversation and in the Negotiations area, showing proposed rent, deposit and move-in date, with "Accept", "Counter" and "Decline" actions, a visible "whose turn it is" indicator, and an expiry time.
- *Negotiation history:* a clear vertical timeline of offers and responses with status badges (Pending, Accepted, Rejected, Counteroffer Received, Expired, Cancelled).
- *Deal tracking:* a step tracker for the deal (Agreed, Agreement draft, Awaiting signatures, Executed, Active) using honest labels. Never show an agreement as executed unless the actual process is complete.
- Preserve all existing real-time and API behaviour. Only the presentation changes.

# 13. POLICE VERIFICATION

Create a premium and trustworthy verification interface.

Include:
- Verification requests.
- Consent workflow.
- Secure document upload.
- Progress indicators.
- Submission status.
- Notifications.

Never display an unverified user as officially police verified.

Preserve the actual authorized verification workflow.

**Detailed requirements**

- Use a calm, reassuring tone and plain language in English and Hindi. Explain why each document is needed, how it is protected and who can see it.
- *Consent screen:* a clear summary of what will be shared, with whom and for what purpose, an explicit checkbox, and the ability to decline or withdraw before submission.
- *Progress tracker:* Consent, Documents, Submitted, Under review, Result, with the current step highlighted and honest status labels such as "Submitted by landlord on [date], awaiting response".
- *Secure upload:* drag-and-drop with file type and size guidance, a preview, a progress indicator, a remove option and a visible lock icon with a short privacy note. Documents are never displayed publicly.
- *Status badges:* Not Started, Consent Pending, Documents Pending, Submitted, Under Review, Verified, Rejected, Action Required, each with an icon and text, not only colour.
- Distinguish clearly between "Platform identity check" and "Police verified". Only show "Verified" when the status was genuinely set by the authorized workflow.
- Keep the existing verification logic, permissions and audit behaviour unchanged.

# 14. COMPLETE RESPONSIVE EXPERIENCE

The website must automatically adapt to desktop, laptop, tablet and mobile devices.

Use mobile-first development.

Test:
1920 × 1080
1440 × 900
1366 × 768
1024 × 768
768 × 1024
430 × 932
390 × 844
375 × 667
320 × 568

Requirements:
- No horizontal scrolling.
- No overlapping elements.
- No distorted photographs.
- Responsive navigation.
- Readable text.
- Touch-friendly buttons.
- Adaptive property grids.
- Mobile-friendly maps.
- Properly responsive dashboards.

Mobile must feel like a carefully designed application, not a compressed desktop website.

**Detailed requirements**

- Define breakpoints once in the design tokens, and design each key screen deliberately for mobile, tablet and desktop. Use CSS Grid, Flexbox, fluid type and spacing, container queries where helpful, and `min-height: 100dvh` for full-height mobile layouts.
- Touch targets are at least 44 × 44 px with adequate spacing. Use correct input types and `inputmode`. Respect device safe areas and `prefers-reduced-motion`.
- Tables become cards or horizontally scrollable regions inside their own container (never scrolling the whole page).
- Check every main screen at every listed size, and also in portrait and landscape on a phone. Capture screenshots for the report.
- Add automated responsive tests (for example Playwright viewport tests that fail on horizontal overflow) where practical.

# 15. ADVANCED INTERACTIONS

Implement:
- Smooth page transitions.
- Subtle hover animations.
- Interactive cards.
- Refined dropdowns.
- Elegant modals.
- Loading skeletons.
- Smooth map interactions.
- Clear notifications.
- Meaningful button feedback.

Use animations sparingly.

Prioritize performance and usability.

**Motion system**

- Durations: 150 to 250 ms for hover, focus, dropdowns and small elements; 250 to 400 ms for drawers, modals and page transitions. Use a single gentle easing curve across the product.
- Animate only `transform` and `opacity` where possible. No animation that blocks interaction, and no looping decorative animation.
- Respect `prefers-reduced-motion` by replacing motion with simple fades or no animation.
- Buttons show hover, pressed, loading (spinner with the label kept) and success states. Forms show inline validation, and actions end with a clear confirmation ("Offer sent to the landlord") using toast notifications that are announced to screen readers and can be dismissed.
- Modals trap focus, close with Escape and return focus to the trigger. Dropdowns are keyboard-navigable.
- Skeleton loaders match the final layout to avoid layout shift. Optimistic UI is used for low-risk actions such as saving a property, with rollback on failure.

# 16. ACCESSIBILITY AND USER FRIENDLINESS

The website must be exceptionally easy to use.

Implement:
- Clear labels.
- Simple navigation.
- Readable typography.
- High colour contrast.
- Keyboard accessibility.
- Visible focus states.
- Helpful form validation.
- Clear error messages.
- Consistent interaction patterns.
- Accessible touch targets.

A first-time user should understand how to find or list a property without needing instructions.

**Standards and checks**

- Target WCAG 2.2 AA. Use semantic HTML and landmarks, labelled form fields, error messages linked to their fields, meaningful alt text, announced dynamic updates, and a skip link.
- Visible focus ring on every interactive element, using a high-contrast colour that works on ivory, white and dark areas.
- Never rely on colour alone. Pair status colours with icons and text.
- Write interface text in plain, friendly sentences. Buttons start with a verb and say what will happen ("Send offer", "Save property"). Error messages say what went wrong and how to fix it.
- Provide guided first-time hints (short tooltips or a dismissible tip) on the search page and the listing form, never blocking modals.
- Run automated accessibility checks (axe or Lighthouse) and manual keyboard and screen-reader checks on the main journeys. Record results.
- Usability check: a person who has never seen the site should complete "find a property and contact the landlord" and "list a property" without help. Note any step where they hesitate and fix it.

# 17. DESIGN SYSTEM

Create reusable components and tokens.

Maintain consistent styling across:
- Homepage.
- Authentication.
- Renter dashboard.
- Landlord dashboard.
- Property listings.
- Property details.
- Maps.
- Messaging.
- Negotiations.
- Verification.
- Settings.
- Administration.

Remove conflicting legacy styles once the replacement is verified.

**Implementation**

- Tokens (colours, typography, spacing on a 4 px scale, radii, borders, shadows, z-index, motion, breakpoints) are defined once as CSS variables and Tailwind theme values.
- Build a documented component library: buttons (primary, secondary, ghost, destructive), inputs, selects, steppers, uploaders, chips, badges, cards (property, summary, deal, offer), tabs, tables, modals, drawers, bottom sheets, toasts, tooltips, skeletons, empty states, pagination, timeline and step tracker, avatar, and navigation components. Each component has defined default, hover, focus, active, disabled, loading and error states.
- Add a development-only `/design-system` route that shows every token and component, so consistency can be reviewed in one place.
- Use one source of truth. Remove duplicated or conflicting components and CSS, but only after the replacement is verified in a running build, and keep removals in clear commits so they can be reverted.
- Shadows are soft and warm-toned. Borders are thin soft-stone lines. Corner radii are consistent across the product.
- Apply the system to the admin interface too, with a denser, more functional layout but the same tokens.

# 18. PRESERVE EXISTING FUNCTIONALITY

First inspect the entire existing project.

Understand the existing frontend, backend, APIs, routes, database, authentication and integrations.

Do not delete working functionality.

Do not replace real integrations with fake demonstrations.

Do not break the project architecture.

Do not unnecessarily rewrite backend code.

Keep all existing working features functional.

**Safeguards**

- Before changing anything, create a baseline: record the list of routes, features and API calls, take screenshots of the main screens, and run existing tests and the production build to document what works and what is already broken.
- Work in a separate branch with small commits and a checkpoint at the end of each phase, so any phase can be rolled back.
- Do not change API endpoints, request and response shapes, route paths, database schema, authentication flow, environment variable names or integration settings. If a change is unavoidable, document it and keep backward compatibility.
- Keep existing form fields, validation rules and handlers working. Restyle them and improve their layout without removing behaviour.
- After each phase, re-run the baseline checks and compare. A regression must be fixed before the next phase.
- No fake data presented as real, no buttons without function, no hardcoded credentials.

# 19. EXECUTION STRATEGY

Work in phases:

Phase 1: Inspect existing architecture and design.

Phase 2: Establish the new design system.

Phase 3: Redesign global navigation and homepage.

Phase 4: Redesign renter interface.

Phase 5: Redesign landlord interface.

Phase 6: Redesign property discovery and details.

Phase 7: Redesign maps and search.

Phase 8: Redesign messaging and negotiations.

Phase 9: Redesign police verification.

Phase 10: Complete mobile responsiveness.

Phase 11: Test the entire application.

Do not claim success until the redesigned application actually renders and existing features work.

**Phase gates**

For every phase:

- Deliverables are implemented in the running application (not only described), using real data and existing APIs.
- Loading, empty, error and success states exist for every new or changed screen.
- The layout is checked at the required screen sizes, with no overflow or overlap.
- Existing tests and the production build still pass, and new tests are added where practical.
- Accessibility basics are met (keyboard, focus, contrast, labels).
- A short phase report is written with: what changed; what was tested and the real results; what is incomplete or deferred; known risks; anything the user must configure.

Phase 1 additionally produces `docs/design/baseline.md` (current routes, features, screenshots, problems found) and a written design plan before any restyling begins.

Phase 11 includes: full journey testing for renter, landlord and admin; responsive checks at all nine screen sizes; cross-browser checks (current Chrome, Safari, Firefox and Edge, plus Android Chrome and iOS Safari where possible); accessibility audit; performance audit (target Lighthouse mobile performance of 85 or higher on key public pages, Largest Contentful Paint under 2.5 seconds on a throttled mobile connection, no layout shift on the homepage); and removal of unused legacy styles and assets.

At the end, deliver: the redesigned application, the design system documentation, the brand and logo files, image credits, a test report with real results, a list of known limitations, and recommended next steps. Never state that something works or passes unless it was actually run and verified.

# FINAL EXPECTATION

Griha Saathi must become a premium modern Indian real-estate platform with traditional architectural elegance, contemporary luxury, advanced technology and outstanding usability.

It should feel culturally distinctive without becoming old-fashioned.

It should feel technologically advanced without becoming complicated.

It should feel luxurious without becoming difficult to use.

Build a beautiful, professional, memorable and highly functional product.

The result must be worthy of a serious Indian technology startup.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-21T14:24:04+05:30.

The user's current state is as follows:
Active Document: c:\Users\veilo\Griha-Saathi(1)\frontend\index.html (LANGUAGE_UNSPECIFIED)
Cursor is on line: 59
Other open documents:
- c:\Users\veilo\Griha-Saathi(1)\frontend\.env.example (LANGUAGE_UNSPECIFIED)
- c:\Users\veilo\Griha-Saathi(1)\package.json (LANGUAGE_UNSPECIFIED)
- c:\Users\veilo\Griha-Saathi(1)\frontend\vite.config.js (LANGUAGE_UNSPECIFIED)
- c:\Users\veilo\Griha-Saathi(1)\frontend\src\constants\regions.js (LANGUAGE_UNSPECIFIED)
- c:\Users\veilo\Griha-Saathi(1)\docs\architecture\implementation-plan.md (LANGUAGE_UNSPECIFIED)
</ADDITIONAL_METADATA>