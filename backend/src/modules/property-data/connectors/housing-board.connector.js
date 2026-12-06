// Griha Saathi — Permitted Public Dataset & Housing Board Connector
// Integrates Data.gov.in Open Government Data (OGD) APIs and state housing board feeds when authorized.

import BaseConnector from './base.connector.js';
import config from '../../../config/env.js';

export class HousingBoardConnector extends BaseConnector {
  constructor() {
    super('housing_board');
  }

  getCredentialStatus() {
    const missingCredentials = [];
    if (!config.partners.dataGovInApiKey) missingCredentials.push('DATA_GOV_IN_API_KEY');
    return {
      configured: missingCredentials.length === 0,
      missingCredentials,
    };
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    if (!perm.allowed) {
      return { success: false, rawListings: [], error: perm.reason };
    }

    // Direct batch ingestion if permitted public records are passed explicitly
    if (Array.isArray(options.listings) && options.listings.length > 0) {
      return { success: true, rawListings: options.listings, error: null };
    }

    // Live Data.gov.in OGD API query if resourceId and DATA_GOV_IN_API_KEY are configured
    if (options.resourceId && config.partners.dataGovInApiKey) {
      const apiUrl = `https://api.data.gov.in/resource/${encodeURIComponent(options.resourceId)}?api-key=${encodeURIComponent(config.partners.dataGovInApiKey)}&format=json&limit=${options.limit || 25}`;
      const res = await fetch(apiUrl, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) {
        throw new Error(`Data.gov.in API returned HTTP ${res.status}`);
      }
      const payload = await res.json();
      return {
        success: true,
        rawListings: payload.records || [],
        error: null,
      };
    }

    return {
      success: true,
      rawListings: [],
      missingCredentials: this.getCredentialStatus().missingCredentials,
      error: null,
    };
  }

  normalizeListing(rawListing) {
    return {
      source: 'housing_board',
      sourceType: 'GOVT_HOUSING_BOARD',
      posterCategory: 'HOUSING_BOARD',
      originalListingId: String(rawListing.allotmentId || rawListing.id),
      sourceUrl: rawListing.gazetteUrl || rawListing.sourceUrl || 'https://data.gov.in',
      title: rawListing.title,
      description: rawListing.description,
      category: rawListing.propertyType || rawListing.category || 'APARTMENT',
      rent: rawListing.monthlyRent || rawListing.rent,
      deposit: rawListing.securityDeposit || rawListing.deposit || 0,
      maintenance: rawListing.maintenance || 0,
      bedrooms: rawListing.bhk || rawListing.bedrooms || 1,
      bathrooms: rawListing.bathrooms || 1,
      carpetAreaSqft: rawListing.areaSqft || rawListing.carpetAreaSqft || 600,
      furnishing: rawListing.furnishing || 'UNFURNISHED',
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
        postalCode: rawListing.postalCode || '110001',
        exactAddress: rawListing.exactAddress || null,
        latitude: rawListing.latitude,
        longitude: rawListing.longitude,
      },
      landlord: {
        name: rawListing.authorityName || 'State Housing Authority',
        phone: rawListing.contactPhone || null,
        role: 'HOUSING_BOARD',
        consentObtained: true,
      },
      verificationStatus: 'SOURCE_CONFIRMED',
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default HousingBoardConnector;
