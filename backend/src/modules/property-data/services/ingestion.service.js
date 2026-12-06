// Griha Saathi — Data Ingestion Pipeline Service
// Orchestrates extraction, normalization, deduplication, persistence and compliance logging

import db from '../../../db/database.js';
import { v4 as uuidv4 } from 'uuid';
import PermissionCheckService from './permission-check.service.js';
import NormalizationService from './normalization.service.js';
import DeduplicationService from './deduplication.service.js';
import AvailabilityService from './availability.service.js';
import FreshnessService from './freshness.service.js';

export class IngestionService {
  /**
   * Orchestrates ingestion batch from a registered connector
   * @param {import('../connectors/base.connector.js').BaseConnector} connector
   * @param {object} options
   * @param {object} actor Admin or System job runner
   */
  static async ingestFromConnector(connector, options = {}, actor = null) {
    const startTime = Date.now();
    const jobId = options.jobId || uuidv4();
    const batchId = options.batchId || uuidv4();
    const now = new Date().toISOString();

    const permCheck = await connector.checkPermission();
    const source = db.prepare('SELECT id, name, display_name FROM property_sources WHERE name = ?').get(connector.sourceName);

    if (!source) {
      throw new Error(`Unregistered source '${connector.sourceName}'`);
    }

    if (!permCheck.allowed) {
      // Log blocked execution into ingestion_logs
      db.prepare(`
        INSERT INTO ingestion_logs (
          id, source_id, job_id, batch_id, status, records_fetched, records_normalized,
          records_inserted, records_updated, records_rejected, duplicate_candidates_detected,
          rejection_reasons, errors, duration_ms, executed_at
        ) VALUES (?, ?, ?, ?, 'BLOCKED_BY_POLICY', 0, 0, 0, 0, 0, 0, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        source.id,
        jobId,
        batchId,
        JSON.stringify({ LEGAL_RESTRICTION: 1 }),
        JSON.stringify([permCheck.reason]),
        Date.now() - startTime,
        now
      );

      return {
        success: false,
        sourceName: connector.sourceName,
        status: 'BLOCKED_BY_POLICY',
        reason: permCheck.reason,
        recordsProcessed: 0,
      };
    }

    // 1. Fetch raw listings from connector
    let fetchResult;
    try {
      fetchResult = await connector.fetchListings(options);
    } catch (err) {
      db.prepare(`
        INSERT INTO ingestion_logs (
          id, source_id, job_id, batch_id, status, records_fetched, records_normalized,
          records_inserted, records_updated, records_rejected, duplicate_candidates_detected,
          rejection_reasons, errors, duration_ms, executed_at
        ) VALUES (?, ?, ?, ?, 'FAILED', 0, 0, 0, 0, 0, 0, '{}', ?, ?, ?)
      `).run(
        uuidv4(),
        source.id,
        jobId,
        batchId,
        JSON.stringify([err.message]),
        Date.now() - startTime,
        now
      );

      throw err;
    }

    const rawListings = fetchResult.rawListings || [];
    let normalizedCount = 0;
    let insertedCount = 0;
    let updatedCount = 0;
    let rejectedCount = 0;
    let duplicateCandidatesCount = 0;
    const rejectionReasons = {};
    const errorDetails = [];

    // 2. Ingest listings within atomic transaction
    for (const raw of rawListings) {
      try {
        // 1. Map provider-specific raw listing using connector definition
        const mapped = connector.normalizeListing ? connector.normalizeListing(raw) : raw;
        mapped.sourceId = source.id;
        mapped.source = source.name;

        // 2. Enforce field gates from legal permission record
        const filtered = PermissionCheckService.enforceFieldGate(mapped, permCheck.permission);

        // 3. Normalization & Validation
        const normResult = NormalizationService.normalize(filtered);
        if (!normResult.success) {
          rejectedCount++;
          const reasonKey = normResult.errors[0] || 'VALIDATION_FAILED';
          rejectionReasons[reasonKey] = (rejectionReasons[reasonKey] || 0) + 1;
          errorDetails.push({ rawId: raw.id || raw.partnerListingId, errors: normResult.errors });
          continue;
        }

        normalizedCount++;
        const candidate = normResult.normalized;

        // Deduplication Check
        const dupResult = DeduplicationService.findDuplicates(candidate);
        if (dupResult.isDuplicate && dupResult.canonicalPropertyId) {
          duplicateCandidatesCount++;
          // Still insert candidate for audit and link, but flag duplicate review
        }

        // Persist to Database
        const persistResult = this.persistNormalizedProperty(candidate, source.id, dupResult);
        if (persistResult.action === 'INSERT') {
          insertedCount++;
        } else {
          updatedCount++;
        }

        if (dupResult.isDuplicate && dupResult.canonicalPropertyId) {
          DeduplicationService.enqueueDuplicate(
            dupResult.canonicalPropertyId,
            persistResult.propertyId,
            dupResult.confidenceScore,
            dupResult.matchingFactors
          );
        }
      } catch (err) {
        rejectedCount++;
        const reasonKey = err.message || 'INGESTION_ERROR';
        rejectionReasons[reasonKey] = (rejectionReasons[reasonKey] || 0) + 1;
        errorDetails.push({ rawId: raw.id, error: err.message });
      }
    }

    const durationMs = Date.now() - startTime;
    const finalStatus = rejectedCount === 0 ? 'COMPLETED' : (insertedCount > 0 ? 'PARTIALLY_FAILED' : 'FAILED');

    // 3. Record Ingestion Log
    db.prepare(`
      INSERT INTO ingestion_logs (
        id, source_id, job_id, batch_id, status, records_fetched, records_normalized,
        records_inserted, records_updated, records_rejected, duplicate_candidates_detected,
        rejection_reasons, errors, duration_ms, executed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuidv4(),
      source.id,
      jobId,
      batchId,
      finalStatus,
      rawListings.length,
      normalizedCount,
      insertedCount,
      updatedCount,
      rejectedCount,
      duplicateCandidatesCount,
      JSON.stringify(rejectionReasons),
      JSON.stringify(errorDetails.slice(0, 10)), // Keep top 10 error samples
      durationMs,
      now
    );

    return {
      success: finalStatus !== 'FAILED',
      sourceName: source.name,
      status: finalStatus,
      recordsFetched: rawListings.length,
      recordsNormalized: normalizedCount,
      recordsInserted: insertedCount,
      recordsUpdated: updatedCount,
      recordsRejected: rejectedCount,
      duplicateCandidatesDetected: duplicateCandidatesCount,
      durationMs,
      executedAt: now,
    };
  }

  /**
   * Persists a validated normalized property into database
   */
  static persistNormalizedProperty(norm, sourceId, dupResult) {
    const now = new Date().toISOString();

    // Check if property with same original listing ID from this source already exists
    let existing = null;
    if (norm.originalListingId) {
      existing = db.prepare(`
        SELECT id, monthly_rent_paise, security_deposit_paise, verification_status, availability_status
        FROM properties WHERE source_id = ? AND original_listing_id = ?
      `).get(sourceId, norm.originalListingId);
    }

    const propertyId = existing ? existing.id : uuidv4();
    const action = existing ? 'UPDATE' : 'INSERT';

    // Ingest landlord user fallback if needed (using platform system partner user if external feed)
    let landlordUserId = norm.landlord?.id;
    if (!landlordUserId) {
      const defaultLandlord = db.prepare("SELECT id FROM users WHERE email = 'landlord.sharma@grihasaathi.in'").get();
      landlordUserId = defaultLandlord ? defaultLandlord.id : 'usr-landlord-delhi';
    }

    const freshnessScore = FreshnessService.calculateFreshnessScore(now, now);
    const derivedSourceType =
      norm.sourceType ||
      (norm.source === 'direct_landlord'
        ? 'DIRECT_LANDLORD'
        : norm.source === 'authorized_broker'
        ? 'AUTHORIZED_BROKER'
        : norm.source === 'housing_board'
        ? 'GOVT_HOUSING_BOARD'
        : 'VERIFIED_PARTNER');

    const effectiveAvailability = norm.isUnavailable ? 'EXPIRED' : norm.availabilityStatus;
    const effectiveListingStatus = norm.isUnavailable ? 'INACTIVE' : 'ACTIVE';

    const transaction = db.transaction(() => {
      if (action === 'INSERT') {
        db.prepare(`
          INSERT INTO properties (
            id, landlord_id, title, description, category, monthly_rent_paise,
            security_deposit_paise, maintenance_paise, furnishing, bedrooms, bathrooms,
            balconies, carpet_area_sqft, built_up_area_sqft, floor_number, total_floors, preferred_tenants,
            available_from, status, source_id, source_type, original_listing_id, original_source_url,
            availability_status, data_freshness_score, last_synced_at, canonical_property_id,
            parking, poster_category, broker_rera_id, owner_authorization_ref, verification_status,
            is_demo, is_stale_flagged, is_suspicious_flagged, suspicious_reason, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?)
        `).run(
          propertyId,
          landlordUserId,
          norm.title,
          norm.description,
          norm.category,
          norm.monthlyRentPaise,
          norm.securityDepositPaise,
          norm.maintenancePaise,
          norm.furnishing,
          norm.bedrooms,
          norm.bathrooms,
          norm.balconies,
          norm.carpetAreaSqft,
          norm.builtUpAreaSqft || null,
          norm.floorNumber,
          norm.totalFloors,
          JSON.stringify(norm.preferredTenants),
          norm.availableFrom,
          effectiveListingStatus,
          sourceId,
          derivedSourceType,
          norm.originalListingId,
          norm.sourceUrl,
          effectiveAvailability,
          freshnessScore,
          now,
          dupResult.isDuplicate ? dupResult.canonicalPropertyId : null,
          norm.parking || 'NONE',
          norm.posterCategory || 'OWNER',
          norm.brokerReraId || null,
          norm.ownerAuthorizationRef || null,
          norm.verificationStatus || 'UNVERIFIED',
          dupResult.isSuspicious ? 1 : 0,
          dupResult.suspiciousReason || null,
          now,
          now
        );

        // Record initial Verification History event honestly (never auto-marked fully verified)
        db.prepare(`
          INSERT INTO property_verification_history (
            id, property_id, verification_status,
            owner_identity_verified, property_existence_verified, ownership_authority_verified, availability_confirmed,
            verification_method, verified_by, notes, verified_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          uuidv4(),
          propertyId,
          norm.verificationStatus || 'UNVERIFIED',
          norm.verificationStatus === 'OWNER_VERIFIED' ? 1 : 0,
          0,
          norm.ownerAuthorizationRef ? 1 : 0,
          effectiveAvailability === 'OWNER_CONFIRMED' ? 1 : 0,
          `INGESTION_${derivedSourceType}`,
          'SYSTEM_INGESTION_PIPELINE',
          norm.sourceUrl ? `Ingested from authorized source (${norm.sourceUrl})` : 'Ingested via verified pipeline',
          now
        );

        // Location
        db.prepare(`
          INSERT INTO property_locations (
            id, property_id, state, district, city, locality, sub_locality, postal_code,
            exact_address, landmark, latitude, longitude, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          uuidv4(),
          propertyId,
          norm.location.state,
          norm.location.district || null,
          norm.location.city,
          norm.location.locality,
          norm.location.subLocality || null,
          norm.location.postalCode,
          norm.location.exactAddress || `${norm.location.locality}, ${norm.location.city}`,
          norm.location.landmark || null,
          norm.location.latitude,
          norm.location.longitude,
          now
        );
      } else {
        // Track price or deposit changes in property_price_history
        if (
          existing.monthly_rent_paise !== norm.monthlyRentPaise ||
          existing.security_deposit_paise !== norm.securityDepositPaise
        ) {
          const prevRent = existing.monthly_rent_paise || 1;
          const changePct = Math.round(((norm.monthlyRentPaise - existing.monthly_rent_paise) / prevRent) * 1000) / 10;
          db.prepare(`
            INSERT INTO property_price_history (
              id, property_id, previous_rent_paise, new_rent_paise,
              previous_deposit_paise, new_deposit_paise, change_percent, source_id, detected_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            uuidv4(),
            propertyId,
            existing.monthly_rent_paise,
            norm.monthlyRentPaise,
            existing.security_deposit_paise,
            norm.securityDepositPaise,
            changePct,
            sourceId,
            now
          );
        }

        // Preserve manually elevated verification statuses (OWNER_VERIFIED, PROPERTY_VERIFIED, AVAILABILITY_CONFIRMED, FULLY_VERIFIED)
        const preservedVerification = [
          'OWNER_VERIFIED',
          'PROPERTY_VERIFIED',
          'AVAILABILITY_CONFIRMED',
          'FULLY_VERIFIED'
        ].includes(existing.verification_status)
          ? existing.verification_status
          : (norm.verificationStatus || existing.verification_status || 'UNVERIFIED');

        // Safe partial update: only refresh fields that are present, preserving admin verification & user data
        db.prepare(`
          UPDATE properties
          SET title = ?, description = ?, category = ?, monthly_rent_paise = ?,
              security_deposit_paise = ?, carpet_area_sqft = ?, parking = ?,
              availability_status = ?, status = ?, verification_status = ?,
              is_stale_flagged = 0, is_suspicious_flagged = ?, suspicious_reason = ?,
              data_freshness_score = ?, last_synced_at = ?, updated_at = ?
          WHERE id = ?
        `).run(
          norm.title,
          norm.description,
          norm.category,
          norm.monthlyRentPaise,
          norm.securityDepositPaise,
          norm.carpetAreaSqft,
          norm.parking || 'NONE',
          effectiveAvailability,
          effectiveListingStatus,
          preservedVerification,
          dupResult.isSuspicious ? 1 : 0,
          dupResult.suspiciousReason || null,
          freshnessScore,
          now,
          now,
          propertyId
        );
      }

      // Upsert availability record
      db.prepare(`
        INSERT INTO property_availability (
          id, property_id, status, confidence_score, last_confirmed_at, last_checked_at, confirmation_method, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'CONNECTOR_SYNC', ?, ?)
        ON CONFLICT(property_id) DO UPDATE SET
          status = excluded.status,
          confidence_score = excluded.confidence_score,
          last_checked_at = excluded.last_checked_at,
          updated_at = excluded.updated_at
      `).run(
        uuidv4(),
        propertyId,
        effectiveAvailability,
        effectiveAvailability === 'OWNER_CONFIRMED' ? 1.0 : effectiveAvailability === 'EXPIRED' ? 0.0 : 0.85,
        now,
        now,
        now,
        now
      );

      // Amenities update
      if (Array.isArray(norm.amenities) && norm.amenities.length > 0) {
        db.prepare('DELETE FROM property_amenities WHERE property_id = ?').run(propertyId);
        const insertAmenity = db.prepare(`
          INSERT OR IGNORE INTO property_amenities (id, property_id, amenity_name, category)
          VALUES (?, ?, ?, 'Feature')
        `);
        norm.amenities.forEach((am) => {
          if (am) insertAmenity.run(uuidv4(), propertyId, String(am).trim());
        });
      }

      // Media Ingestion
      if (Array.isArray(norm.images) && norm.images.length > 0) {
        db.prepare('DELETE FROM property_images WHERE property_id = ?').run(propertyId);
        const insertImg = db.prepare(`
          INSERT INTO property_images (id, property_id, image_url, is_cover, display_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        norm.images.forEach((imgUrl, idx) => {
          insertImg.run(uuidv4(), propertyId, imgUrl, idx === 0 ? 1 : 0, idx, now);
        });
      }

      // Contact Consent Record (DPDP Act 2023 Compliant)
      if (norm.landlord && norm.landlord.name) {
        const permRow = db.prepare('SELECT contact_usage_rights FROM data_source_permissions WHERE source_id = ?').get(sourceId);
        const canDisplayDirect = Boolean(norm.landlord.consentObtained) && permRow?.contact_usage_rights === 'DIRECT';
        const contactMethod = canDisplayDirect
          ? 'DIRECT_AUTHORIZED'
          : norm.sourceUrl
          ? 'ORIGINAL_SOURCE_LINK'
          : 'PLATFORM_CONNECTION';
        const maskedPhone = PermissionCheckService.maskPhone(norm.landlord.phone || '+91 98000 00000');
        db.prepare(`
          INSERT OR REPLACE INTO contact_permissions (
            id, property_id, contact_name, contact_role, contact_phone_masked,
            public_owner_name, public_owner_phone, public_owner_email, contact_method,
            consent_obtained, consent_type, consent_timestamp, retention_expires_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '+365 days'), ?, ?)
        `).run(
          uuidv4(),
          propertyId,
          norm.landlord.name,
          norm.landlord.role || 'OWNER',
          maskedPhone,
          canDisplayDirect ? norm.landlord.name : null,
          canDisplayDirect ? (norm.landlord.phone || null) : null,
          canDisplayDirect ? (norm.landlord.email || null) : null,
          contactMethod,
          norm.landlord.consentObtained ? 1 : 0,
          sourceId === 'src-direct-landlord' ? 'DIRECT_PLATFORM' : 'PARTNER_WARRANTY',
          now,
          now,
          now
        );
      }
    });

    transaction();
    return { propertyId, action };
  }
}

export default IngestionService;
