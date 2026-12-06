// Griha Saathi — Normalization Service
// Sanitizes, formats and validates cross-source property payloads into standard Indian taxonomy

import LocationValidationService from './location-validation.service.js';
import {
  PROPERTY_CATEGORIES,
  FURNISHING_STATUSES,
  AVAILABILITY_STATES,
  PARKING_OPTIONS,
  POSTER_CATEGORIES,
  VERIFICATION_STATUSES,
} from '../constants/geoData.js';

export class NormalizationService {
  /**
   * Parses monetary strings or numbers into clean Indian Rupee / Paise integers
   * @param {string|number} value
   * @returns {{ rupees: number, paise: number }}
   */
  static normalizeMoney(value) {
    if (value === undefined || value === null || value === '') {
      return { rupees: 0, paise: 0 };
    }

    if (typeof value === 'number') {
      // If value is suspiciously large (> 5,00,000 without decimal), it may already be in paise
      // Rent in India for residential is typically under 10,00,000 rupees.
      // If value > 10,00,000 and % 100 === 0, check context, but standard rule:
      // When explicitly ingested from connectors as rent, numbers <= 5,00,000 are rupees.
      const rupees = Math.round(value);
      return { rupees, paise: rupees * 100 };
    }

    // String cleaning: "₹ 45,000 / month", "45k", "1.2 Lakh"
    let clean = String(value).trim().toLowerCase().replace(/,/g, '');

    // Handle 'lakh' / 'lac' multiplier first (e.g. 1.2 lac -> 120000, 1.2 lakh -> 120000)
    if (clean.includes('lakh') || clean.includes('lac')) {
      const num = parseFloat(clean.replace(/[^0-9.]/g, ''));
      const rupees = Math.round(num * 100000);
      return { rupees, paise: rupees * 100 };
    }

    // Handle 'k' multiplier (e.g. 45k -> 45000)
    if (clean.includes('k')) {
      const num = parseFloat(clean.replace(/[^0-9.]/g, ''));
      const rupees = Math.round(num * 1000);
      return { rupees, paise: rupees * 100 };
    }

    const num = parseFloat(clean.replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(num) || isNaN(num)) {
      return { rupees: 0, paise: 0 };
    }

    const rupees = Math.round(num);
    return { rupees, paise: rupees * 100 };
  }

  /**
   * Maps diverse external property category labels to canonical enum
   */
  static normalizeCategory(categoryInput) {
    if (!categoryInput) return 'APARTMENT';

    const clean = String(categoryInput).trim().toUpperCase().replace(/[\s-]+/g, '_');

    if (PROPERTY_CATEGORIES.includes(clean)) {
      return clean;
    }

    const lower = String(categoryInput).toLowerCase();
    if (lower.includes('studio') || lower.includes('1 rk') || lower.includes('1rk')) {
      return 'STUDIO';
    }
    if (lower.includes('pg') || lower.includes('paying guest') || lower.includes('co-living') || lower.includes('coliving')) {
      return 'PG';
    }
    if (lower.includes('hostel') || lower.includes('dorm')) {
      return 'HOSTEL';
    }
    if (lower.includes('villa') || lower.includes('house') || lower.includes('kothi') || lower.includes('builder floor') || lower.includes('independent floor')) {
      return 'INDEPENDENT_HOUSE';
    }
    if (lower.includes('shared') || lower.includes('sharing')) {
      return 'SHARED_ACCOMMODATION';
    }
    if (lower.includes('room') && !lower.includes('apartment')) {
      return 'ROOM';
    }

    return 'APARTMENT';
  }

  /**
   * Normalizes furnishing status
   */
  static normalizeFurnishing(furnishingInput) {
    if (!furnishingInput) return 'UNFURNISHED';
    const clean = String(furnishingInput).trim().toUpperCase().replace(/[\s-]+/g, '_');

    if (FURNISHING_STATUSES.includes(clean)) {
      return clean;
    }

    const lower = String(furnishingInput).toLowerCase();
    if (lower.includes('semi')) return 'SEMI_FURNISHED';
    if (lower.includes('full') || lower.includes('furnished')) return 'FULLY_FURNISHED';
    return 'UNFURNISHED';
  }

  /**
   * Normalizes area in square feet
   */
  static normalizeAreaSqft(area, unit = 'sqft') {
    if (!area) return 0;
    const num = typeof area === 'number' ? area : parseFloat(String(area).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(num) || isNaN(num) || num <= 0) return 0;

    const u = String(unit).toLowerCase();
    if (u.includes('meter') || u.includes('sqm') || u.includes('sq.m')) {
      return Math.round(num * 10.7639);
    }
    if (u.includes('yard') || u.includes('sqyd') || u.includes('gaj')) {
      return Math.round(num * 9.0);
    }

    return Math.round(num);
  }

