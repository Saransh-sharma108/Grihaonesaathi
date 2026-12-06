// Griha Saathi — Magicbricks Authorized Partner Feed Connector
// Strictly prohibited from scraping, bypassing CAPTCHAs, or accessing restricted pages.
// Executes only when BOTH legal permission is APPROVED AND commercial API credentials exist.

import BaseConnector from './base.connector.js';
import config from '../../../config/env.js';

export class MagicbricksConnector extends BaseConnector {
  constructor() {
    super('magicbricks');
  }

  getCredentialStatus() {
    const missingCredentials = [];
    if (!config.partners.magicbricksApiKey) missingCredentials.push('MAGICBRICKS_API_KEY');
    if (!config.partners.magicbricksFeedUrl) missingCredentials.push('MAGICBRICKS_FEED_URL');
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
        error: `LEGAL RESTRICTION: ${perm.reason}. Commercial data syndication agreement with Magicbricks (Times Internet) required.`,
      };
    }

    if (!creds.configured) {
      return {
        success: false,
        rawListings: [],
        missingCredentials: creds.missingCredentials,
        error: `CREDENTIALS MISSING: Configure ${creds.missingCredentials.join(', ')} in backend/.env to pull the authorized Magicbricks partner feed.`,
      };
    }

    const res = await fetch(config.partners.magicbricksFeedUrl, {
      headers: {
        'X-API-Key': config.partners.magicbricksApiKey,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      throw new Error(`Magicbricks Partner Feed returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawListings = Array.isArray(data?.listings) ? data.listings : Array.isArray(data) ? data : [];
    return {
      success: true,
      rawListings,
      error: null,
    };
  }

  normalizeListing(rawListing) {
    return {
      source: 'magicbricks',
      sourceType: 'VERIFIED_PARTNER',
      posterCategory: rawListing.postedBy === 'BROKER' ? 'AUTHORIZED_BROKER' : 'PARTNER_SYNDICATE',
      originalListingId: String(rawListing.mbId || rawListing.id),
      sourceUrl: rawListing.url || null,
      title: rawListing.title,
      description: rawListing.description,
      category: rawListing.propertyType || rawListing.category,
      rent: rawListing.monthlyRent || rawListing.rent,
      deposit: rawListing.securityDeposit || rawListing.deposit || 0,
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
      location: {
        state: rawListing.state,
        city: rawListing.city,
        locality: rawListing.locality,
        postalCode: rawListing.pincode || rawListing.postalCode,
        exactAddress: rawListing.address || null,
        latitude: rawListing.latitude,
        longitude: rawListing.longitude,
      },
      landlord: {
        name: rawListing.contactName || 'Magicbricks Authorized Partner',
        phone: rawListing.contactPhone || null,
        role: 'PARTNER_SYNDICATE',
        consentObtained: Boolean(rawListing.consentObtained),
      },
      verificationStatus: 'SOURCE_CONFIRMED',
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default MagicbricksConnector;
