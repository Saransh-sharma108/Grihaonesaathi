import test from 'node:test';
import assert from 'node:assert';
import { db, initDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';
import syncEngine from '../src/modules/property-data/jobs/sync-engine.js';
import AdminService from '../src/services/adminService.js';
import PropertyService from '../src/services/propertyService.js';
import SourceRegistryService from '../src/modules/property-data/services/source-registry.service.js';

test('Griha Saathi — Real Property Data Acquisition & Ingestion Pipeline Suite', async (t) => {
  initDatabase();
  await seedDatabase();

  const createdPropertyIds = [];
  const createdLogIds = [];

  t.after(() => {
    // Clean up test-inserted listings and verification/duplicate logs so production inventory remains clean
    for (const id of createdPropertyIds) {
      db.prepare('DELETE FROM property_verification_history WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM duplicate_review_queue WHERE candidate_property_id = ? OR canonical_property_id = ?').run(id, id);
      db.prepare('DELETE FROM property_price_history WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM property_availability WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM availability_history WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM contact_permissions WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM property_images WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM property_amenities WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM property_locations WHERE property_id = ?').run(id);
      db.prepare('DELETE FROM properties WHERE id = ?').run(id);
    }
  });

  await t.test('1. Schema and 16 Registered Sources Covering All 10 Partner Portals', async () => {
    const cols = db.prepare('PRAGMA table_info(properties)').all().map((c) => c.name);
    for (const reqCol of ['parking', 'poster_category', 'broker_rera_id', 'owner_authorization_ref', 'verification_status', 'is_stale_flagged', 'is_suspicious_flagged', 'built_up_area_sqft']) {
      assert.ok(cols.includes(reqCol), `Missing column ${reqCol}`);
    }

    const locCols = db.prepare('PRAGMA table_info(property_locations)').all().map((c) => c.name);
    assert.ok(locCols.includes('district'), 'Missing district column on property_locations');

    const sources = SourceRegistryService.getAllSources();
    assert.ok(sources.length >= 16, 'Expected at least 16 registered sources including all 10 external portals');

    const portalChecks = [
      ['99acres', 'NINETY_NINE_ACRES_API_KEY'],
      ['magicbricks', 'MAGICBRICKS_API_KEY'],
      ['housing', 'HOUSING_PARTNER_TOKEN'],
      ['nobroker', null],
      ['squareyards', 'SQUAREYARDS_API_KEY'],
      ['nestaway', 'NESTAWAY_API_KEY'],
      ['makaan', 'MAKAAN_PARTNER_TOKEN'],
      ['realestateindia', 'REALESTATEINDIA_API_KEY'],
      ['commonfloor', 'COMMONFLOOR_API_KEY'],
      ['proptiger', 'PROPTIGER_PARTNER_TOKEN'],
    ];

    for (const [name, expectedCred] of portalChecks) {
      const src = sources.find((s) => s.name === name);
      assert.ok(src, `Missing source ${name}`);
      assert.ok(['BLOCKED', 'DISABLED'].includes(src.permissionStatus), `${name} should be BLOCKED/DISABLED by default`);
      if (expectedCred) {
        assert.ok(src.missingCredentials.includes(expectedCred), `Expected ${expectedCred} for ${name}`);
      }
    }
  });

  await t.test('2. Legal Policy Gate Blocks Unauthorized Partner Feeds Across All 10 Portals', async () => {
    for (const portal of ['99acres', 'squareyards', 'nestaway', 'makaan', 'realestateindia', 'commonfloor', 'proptiger']) {
      await assert.rejects(
        async () => {
          await syncEngine.runSyncJobNow(portal);
        },
        /Access blocked by legal policy/
      );
    }
  });

  await t.test('3. Authorized Broker Ingestion Preserves Honest Verification Status (Never Auto-Owner-Verified)', async () => {
    const extId = `test-brk-${Date.now()}`;
    const res = await syncEngine.runSyncJobNow('authorized_broker', {
      listings: [
        {
          brokerListingId: extId,
          ownerAuthorizationRef: 'AUTH-HR-2026-991',
          brokerReraId: 'HARERA-GGM-1042',
          title: 'Test Authorized Broker 2 BHK in Sector 56 Gurugram',
          description: 'Authorized broker test listing with parking and RERA ref.',
          propertyType: 'APARTMENT',
          monthlyRent: 28000,
          securityDeposit: 56000,
          bedrooms: 2,
          bathrooms: 2,
          areaSqft: 1120,
          furnishingStatus: 'SEMI_FURNISHED',
          parking: 'CAR_COVERED',
          floorNumber: 4,
          totalFloors: 12,
          state: 'Haryana',
          city: 'Gurugram',
          locality: 'Sector 56',
          postalCode: '122011',
          latitude: 28.4255,
          longitude: 77.0985,
          contactName: 'RERA Authorized Realty',
          contactPhone: '+919811100000',
          consentObtained: true,
        },
        {
          // Unauthorized broker payload (no RERA / no ownerAuthorizationRef) should be excluded by connector
          brokerListingId: `${extId}-unauth`,
          title: 'Unauthorized Listing Should Skip',
          monthlyRent: 20000,
          state: 'Punjab',
          city: 'Ludhiana',
          locality: 'Model Town',
          postalCode: '141002',
          latitude: 30.8942,
          longitude: 75.8398,
        },
      ],
    });

    assert.strictEqual(res.status, 'COMPLETED');
    assert.strictEqual(res.result.recordsInserted, 1);

    const inserted = db.prepare('SELECT * FROM properties WHERE original_listing_id = ?').get(extId);
    assert.ok(inserted);
    createdPropertyIds.push(inserted.id);

    // Crucial Verification Rule check:
    assert.strictEqual(inserted.verification_status, 'SOURCE_CONFIRMED');
    assert.notStrictEqual(inserted.verification_status, 'OWNER_VERIFIED');
    assert.strictEqual(inserted.poster_category, 'AUTHORIZED_BROKER');
    assert.strictEqual(inserted.parking, 'CAR_COVERED');
  });

  await t.test('4. Automated Refresh Detects Price Changes & Records Price History', async () => {
    const extId = `test-brk-${Date.now()}-price`;
    const initialRes = await syncEngine.runSyncJobNow('authorized_broker', {
      listings: [
        {
          brokerListingId: extId,
          ownerAuthorizationRef: 'AUTH-PB-2026-210',
          title: 'Test 3 BHK in Phase 7 Mohali',
          description: 'Clean Mohali 3 BHK listing for price history test.',
          propertyType: 'APARTMENT',
          monthlyRent: 25000,
          securityDeposit: 50000,
          bedrooms: 3,
          bathrooms: 2,
          areaSqft: 1450,
          furnishing: 'SEMI_FURNISHED',
          parking: 'BOTH',
          state: 'Punjab',
          city: 'Mohali (SAS Nagar)',
          locality: 'Phase 7',
          postalCode: '160062',
          latitude: 30.7134,
          longitude: 76.7179,
          contactName: 'Authorized Broker Punjab',
          contactPhone: '+919876500001',
          consentObtained: true,
        },
      ],
    });

    assert.strictEqual(initialRes.result.recordsInserted, 1);
    const prop = db.prepare('SELECT id FROM properties WHERE original_listing_id = ?').get(extId);
    createdPropertyIds.push(prop.id);

    // Second periodic sync with updated rent (₹25,000 -> ₹26,500)
    const updateRes = await syncEngine.runSyncJobNow('authorized_broker', {
      listings: [
        {
          brokerListingId: extId,
          ownerAuthorizationRef: 'AUTH-PB-2026-210',
          title: 'Test 3 BHK in Phase 7 Mohali',
          description: 'Clean Mohali 3 BHK listing for price history test.',
          propertyType: 'APARTMENT',
          monthlyRent: 26500,
          securityDeposit: 50000,
          bedrooms: 3,
          bathrooms: 2,
          areaSqft: 1450,
          furnishing: 'SEMI_FURNISHED',
          parking: 'BOTH',
          state: 'Punjab',
          city: 'Mohali (SAS Nagar)',
          locality: 'Phase 7',
          postalCode: '160062',
          latitude: 30.7134,
          longitude: 76.7179,
          contactName: 'Authorized Broker Punjab',
          contactPhone: '+919876500001',
          consentObtained: true,
        },
      ],
    });

    assert.strictEqual(updateRes.result.recordsUpdated, 1);

    const detail = PropertyService.getById(prop.id);
    assert.strictEqual(detail.monthlyRentRupees, 26500);
    assert.ok(Array.isArray(detail.priceHistory) && detail.priceHistory.length === 1);
    assert.strictEqual(detail.priceHistory[0].previousRentRupees, 25000);
    assert.strictEqual(detail.priceHistory[0].newRentRupees, 26500);
    assert.strictEqual(detail.priceHistory[0].changePercent, 6);
  });

  await t.test('5. Admin Moderation Lifecycle (Verify, Update, Deactivate) & Public Inventory Summary', () => {
    const propId = createdPropertyIds[0];
    assert.ok(propId);

    // Admin verifies owner & property after reviewing documents
    const verified = AdminService.updateListing(propId, {
      verificationStatus: 'PROPERTY_VERIFIED',
      availabilityStatus: 'OWNER_CONFIRMED',
      status: 'ACTIVE',
    });
    assert.strictEqual(verified.verificationStatus, 'PROPERTY_VERIFIED');

    // Admin deactivates expired listing
    const deactivated = AdminService.updateListing(propId, {
      status: 'INACTIVE',
      availabilityStatus: 'EXPIRED',
    });
    assert.strictEqual(deactivated.status, 'INACTIVE');
    assert.strictEqual(deactivated.availabilityStatus, 'EXPIRED');

    // Public summary returns live counts for all 5 approved target regions
    const summary = PropertyService.getInventorySummary();
    assert.strictEqual(summary.targetStates.length, 5);
    assert.ok(summary.totalActive >= 50);
  });

  await t.test('7. Strict 5-Region Restriction Rejects Out-of-Region Submissions, Bulk Imports & Unapproved Cities', async () => {
    const { propertyCreateSchema } = await import('../src/validators/propertyValidators.js');

    // Out-of-region bulk import must be rejected
    const extRejectId = `test-rej-${Date.now()}`;
    const rejImport = await syncEngine.runSyncJobNow('authorized_broker', {
      listings: [
        {
          brokerListingId: extRejectId,
          ownerAuthorizationRef: 'AUTH-MH-2026-001',
          title: 'Rejected Out-of-Region Mumbai Apartment',
          description: 'Must be rejected because Maharashtra is outside the 5 approved regions.',
          propertyType: 'APARTMENT',
          monthlyRent: 45000,
          bedrooms: 2,
          bathrooms: 2,
          areaSqft: 1000,
          state: 'Maharashtra',
          city: 'Mumbai',
          locality: 'Bandra West',
          postalCode: '400050',
          latitude: 19.0596,
          longitude: 72.8295,
        },
      ],
    });
    assert.strictEqual(rejImport.result.recordsRejected, 1);
    assert.strictEqual(rejImport.result.recordsInserted, 0);
    const shouldNotExist = db.prepare('SELECT id FROM properties WHERE original_listing_id = ?').get(extRejectId);
    assert.strictEqual(shouldNotExist, undefined);

    // Direct property submission outside 5 regions must fail Zod validation and PropertyService.create
    const invalidPayload = {
      title: 'Invalid Bengaluru Test Listing Must Reject',
      description: 'Should fail validation because Karnataka is outside the 5 approved regions.',
      category: 'APARTMENT',
      monthlyRentRupees: 35000,
      securityDepositRupees: 70000,
      carpetAreaSqft: 1100,
      availableFrom: '2026-12-10',
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c'],
      location: {
        state: 'Karnataka',
        city: 'Bengaluru',
        locality: 'Indiranagar',
        postalCode: '560038',
        exactAddress: '100 Feet Road, Indiranagar',
        latitude: 12.9784,
        longitude: 77.6408,
      },
    };
    const parsedOut = propertyCreateSchema.safeParse(invalidPayload);
    assert.strictEqual(parsedOut.success, false);
    assert.throws(() => PropertyService.create('usr-landlord-delhi', invalidPayload), /only accepts properties ONLY|not permitted/i);

    // Search filter for non-approved region returns empty, and full search contains only 5 regions
    const outSearch = PropertyService.search({ state: 'Maharashtra' });
    assert.strictEqual(outSearch.properties.length, 0);

    const allSearch = PropertyService.search({ limit: 100 });
    const allowedStates = new Set(['Delhi (NCT)', 'Haryana', 'Punjab', 'Himachal Pradesh', 'Jammu & Kashmir']);
    for (const p of allSearch.properties) {
      assert.ok(allowedStates.has(p.location.state), `Unexpected state in search results: ${p.location.state}`);
    }
  });

  await t.test('6. Property Management & Developer Connectors, 4-Check FULLY_VERIFIED Workflow, District & Filters', async () => {
    const extPmcId = `test-pmc-${Date.now()}`;
    const extDevId = `test-dev-${Date.now()}`;

    const pmcRes = await syncEngine.runSyncJobNow('property_management', {
      listings: [
        {
          unitId: extPmcId,
          managementAgreementRef: 'PMS-HP-2026-88',
          title: 'Test Managed 2 BHK Cottage near Palampur Tea Gardens',
          description: 'Authorized institutional PMS listing with district and consent.',
          propertyType: 'INDEPENDENT_HOUSE',
          monthlyRent: 22000,
          securityDeposit: 44000,
          bedrooms: 2,
          bathrooms: 2,
          areaSqft: 1180,
          furnishingStatus: 'FULLY_FURNISHED',
          parking: 'CAR_OPEN',
          state: 'Himachal Pradesh',
          district: 'Kangra',
          city: 'Palampur',
          locality: 'Bundla Estate',
          postalCode: '176061',
          latitude: 32.1109,
          longitude: 76.5363,
          companyName: 'Kangra Hills Property Management',
          contactPhone: '+919816000088',
          contactEmail: 'leasing@kangrahillspms.example',
          consentObtained: true,
        },
      ],
    });
    assert.strictEqual(pmcRes.result.recordsInserted, 1);

    const pmcProp = db.prepare('SELECT id FROM properties WHERE original_listing_id = ?').get(extPmcId);
    assert.ok(pmcProp);
    createdPropertyIds.push(pmcProp.id);

    // Search filters by locality & furnishing & source confirmed verificationStatus
    const searchRes = PropertyService.search({
      state: 'Himachal Pradesh',
      locality: 'Bundla',
      furnishing: 'FULLY_FURNISHED',
      verificationStatus: 'SOURCE_CONFIRMED',
    });
    assert.ok(searchRes.properties.some((p) => p.id === pmcProp.id));

    // Elevate via 4 explicit verification checks -> should auto-promote to FULLY_VERIFIED + record history
    const fullyVerified = AdminService.updateListing(pmcProp.id, {
      ownerIdentityVerified: true,
      propertyExistenceVerified: true,
      ownershipAuthorityVerified: true,
      availabilityConfirmed: true,
      verificationNotes: 'Verified Aadhaar/PAN KYC, Himachal jamabandi deed, PMS agreement, and live occupancy status.',
      adminEmail: 'admin@grihasaathi.in',
    });
    assert.strictEqual(fullyVerified.verificationStatus, 'FULLY_VERIFIED');

    const detail = PropertyService.getById(pmcProp.id);
    assert.strictEqual(detail.location.district, 'Kangra');
    assert.strictEqual(detail.verificationStatus, 'FULLY_VERIFIED');
    assert.ok(detail.verificationHistory.length >= 2);
    assert.strictEqual(detail.verificationHistory[0].verificationStatus, 'FULLY_VERIFIED');
    assert.strictEqual(detail.publicOwner?.contactUsageRights, 'DIRECT');
    assert.strictEqual(detail.publicOwner?.phone, '+919816000088');

    // Developer Inventory suspicious-rent anomaly detection (e.g., 3 BHK with INR 2500 rent)
    const devRes = await syncEngine.runSyncJobNow('developer_inventory', {
      listings: [
        {
          unitCode: extDevId,
          reraProjectId: 'RERA-HR-2026-990',
          title: 'Test Suspicious Outlier Developer Flat',
          description: 'Developer unit testing suspicious extreme low rent flag.',
          propertyType: 'APARTMENT',
          monthlyRent: 2500,
          bedrooms: 3,
          bathrooms: 2,
          areaSqft: 1500,
          state: 'Haryana',
          district: 'Sonipat',
          city: 'Sonipat',
          locality: 'Sector 14',
          postalCode: '131001',
          latitude: 28.9931,
          longitude: 77.0151,
          developerName: 'NCR Realty Developers',
          consentObtained: false,
        },
      ],
    });
    assert.strictEqual(devRes.result.recordsInserted, 1);
    const devProp = db.prepare('SELECT id, is_suspicious_flagged, suspicious_reason FROM properties WHERE original_listing_id = ?').get(extDevId);
    assert.ok(devProp);
    createdPropertyIds.push(devProp.id);
    assert.strictEqual(devProp.is_suspicious_flagged, 1);
    assert.ok(devProp.suspicious_reason.includes('SUSPICIOUS_RENT_FOR_3BHK'));
  });
});