  /**
   * Comprehensive listing normalization pipeline
   */
  static normalize(rawListing) {
    const errors = [];

    if (!rawListing || typeof rawListing !== 'object') {
      return { success: false, normalized: null, errors: ['Raw listing is not an object'] };
    }

    // Title & Description
    const title = rawListing.title ? String(rawListing.title).trim() : '';
    if (title.length < 5) {
      errors.push('Title must be at least 5 characters');
    }

    const description = rawListing.description ? String(rawListing.description).trim() : title;

    // Financials
    const rent = this.normalizeMoney(rawListing.rent || rawListing.monthlyRent);
    if (rent.rupees <= 500) {
      errors.push('Monthly rent must be greater than ₹500');
    }

    const deposit = this.normalizeMoney(rawListing.deposit || rawListing.securityDeposit);
    const maintenance = this.normalizeMoney(rawListing.maintenance || rawListing.maintenanceCharges);

    // Specifications
    const category = this.normalizeCategory(rawListing.category);
    const furnishing = this.normalizeFurnishing(rawListing.furnishing);
    const bedrooms = Math.max(0, parseInt(rawListing.bedrooms || rawListing.bhk || 1, 10));
    const bathrooms = Math.max(1, parseInt(rawListing.bathrooms || rawListing.baths || 1, 10));
    const balconies = Math.max(0, parseInt(rawListing.balconies || 0, 10));
    const carpetAreaSqft = this.normalizeAreaSqft(rawListing.carpetAreaSqft || rawListing.areaSqft || 500);

    // Location validation via LocationValidationService
    const locationResult = LocationValidationService.validateLocation(rawListing.location);
    if (!locationResult.valid) {
      errors.push(...locationResult.errors);
    }

    // Availability state
    let availabilityStatus = rawListing.availabilityStatus || AVAILABILITY_STATES.OWNER_CONFIRMED;
    if (!Object.values(AVAILABILITY_STATES).includes(availabilityStatus)) {
      availabilityStatus = AVAILABILITY_STATES.RECENTLY_SYNCHRONIZED;
    }

    // Parking normalization
    const rawParking = String(rawListing.parking || 'NONE').trim().toUpperCase().replace(/[\s-]+/g, '_');
    const parking = PARKING_OPTIONS.includes(rawParking) ? rawParking : 'NONE';

    // Poster Category normalization
    const rawPoster = String(rawListing.posterCategory || 'OWNER').trim().toUpperCase().replace(/[\s-]+/g, '_');
    const posterCategory = POSTER_CATEGORIES.includes(rawPoster) ? rawPoster : 'OWNER';

    // Strict Verification Rule: imported/external feeds may only enter as UNVERIFIED or SOURCE_CONFIRMED.
    // OWNER_VERIFIED, PROPERTY_VERIFIED, and FULLY_VERIFIED require actual verification evidence or admin/owner verification.
    let verificationStatus = rawListing.verificationStatus || VERIFICATION_STATUSES.UNVERIFIED;
    if (!Object.values(VERIFICATION_STATUSES).includes(verificationStatus)) {
      verificationStatus = VERIFICATION_STATUSES.UNVERIFIED;
    }
    if (
      rawListing.source !== 'direct_landlord' &&
      [VERIFICATION_STATUSES.OWNER_VERIFIED, VERIFICATION_STATUSES.PROPERTY_VERIFIED, VERIFICATION_STATUSES.FULLY_VERIFIED].includes(verificationStatus)
    ) {
      verificationStatus = VERIFICATION_STATUSES.SOURCE_CONFIRMED;
    }

    if (errors.length > 0) {
      return { success: false, normalized: null, errors };
    }

    return {
      success: true,
      errors: [],
      normalized: {
        sourceId: rawListing.sourceId || null,
        source: rawListing.source || 'direct_landlord',
        sourceType: rawListing.sourceType || null,
        posterCategory,
        brokerReraId: rawListing.brokerReraId || null,
        ownerAuthorizationRef: rawListing.ownerAuthorizationRef || null,
        verificationStatus,
        isUnavailable: Boolean(rawListing.isUnavailable),
        parking,
        originalListingId: rawListing.originalListingId ? String(rawListing.originalListingId) : null,
        sourceUrl: rawListing.sourceUrl || null,
        title,
        description,
        category,
        monthlyRentPaise: rent.paise,
        monthlyRentRupees: rent.rupees,
        securityDepositPaise: deposit.paise,
        securityDepositRupees: deposit.rupees,
        maintenancePaise: maintenance.paise,
        maintenanceRupees: maintenance.rupees,
        furnishing,
        bedrooms,
        bathrooms,
        balconies,
        carpetAreaSqft,
        builtUpAreaSqft: rawListing.builtUpAreaSqft ? this.normalizeAreaSqft(rawListing.builtUpAreaSqft) : null,
        floorNumber: parseInt(rawListing.floorNumber || 0, 10),
        totalFloors: Math.max(1, parseInt(rawListing.totalFloors || 1, 10)),
        preferredTenants: Array.isArray(rawListing.preferredTenants) ? rawListing.preferredTenants : [],
        availableFrom: rawListing.availableFrom || new Date().toISOString().split('T')[0],
        amenities: Array.isArray(rawListing.amenities) ? rawListing.amenities : [],
        images: Array.isArray(rawListing.images) ? rawListing.images : [],
        coverImage: rawListing.coverImage || (rawListing.images && rawListing.images[0]) || null,
        location: locationResult.normalized,
        landlord: rawListing.landlord || null,
        availabilityStatus,
      }
    };
  }
}

export default NormalizationService;
