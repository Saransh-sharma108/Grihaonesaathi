// Griha Saathi — Authorized Broker Connector
// Accepts RERA-registered or owner-authorized broker listings with explicit authorization reference.

import BaseConnector from './base.connector.js';

export class AuthorizedBrokerConnector extends BaseConnector {
  constructor() {
    super('authorized_broker');
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    if (!perm.allowed) {
      return { success: false, rawListings: [], error: perm.reason };
    }

    const rawListings = Array.isArray(options.listings) ? options.listings : [];
    const authorizedListings = rawListings.filter(
      (item) => Boolean(item.ownerAuthorizationRef || item.brokerReraId)
    );

    return {
      success: true,
      rawListings: authorizedListings,
      rejectedUnauthorizedCount: rawListings.length - authorizedListings.length,
      error: null,
    };
  }

  normalizeListing(rawListing) {
    return {
      source: 'authorized_broker',
      sourceType: 'AUTHORIZED_BROKER',
      posterCategory: 'AUTHORIZED_BROKER',
      brokerReraId: rawListing.brokerReraId || null,
      ownerAuthorizationRef: rawListing.ownerAuthorizationRef || null,
      originalListingId: String(rawListing.brokerListingId || rawListing.id || `brk-${Date.now()}`),
      sourceUrl: rawListing.listingUrl || null,
      title: rawListing.title,
      description: rawListing.description,
      category: rawListing.propertyType || rawListing.category,
      rent: rawListing.monthlyRent || rawListing.rent,
      deposit: rawListing.securityDeposit || rawListing.deposit,
      maintenance: rawListing.maintenance || 0,
      bedrooms: rawListing.bhk || rawListing.bedrooms,
      bathrooms: rawListing.bathrooms,
      balconies: rawListing.balconies || 0,
      carpetAreaSqft: rawListing.areaSqft || rawListing.carpetAreaSqft,
      furnishing: rawListing.furnishingStatus || rawListing.furnishing,
      parking: rawListing.parking || 'NONE',
      floorNumber: rawListing.floorNumber ?? 0,
      totalFloors: rawListing.totalFloors ?? 1,
      preferredTenants: rawListing.preferredTenants || [],
      availableFrom: rawListing.availableFrom || new Date().toISOString().split('T')[0],
      amenities: rawListing.amenities || [],
      images: rawListing.images || [],
      imageUsageRights: rawListing.imageUsageRights || 'BROKER_AUTHORIZED',
      isUnavailable: Boolean(rawListing.isUnavailable),
      location: {
        state: rawListing.state,
        city: rawListing.city,
        locality: rawListing.locality,
        subLocality: rawListing.subLocality || null,
        postalCode: rawListing.postalCode || rawListing.pincode,
        exactAddress: rawListing.exactAddress || null,
        landmark: rawListing.landmark || null,
        latitude: rawListing.latitude ?? rawListing.lat,
        longitude: rawListing.longitude ?? rawListing.lng,
      },
      landlord: {
        id: rawListing.landlordUserId || null,
        name: rawListing.contactName || rawListing.brokerName || 'Authorized Broker',
        phone: rawListing.contactPhone || rawListing.phone,
        email: rawListing.contactEmail || null,
        role: 'AUTHORIZED_BROKER',
        consentObtained: Boolean(rawListing.consentObtained && (rawListing.ownerAuthorizationRef || rawListing.brokerReraId)),
      },
      // Brokers start as SOURCE_CONFIRMED (never auto-promoted to OWNER_VERIFIED without owner/doc verification)
      verificationStatus: rawListing.ownerAuthorizationRef ? 'SOURCE_CONFIRMED' : 'UNVERIFIED',
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default AuthorizedBrokerConnector;
