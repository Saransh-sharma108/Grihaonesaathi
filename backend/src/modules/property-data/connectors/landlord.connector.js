// Griha Saathi — Direct Landlord Connector
// First-party submission channel for verified Indian landlords

import BaseConnector from './base.connector.js';

export class LandlordConnector extends BaseConnector {
  constructor() {
    super('direct_landlord');
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    if (!perm.allowed) {
      return { success: false, rawListings: [], error: perm.reason };
    }

    // Direct submissions are pushed synchronously through UI/API forms.
    // fetchListings provides an administrative query interface over pending submissions.
    return {
      success: true,
      rawListings: options.listings || [],
      error: null
    };
  }

  normalizeListing(rawListing) {
    return {
      source: 'direct_landlord',
      originalListingId: rawListing.id || null,
      sourceUrl: null,
      title: rawListing.title,
      description: rawListing.description,
      category: rawListing.category,
      rent: rawListing.monthlyRentRupees || rawListing.monthly_rent_paise,
      deposit: rawListing.securityDepositRupees || rawListing.security_deposit_paise,
      maintenance: rawListing.maintenanceRupees || 0,
      bedrooms: rawListing.bedrooms,
      bathrooms: rawListing.bathrooms,
      balconies: rawListing.balconies || 0,
      carpetAreaSqft: rawListing.carpetAreaSqft,
      furnishing: rawListing.furnishing,
      floorNumber: rawListing.floorNumber || 0,
      totalFloors: rawListing.totalFloors || 1,
      preferredTenants: rawListing.preferredTenants || [],
      availableFrom: rawListing.availableFrom,
      amenities: rawListing.amenities || [],
      images: rawListing.images || [],
      coverImage: rawListing.coverImage || null,
      location: rawListing.location,
      landlord: {
        id: rawListing.landlordId,
        name: rawListing.landlordName,
        phone: rawListing.landlordPhone,
        role: 'OWNER',
        consentObtained: true,
      },
      availabilityStatus: 'OWNER_CONFIRMED',
    };
  }
}

export default LandlordConnector;

