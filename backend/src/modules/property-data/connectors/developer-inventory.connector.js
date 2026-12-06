// Griha Saathi — Builder & Developer Rental Inventory Connector
// Ingests authorized ready-to-move rental inventories from RERA-registered builders & developers.

import BaseConnector from './base.connector.js';

export class DeveloperInventoryConnector extends BaseConnector {
  constructor() {
    super('developer_inventory');
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    if (!perm.allowed) {
      return { success: false, rawListings: [], error: perm.reason };
    }

    const rawListings = Array.isArray(options.listings) ? options.listings : [];
    const authorized = rawListings.filter(
      (item) => Boolean(item.reraProjectId || item.ownerAuthorizationRef)
    );

    return {
      success: true,
      rawListings: authorized,
      rejectedUnauthorizedCount: rawListings.length - authorized.length,
      error: null,
    };
  }

  normalizeListing(rawListing) {
    return {
      source: 'developer_inventory',
      sourceType: 'VERIFIED_PARTNER',
      posterCategory: 'DEVELOPER',
      brokerReraId: rawListing.reraProjectId || null,
      ownerAuthorizationRef: rawListing.ownerAuthorizationRef || rawListing.reraProjectId || null,
      originalListingId: String(rawListing.unitCode || rawListing.id || `dev-${Date.now()}`),
      sourceUrl: rawListing.projectUrl || rawListing.listingUrl || null,
      title: rawListing.title,
      description: rawListing.description,
      category: rawListing.propertyType || rawListing.category,
      rent: rawListing.monthlyRent || rawListing.rent,
      deposit: rawListing.securityDeposit || rawListing.deposit || 0,
      maintenance: rawListing.maintenance || 0,
      bedrooms: rawListing.bhk || rawListing.bedrooms,
      bathrooms: rawListing.bathrooms || 1,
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
      imageUsageRights: rawListing.imageUsageRights || 'DEVELOPER_LICENSED',
      isUnavailable: Boolean(rawListing.isUnavailable),
      location: {
        state: rawListing.state,
        district: rawListing.district || null,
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
        name: rawListing.developerName || rawListing.contactName || 'Authorized Developer Desk',
        phone: rawListing.contactPhone || rawListing.phone || null,
        email: rawListing.contactEmail || null,
        role: 'DEVELOPER',
        consentObtained: Boolean(rawListing.consentObtained),
      },
      verificationStatus: rawListing.reraProjectId || rawListing.ownerAuthorizationRef ? 'SOURCE_CONFIRMED' : 'UNVERIFIED',
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default DeveloperInventoryConnector;
