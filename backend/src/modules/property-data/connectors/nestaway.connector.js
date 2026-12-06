// Griha Saathi — NestAway Permission-Controlled Partner Connector
// Strictly prohibited from scraping, bypassing CAPTCHAs, or accessing unauthorized landlord pages.

import BaseConnector from './base.connector.js';
import config from '../../../config/env.js';

export class NestAwayConnector extends BaseConnector {
  constructor() {
    super('nestaway');
  }

  getCredentialStatus() {
    const missingCredentials = [];
    if (!config.partners.nestawayApiKey) missingCredentials.push('NESTAWAY_API_KEY');
    if (!config.partners.nestawayFeedUrl) missingCredentials.push('NESTAWAY_FEED_URL');
    return {
      configured: missingCredentials.length === 0,
      missingCredentials,
    };
  }

  async fetchListings() {
    const perm = await this.checkPermission();
    const creds = this.getCredentialStatus();

    if (!perm.allowed) {
      return {
        success: false,
        rawListings: [],
        missingCredentials: creds.missingCredentials,
        error: `LEGAL RESTRICTION: ${perm.reason}. Authorized NestAway PMS / enterprise syndication agreement required.`,
      };
    }

    if (!creds.configured) {
      return {
        success: false,
        rawListings: [],
        missingCredentials: creds.missingCredentials,
        error: `CREDENTIALS MISSING: Configure ${creds.missingCredentials.join(', ')} in backend/.env.`,
      };
    }

    const res = await fetch(config.partners.nestawayFeedUrl, {
      headers: { Authorization: `Bearer ${config.partners.nestawayApiKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw new Error(`NestAway Partner Feed returned HTTP ${res.status}`);
    const data = await res.json();
    return { success: true, rawListings: Array.isArray(data?.listings) ? data.listings : Array.isArray(data) ? data : [], error: null };
  }

  normalizeListing(rawListing) {
    return {
      source: 'nestaway',
      sourceType: 'VERIFIED_PARTNER',
      posterCategory: 'PROPERTY_MANAGEMENT',
      originalListingId: String(rawListing.listingId || rawListing.id),
      sourceUrl: rawListing.url || null,
      title: rawListing.title,
      description: rawListing.description,
      category: rawListing.propertyType || rawListing.category,
      rent: rawListing.monthlyRent || rawListing.rent,
      deposit: rawListing.securityDeposit || rawListing.deposit || 0,
      bedrooms: rawListing.bhk || rawListing.bedrooms,
      bathrooms: rawListing.bathrooms || 1,
      carpetAreaSqft: rawListing.areaSqft || rawListing.carpetAreaSqft,
      builtUpAreaSqft: rawListing.builtUpAreaSqft || null,
      furnishing: rawListing.furnishing,
      parking: rawListing.parking || 'NONE',
      floorNumber: rawListing.floorNumber ?? 0,
      totalFloors: rawListing.totalFloors ?? 1,
      availableFrom: rawListing.availableFrom || new Date().toISOString().split('T')[0],
      amenities: rawListing.amenities || [],
      images: rawListing.images || [],
      location: {
        state: rawListing.state,
        district: rawListing.district || null,
        city: rawListing.city,
        locality: rawListing.locality,
        postalCode: rawListing.pincode || rawListing.postalCode,
        exactAddress: rawListing.address || null,
        latitude: rawListing.latitude,
        longitude: rawListing.longitude,
      },
      landlord: {
        name: rawListing.contactName || 'NestAway Partner Desk',
        phone: rawListing.contactPhone || null,
        email: rawListing.contactEmail || null,
        role: 'PROPERTY_MANAGEMENT',
        consentObtained: Boolean(rawListing.consentObtained),
      },
      verificationStatus: 'SOURCE_CONFIRMED',
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default NestAwayConnector;
