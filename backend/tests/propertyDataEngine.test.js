// Griha Saathi — Nationwide Real Estate Data Acquisition & Intelligence Engine Test Suite
// Exhaustively verifies legal permissions, disabled connectors, normalization, geo-bounds, deduplication, and DPDP contact protection

import test from 'node:test';
import assert from 'node:assert';
import { v4 as uuidv4 } from 'uuid';
import request from 'supertest';
import { createApp } from '../src/app.js';
import db, { initDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';
import AuthService from '../src/services/authService.js';
import MailerService from '../src/services/mailerService.js';
import LocationValidationService from '../src/modules/property-data/services/location-validation.service.js';
import NormalizationService from '../src/modules/property-data/services/normalization.service.js';
import PermissionCheckService from '../src/modules/property-data/services/permission-check.service.js';
import DeduplicationService from '../src/modules/property-data/services/deduplication.service.js';
import AvailabilityService from '../src/modules/property-data/services/availability.service.js';
import FreshnessService from '../src/modules/property-data/services/freshness.service.js';
import IngestionService from '../src/modules/property-data/services/ingestion.service.js';
import syncEngine from '../src/modules/property-data/jobs/sync-engine.js';
import NinetyNineAcresConnector from '../src/modules/property-data/connectors/ninety-nine-acres.connector.js';
import MagicbricksConnector from '../src/modules/property-data/connectors/magicbricks.connector.js';
import HousingConnector from '../src/modules/property-data/connectors/housing.connector.js';
import NoBrokerConnector from '../src/modules/property-data/connectors/nobroker.connector.js';
import MockPartnerConnector from '../src/modules/property-data/connectors/mock-partner.connector.js';

test('Nationwide Real Estate Data Acquisition & Intelligence Engine', async (t) => {
  initDatabase();
  await seedDatabase();
  const app = createApp();

  async function createVerifiedAccount(role) {
    const originalSendOtpEmail = MailerService.sendOtpEmail;
    let otp;
    MailerService.sendOtpEmail = async (message) => {
      otp = message.otp;
      return { success: true, mode: 'test' };
    };
    try {
      const email = `property-data-${role.toLowerCase()}-${uuidv4()}@example.test`;
      const password = 'TestPassword@123';
      const registration = await AuthService.register({
        email,
        password,
        confirmPassword: password,
        fullName: `Property Test ${role}`,
        phone: '+91 9876543210',
        role,
        termsAccepted: true,
      });
      const result = await AuthService.verifyEmailOtp({
        sessionToken: registration.sessionToken,
        otp,
      });
      return { email, password, userId: result.user.id };
    } finally {
      MailerService.sendOtpEmail = originalSendOtpEmail;
    }
  }

  const adminAccount = await createVerifiedAccount('RENTER');
  const renterAccount = await createVerifiedAccount('RENTER');
  const now = new Date().toISOString();
  db.prepare('INSERT INTO user_roles (id, user_id, role, assigned_at) VALUES (?, ?, ?, ?)')
    .run(uuidv4(), adminAccount.userId, 'ADMIN', now);
  db.prepare("UPDATE users SET active_role = 'ADMIN' WHERE id = ?").run(adminAccount.userId);

  // Obtain authenticated test accounts for role-based API checks.
  const adminLogin = await request(app)
    .post('/api/v1/auth/login')
    .send({
      email: adminAccount.email,
      password: adminAccount.password,
    });
  assert.strictEqual(adminLogin.status, 200);
  const adminCookie = adminLogin.headers['set-cookie'].map((cookie) => cookie.split(';')[0]).join('; ');
  assert.ok(adminCookie.includes('access_token='), 'Admin session cookie should be set');

  const renterLogin = await request(app)
    .post('/api/v1/auth/login')
    .send({
      email: renterAccount.email,
      password: renterAccount.password,
    });
  assert.strictEqual(renterLogin.status, 200);
  const renterCookie = renterLogin.headers['set-cookie'].map((cookie) => cookie.split(';')[0]).join('; ');
  assert.ok(renterCookie.includes('access_token='), 'Renter session cookie should be set');

  // =========================================================================
  // 1. LEGAL & PERMISSION CONTROL TESTS
  // =========================================================================
  await t.test('Competitor connectors default to DISABLED and refuse extraction', async () => {
    const connectors = [
      new NinetyNineAcresConnector(),
      new MagicbricksConnector(),
      new HousingConnector(),
      new NoBrokerConnector(),
    ];

    for (const connector of connectors) {
      const perm = await connector.checkPermission();
      assert.strictEqual(perm.allowed, false, `${connector.sourceName} must not be allowed without written authorization`);
      assert.ok(['DISABLED', 'BLOCKED'].includes(perm.permission.permissionStatus));

      // Attempting to fetch must safely report the restriction and never make network calls
      const fetchResult = await connector.fetchListings();
      assert.strictEqual(fetchResult.success, false);
      assert.ok(fetchResult.error.includes('LEGAL RESTRICTION'));
      assert.strictEqual(fetchResult.rawListings.length, 0);
    }
  });

  await t.test('Field gates strip unpermitted attributes and enforce DPDP contact masking', async () => {
    const rawListing = {
      id: 'ext-999',
      title: 'Luxury 3 BHK Penthouse',
      rent: 85000,
      deposit: 170000,
      contactPhone: '+91 98110 99887',
      contactEmail: 'owner.private@gmail.com',
      images: ['https://example.com/img1.jpg', 'https://example.com/img2.jpg'],
      internalCrmId: 'CONFIDENTIAL-CRM-001',
    };

    // Permission with MASKED_ONLY contact rights and THUMBNAIL_ONLY image rights
    const mockPerm = {
      permittedFields: ['title', 'rent', 'deposit', 'images', 'contactPhone'],
      imageUsageRights: 'THUMBNAIL_ONLY',
      contactUsageRights: 'MASKED_ONLY',
    };

    const sanitized = PermissionCheckService.enforceFieldGate(rawListing, mockPerm);

    assert.strictEqual(sanitized.title, 'Luxury 3 BHK Penthouse');
    assert.strictEqual(sanitized.rent, 85000);
    assert.strictEqual(sanitized.internalCrmId, undefined, 'Unpermitted fields must be stripped');
    assert.strictEqual(sanitized.contactEmail, undefined, 'Unpermitted email must be stripped');
    assert.strictEqual(sanitized.images.length, 1, 'Only thumbnail image must be retained');
    assert.ok(sanitized.contactPhone.includes('***'), 'Phone must be masked with asterisks');
  });

  // =========================================================================
  // 2. DATA NORMALIZATION TESTS
  // =========================================================================
  await t.test('Normalization sanitizes Indian currencies, categories and area units', () => {
    // Money parsing
    assert.strictEqual(NormalizationService.normalizeMoney('45k').rupees, 45000);
    assert.strictEqual(NormalizationService.normalizeMoney('₹ 1.2 Lakh').rupees, 120000);
    assert.strictEqual(NormalizationService.normalizeMoney('55,000 / month').rupees, 55000);
    assert.strictEqual(NormalizationService.normalizeMoney(60000).paise, 6000000);

    // Categories
    assert.strictEqual(NormalizationService.normalizeCategory('Multistorey Flat'), 'APARTMENT');
    assert.strictEqual(NormalizationService.normalizeCategory('Independent Kothi Floor'), 'INDEPENDENT_HOUSE');
    assert.strictEqual(NormalizationService.normalizeCategory('Girls PG with Food'), 'PG');
    assert.strictEqual(NormalizationService.normalizeCategory('1 RK Studio Flat'), 'STUDIO');

    // Furnishing
    assert.strictEqual(NormalizationService.normalizeFurnishing('Semi-Furnished'), 'SEMI_FURNISHED');
    assert.strictEqual(NormalizationService.normalizeFurnishing('Fully Furnished'), 'FULLY_FURNISHED');
    assert.strictEqual(NormalizationService.normalizeFurnishing('Bare Shell'), 'UNFURNISHED');

    // Area conversion
    assert.strictEqual(NormalizationService.normalizeAreaSqft(100, 'sqm'), 1076);
    assert.strictEqual(NormalizationService.normalizeAreaSqft(200, 'sqyd'), 1800);
  });

  // =========================================================================
  // 3. GEOGRAPHIC VALIDATION & INDIAN TERRITORY TESTS
  // =========================================================================
  await t.test('Location validator accepts all Indian states and rejects coordinates outside India', () => {
    // Valid states across India
    assert.strictEqual(LocationValidationService.normalizeState('Delhi').valid, true);
    assert.strictEqual(LocationValidationService.normalizeState('Maharashtra').valid, true);
    assert.strictEqual(LocationValidationService.normalizeState('Karnataka').valid, true);
    assert.strictEqual(LocationValidationService.normalizeState('Jammu and Kashmir').valid, true);

    // Invalid states
    assert.strictEqual(LocationValidationService.normalizeState('California').valid, false);
    assert.strictEqual(LocationValidationService.normalizeState('Lahore').valid, false);

    // Coordinates within India (Delhi, Mumbai, Bengaluru, Srinagar)
    assert.strictEqual(LocationValidationService.validateCoordinates(28.5494, 77.2001).valid, true);
    assert.strictEqual(LocationValidationService.validateCoordinates(19.0760, 72.8777).valid, true);
    assert.strictEqual(LocationValidationService.validateCoordinates(12.9716, 77.5946).valid, true);
    assert.strictEqual(LocationValidationService.validateCoordinates(34.0837, 74.7973).valid, true);

    // Rejection of foreign / null island coordinates
    assert.strictEqual(LocationValidationService.validateCoordinates(0, 0).valid, false);
    assert.strictEqual(LocationValidationService.validateCoordinates(51.5074, -0.1278).valid, false, 'London must be rejected');
    assert.strictEqual(LocationValidationService.validateCoordinates(40.7128, -74.0060).valid, false, 'New York must be rejected');

    // PIN code validation (6 digits, no starting 0)
    assert.strictEqual(LocationValidationService.validatePinCode('110016').valid, true);
    assert.strictEqual(LocationValidationService.validatePinCode('010016').valid, false);
    assert.strictEqual(LocationValidationService.validatePinCode('1100').valid, false);
  });

  // =========================================================================
  // 4. DEDUPLICATION ENGINE TESTS
  // =========================================================================
  await t.test('Deduplication algorithm computes match confidence and flags duplicates', () => {
    const candidate = {
      bedrooms: 3,
      category: 'APARTMENT',
      monthlyRentPaise: 4800000, // ₹48,000 (Close to Hauz Khas Floor ₹48,000)
      carpetAreaSqft: 1800,
      location: {
        latitude: 28.5495, // Within 15 meters of Hauz Khas seeded listing (28.5494)
        longitude: 77.2002, // Within 15 meters of Hauz Khas seeded listing (77.2001)
      }
    };

    const result = DeduplicationService.findDuplicates(candidate);
    assert.strictEqual(result.isDuplicate, true, 'High proximity + same BHK + rent match should flag duplicate');
    assert.ok(result.confidenceScore >= 0.75);
    assert.ok(result.canonicalPropertyId);
    assert.ok(result.matchingFactors.length >= 3);
  });

  // =========================================================================
  // 5. INGESTION PIPELINE & REAL AVAILABILITY TESTS
  // =========================================================================
  await t.test('Authorized mock partner connector successfully ingests and tracks availability', async () => {
    const mockConnector = new MockPartnerConnector();
    const result = await IngestionService.ingestFromConnector(mockConnector, {}, { id: adminAccount.userId });

    assert.strictEqual(result.success, true);
    assert.strictEqual(result.recordsNormalized, 1);
    assert.ok(result.recordsInserted >= 1 || result.recordsUpdated >= 1);

    // Verify listing is searchable in database
    const ingestedProp = db.prepare(`
      SELECT p.*, pa.status as avail_status, pa.confidence_score
      FROM properties p
      JOIN property_availability pa ON p.id = pa.property_id
      WHERE p.source_id = 'src-partner-feed' AND p.original_listing_id = 'mock-p-101'
    `).get();

    assert.ok(ingestedProp, 'Ingested property should exist in database');
    assert.strictEqual(ingestedProp.avail_status, 'PARTNER_SUPPLIED');
    assert.strictEqual(ingestedProp.bedrooms, 3);
    assert.strictEqual(ingestedProp.monthly_rent_paise, 4500000);
  });

  await t.test('Availability state transitions append immutable history entries', () => {
    const prop = db.prepare("SELECT id FROM properties LIMIT 1").get();
    assert.ok(prop);

    // Update availability to AVAILABILITY_UNCONFIRMED
    AvailabilityService.updateAvailability(
      prop.id,
      'AVAILABILITY_UNCONFIRMED',
      'TEST_SUITE_DEMOTION',
      { id: adminAccount.userId, role: 'ADMIN' },
      'Verification trial run'
    );

    const updated = AvailabilityService.getAvailability(prop.id);
    assert.strictEqual(updated.status, 'AVAILABILITY_UNCONFIRMED');

    // Verify history audit trail
    const history = db.prepare(`
      SELECT * FROM availability_history WHERE property_id = ? ORDER BY created_at DESC LIMIT 1
    `).get(prop.id);
    assert.ok(history);
    assert.strictEqual(history.new_status, 'AVAILABILITY_UNCONFIRMED');
    assert.strictEqual(history.trigger_event, 'TEST_SUITE_DEMOTION');

    // Restore to OWNER_CONFIRMED
    AvailabilityService.updateAvailability(
      prop.id,
      'OWNER_CONFIRMED',
      'DIRECT_LANDLORD',
      { id: adminAccount.userId, role: 'ADMIN' }
    );
  });

  // =========================================================================
  // 6. REST API ENDPOINTS & RBAC SECURITY TESTS
  // =========================================================================
  await t.test('GET /api/v1/property-data/sources returns all registered sources', async () => {
    const res = await request(app)
      .get('/api/v1/property-data/sources')
      .set('Cookie', adminCookie);

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 6);

    const ninetyNineAcres = res.body.data.find(s => s.name === '99acres');
    assert.ok(ninetyNineAcres);
    assert.ok(['DISABLED', 'BLOCKED'].includes(ninetyNineAcres.permissionStatus));
  });

  await t.test('GET /api/v1/property-data/quality returns data freshness and availability distribution', async () => {
    const res = await request(app)
      .get('/api/v1/property-data/quality')
      .set('Cookie', adminCookie);

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.totalListings > 0);
    assert.ok(res.body.data.availabilityDistribution);
    assert.ok(Array.isArray(res.body.data.sourceBreakdown));
  });

  await t.test('Non-admin users are strictly FORBIDDEN from management endpoints', async () => {
    // Non-admin attempting to update permission status
    const permRes = await request(app)
      .patch('/api/v1/property-data/sources/src-99acres/permission')
      .set('Cookie', renterCookie)
      .send({ permissionStatus: 'APPROVED' });

    assert.strictEqual(permRes.status, 403);
    assert.strictEqual(permRes.body.success, false);
    assert.strictEqual(permRes.body.error.code, 'FORBIDDEN');

    // Non-admin attempting to trigger sync job
    const syncRes = await request(app)
      .post('/api/v1/property-data/sources/src-partner-feed/sync')
      .set('Cookie', renterCookie);

    assert.strictEqual(syncRes.status, 403);
    assert.strictEqual(syncRes.body.success, false);
  });

  await t.test('Admin can trigger authorized sync and view job execution records', async () => {
    const syncRes = await request(app)
      .post('/api/v1/property-data/sources/src-partner-feed/sync')
      .set('Cookie', adminCookie)
      .send({ listings: [] });

    if (syncRes.status !== 200) {
      console.error('syncRes error details:', syncRes.body);
    }
    assert.strictEqual(syncRes.status, 200);
    assert.strictEqual(syncRes.body.success, true);
    assert.ok(syncRes.body.data.jobId);

    // View jobs list
    const jobsRes = await request(app)
      .get('/api/v1/property-data/jobs')
      .set('Cookie', adminCookie);

    assert.strictEqual(jobsRes.status, 200);
    assert.ok(Array.isArray(jobsRes.body.data));
    assert.ok(jobsRes.body.data.length > 0);
  });

  await t.test('Admin cannot sync a DISABLED source without permission approval', async () => {
    const syncRes = await request(app)
      .post('/api/v1/property-data/sources/src-99acres/sync')
      .set('Cookie', adminCookie);

    assert.strictEqual(syncRes.status, 400);
    assert.strictEqual(syncRes.body.success, false);
    assert.ok(syncRes.body.error.message.includes('legal policy'));
  });
});
