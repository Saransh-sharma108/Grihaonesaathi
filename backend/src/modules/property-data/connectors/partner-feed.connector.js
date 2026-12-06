// Griha Saathi — Authorized Partner Feed Connector
// Ingests structured partner data feeds under formal written syndication agreements

import BaseConnector from './base.connector.js';

export class PartnerFeedConnector extends BaseConnector {
  constructor() {
    super('partner_feed');
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    if (!perm.allowed) {
      return { success: false, rawListings: [], error: perm.reason };
    }

    // Supports injected feed batch or partner endpoint integration
    const rawListings = options.feedData || options.listings || [];

    return {
      success: true,
      rawListings,
      error: null
    };
  }

  normalizeListing(rawListing) {
    return {
      source: 'partner_feed',
      sourceType: 'VERIFIED_PARTNER',
      posterCategory: rawListing.posterCategory || 'PARTNER_SYNDICATE',
      originalListingId: String(rawListing.partnerListingId || rawListing.id),
      sourceUrl: rawListing.partnerUrl || `https://partners.grihasaathi.in/listings/${rawListing.partnerListingId || rawListing.id}`,
      title: rawListing.headline || rawListing.title,
      description: rawListing.summary || rawListing.description,
      category: rawListing.propertyType || rawListing.category,
      rent: rawListing.monthlyRent || rawListing.rent,
      deposit: rawListing.securityDeposit || rawListing.deposit,
      maintenance: rawListing.maintenanceCharges || rawListing.maintenance || 0,
      bedrooms: rawListing.bhk || rawListing.bedrooms,
      bathrooms: rawListing.baths || rawListing.bathrooms,
      balconies: rawListing.balconies || 0,
      carpetAreaSqft: rawListing.areaSqft || rawListing.carpetAreaSqft,
      furnishing: rawListing.furnishingStatus || rawListing.furnishing,
      parking: rawListing.parking || 'NONE',
      floorNumber: rawListing.floor ?? rawListing.floorNumber ?? 0,
      totalFloors: rawListing.totalFloors ?? 1,
      preferredTenants: rawListing.preferredTenants || [],
      availableFrom: rawListing.availableDate || rawListing.availableFrom || new Date().toISOString().split('T')[0],
      amenities: rawListing.amenitiesList || rawListing.amenities || [],
      images: rawListing.photos || rawListing.images || [],
      coverImage: rawListing.primaryPhoto || (rawListing.images && rawListing.images[0]) || null,
      isUnavailable: Boolean(rawListing.isUnavailable),
      location: {
        state: rawListing.state || rawListing.region,
        city: rawListing.city,
        locality: rawListing.locality,
        subLocality: rawListing.subLocality || null,
        postalCode: rawListing.pincode || rawListing.postalCode,
        exactAddress: rawListing.address || null,
        landmark: rawListing.landmark || null,
        latitude: rawListing.lat || rawListing.latitude,
        longitude: rawListing.lng || rawListing.longitude,
      },
      landlord: {
        name: rawListing.contactName || 'Authorized Partner Agency',
        phone: rawListing.contactNumber || rawListing.phone,
        role: rawListing.contactRole || 'AGENT',
        consentObtained: Boolean(rawListing.consentObtained),
      },
      verificationStatus: 'SOURCE_CONFIRMED',
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default PartnerFeedConnector;

