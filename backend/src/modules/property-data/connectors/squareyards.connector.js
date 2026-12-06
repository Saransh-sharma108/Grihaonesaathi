// Griha Saathi — Square Yards Authorized Partner API Connector
// Strictly prohibited from scraping, bypassing Akamai WAF, or accessing protected pages.
// Executes only when BOTH legal permission is APPROVED AND commercial API credentials exist.

import BaseConnector from './base.connector.js';
import config from '../../../config/env.js';

export class SquareYardsConnector extends BaseConnector {
  constructor() {
    super('squareyards');
  }

  getCredentialStatus() {
    const missingCredentials = [];
    if (!config.partners.squareyardsApiKey) missingCredentials.push('SQUAREYARDS_API_KEY');
    if (!config.partners.squareyardsFeedUrl) missingCredentials.push('SQUAREYARDS_FEED_URL');
    return {
      configured: missingCredentials.length === 0,
      missingCredentials,
    };
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    const creds = this.getCredentialStatus();

    if (!perm.allowed) {
      return {
        success: false,
        rawListings: [],
        missingCredentials: creds.missingCredentials,
        error: `LEGAL RESTRICTION: ${perm.reason}. Formal developer/partner feed agreement with Square Yards (connect@squareyards.com) required.`,
      };
    }

    if (!creds.configured) {
      return {
        success: false,
        rawListings: [],
        missingCredentials: creds.missingCredentials,
        error: `CREDENTIALS MISSING: Configure ${creds.missingCredentials.join(', ')} in backend/.env to pull authorized Square Yards inventory feeds.`,
      };
    }

    const res = await fetch(config.partners.squareyardsFeedUrl, {
      headers: {
        Authorization: `Bearer ${config.partners.squareyardsApiKey}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      throw new Error(`Square Yards Partner Feed returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawListings = Array.isArray(data?.listings) ? data.listings : Array.isArray(data) ? data : [];
    return { success: true, rawListings, error: null };
  }

  normalizeListing(rawListing) {
    return {
      source: 'squareyards',
      sourceType: 'VERIFIED_PARTNER',
      posterCategory: rawListing.postedBy === 'DEVELOPER' ? 'DEVELOPER' : 'PARTNER_SYNDICATE',
      originalListingId: String(rawListing.listingId || rawListing.id),
      sourceUrl: rawListing.url || null,
      title: rawListing.title,
      description: rawListing.description,
      category: rawListing.propertyType || rawListing.category,
      rent: rawListing.monthlyRent || rawListing.rent,
      deposit: rawListing.securityDeposit || rawListing.deposit || 0,
      maintenance: rawListing.maintenance || 0,
      bedrooms: rawListing.bhk || rawListing.bedrooms,
      bathrooms: rawListing.bathrooms || 1,
      carpetAreaSqft: rawListing.areaSqft || rawListing.carpetAreaSqft,
      furnishing: rawListing.furnishing,
      parking: rawListing.parking || 'NONE',
      floorNumber: rawListing.floorNumber ?? 0,
      totalFloors: rawListing.totalFloors ?? 1,
      availableFrom: rawListing.availableFrom || new Date().toISOString().split('T')[0],
      amenities: rawListing.amenities || [],
      images: rawListing.images || [],
      isUnavailable: Boolean(rawListing.isUnavailable),
      location: {
        state: rawListing.state,
        district: rawListing.district || null,
        city: rawListing.city,
        locality: rawListing.locality,
        subLocality: rawListing.subLocality || null,
        postalCode: rawListing.pincode || rawListing.postalCode,
        exactAddress: rawListing.address || null,
        landmark: rawListing.landmark || null,
        latitude: rawListing.latitude,
        longitude: rawListing.longitude,
      },
      landlord: {
        name: rawListing.contactName || 'Square Yards Partner Desk',
        phone: rawListing.contactPhone || null,
        email: rawListing.contactEmail || null,
        role: 'PARTNER_SYNDICATE',
        consentObtained: Boolean(rawListing.consentObtained),
      },
      verificationStatus: 'SOURCE_CONFIRMED',
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default SquareYardsConnector;
