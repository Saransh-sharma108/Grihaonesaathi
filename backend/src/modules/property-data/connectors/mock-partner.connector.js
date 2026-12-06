// Griha Saathi — Mock Partner Connector (Testing Only)
// Isolated connector strictly for automated test suites; never used for real production data

import BaseConnector from './base.connector.js';

export class MockPartnerConnector extends BaseConnector {
  constructor(customPermissionCheck = null) {
    super('partner_feed');
    this.customPermissionCheck = customPermissionCheck;
  }

  async checkPermission() {
    if (this.customPermissionCheck) {
      return this.customPermissionCheck();
    }
    return super.checkPermission();
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    if (!perm.allowed) {
      return { success: false, rawListings: [], error: perm.reason };
    }

    const testFixtures = options.fixtures || [
      {
        partnerListingId: 'mock-p-101',
        headline: 'Modern 3 BHK in Cyber City',
        summary: 'Spacious verified apartment with wooden flooring and park view',
        propertyType: 'APARTMENT',
        monthlyRent: 45000,
        securityDeposit: 90000,
        bhk: 3,
        baths: 3,
        areaSqft: 1850,
        furnishingStatus: 'SEMI_FURNISHED',
        state: 'Haryana',
        city: 'Gurugram',
        locality: 'DLF Phase 2',
        pincode: '122002',
        lat: 28.4893,
        lng: 77.0878,
        photos: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00'],
        contactName: 'Rohit Verma',
        contactNumber: '+91 98110 55667',
        consentObtained: true,
      }
    ];

    return {
      success: true,
      rawListings: testFixtures,
      error: null
    };
  }

  normalizeListing(raw) {
    return {
      source: 'partner_feed',
      originalListingId: raw.partnerListingId,
      sourceUrl: `https://mock.partners.local/listings/${raw.partnerListingId}`,
      title: raw.headline,
      description: raw.summary,
      category: raw.propertyType,
      rent: raw.monthlyRent,
      deposit: raw.securityDeposit,
      maintenance: 0,
      bedrooms: raw.bhk,
      bathrooms: raw.baths,
      balconies: 1,
      carpetAreaSqft: raw.areaSqft,
      furnishing: raw.furnishingStatus,
      floorNumber: 5,
      totalFloors: 14,
      preferredTenants: ['FAMILY', 'WORKING_PROFESSIONALS'],
      availableFrom: new Date().toISOString().split('T')[0],
      amenities: ['LIFT', 'PARKING', 'POWER_BACKUP'],
      images: raw.photos || [],
      coverImage: (raw.photos && raw.photos[0]) || null,
      location: {
        state: raw.state,
        city: raw.city,
        locality: raw.locality,
        postalCode: raw.pincode,
        latitude: raw.lat,
        longitude: raw.lng,
      },
      landlord: {
        name: raw.contactName,
        phone: raw.contactNumber,
        role: 'AGENT',
        consentObtained: Boolean(raw.consentObtained),
      },
      availabilityStatus: 'PARTNER_SUPPLIED',
    };
  }
}

export default MockPartnerConnector;

