import db from '../db/database.js';
import { v4 as uuidv4 } from 'uuid';
import { APPROVED_STATE_SQL_NAMES } from '../constants/regions.js';

const APPROVED_SQL_PLACEHOLDERS = APPROVED_STATE_SQL_NAMES.map(() => '?').join(', ');

export class AdminService {
  static getPlatformStats() {
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const totalLandlords = db.prepare("SELECT COUNT(*) as count FROM user_roles WHERE role = 'LANDLORD'").get().count;
    const totalRenters = db.prepare("SELECT COUNT(*) as count FROM user_roles WHERE role = 'RENTER'").get().count;
    const totalProperties = db.prepare('SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL').get().count;
    const activeListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE status = 'ACTIVE' AND deleted_at IS NULL").get().count;
    const availableListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE status = 'ACTIVE' AND deleted_at IS NULL AND COALESCE(availability_status, 'OWNER_CONFIRMED') != 'EXPIRED'").get().count;
    const expiredListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND (availability_status = 'EXPIRED' OR status = 'EXPIRED')").get().count;
    const staleListings = db.prepare('SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND is_stale_flagged = 1').get().count;
    const suspiciousListings = db.prepare('SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND is_suspicious_flagged = 1').get().count;
    const pendingDuplicates = db.prepare("SELECT COUNT(*) as count FROM duplicate_review_queue WHERE status = 'PENDING_REVIEW'").get().count;
    const failedImports = db.prepare("SELECT COUNT(*) as count FROM ingestion_logs WHERE status IN ('FAILED', 'PARTIALLY_FAILED', 'BLOCKED_BY_POLICY')").get().count;
    const pendingOwnerVerification = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND COALESCE(verification_status, 'UNVERIFIED') IN ('UNVERIFIED', 'SOURCE_CONFIRMED')").get().count;
    const verifiedListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND COALESCE(verification_status, 'UNVERIFIED') IN ('OWNER_VERIFIED', 'PROPERTY_VERIFIED', 'AVAILABILITY_CONFIRMED', 'FULLY_VERIFIED')").get().count;
    const ownerVerifiedListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND COALESCE(verification_status, 'UNVERIFIED') = 'OWNER_VERIFIED'").get().count;
    const fullyVerifiedListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND COALESCE(verification_status, 'UNVERIFIED') = 'FULLY_VERIFIED'").get().count;
    const unverifiedListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND COALESCE(verification_status, 'UNVERIFIED') = 'UNVERIFIED'").get().count;
    const activeDeals = db.prepare('SELECT COUNT(*) as count FROM rental_deals').get().count;
    const pendingVerifications = db.prepare("SELECT COUNT(*) as count FROM verification_requests WHERE status IN ('CONSENT_PENDING', 'DOCUMENTS_PENDING', 'SUBMITTED', 'UNDER_REVIEW')").get().count;
    const activeNegotiations = db.prepare("SELECT COUNT(*) as count FROM negotiations WHERE current_status IN ('PENDING', 'COUNTEROFFER_RECEIVED')").get().count;

    const regionalBreakdown = db.prepare(`
      SELECT pl.state, COUNT(p.id) as listing_count
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.deleted_at IS NULL
        AND LOWER(TRIM(pl.state)) IN (${APPROVED_SQL_PLACEHOLDERS})
      GROUP BY pl.state
      ORDER BY listing_count DESC
    `).all(...APPROVED_STATE_SQL_NAMES);

    const stateCityBreakdown = db.prepare(`
      SELECT pl.state, pl.city, COUNT(p.id) as listing_count
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.deleted_at IS NULL
        AND LOWER(TRIM(pl.state)) IN (${APPROVED_SQL_PLACEHOLDERS})
      GROUP BY pl.state, pl.city
      ORDER BY pl.state ASC, listing_count DESC
    `).all(...APPROVED_STATE_SQL_NAMES);

    const flaggedMissingStateCount = db.prepare(`
      SELECT COUNT(p.id) as count
      FROM properties p
      LEFT JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.deleted_at IS NULL AND (pl.state IS NULL OR TRIM(pl.state) = '')
    `).get().count;

    const verificationBreakdown = db.prepare(`
      SELECT COALESCE(verification_status, 'UNVERIFIED') as verification_status, COUNT(id) as count
      FROM properties
      WHERE deleted_at IS NULL
      GROUP BY verification_status
    `).all();

    return {
      totalUsers,
      totalLandlords,
      totalRenters,
      totalProperties,
      activeListings,
      availableListings,
      expiredListings,
      staleListings,
      suspiciousListings,
      pendingDuplicates,
      failedImports,
      pendingOwnerVerification,
      verifiedListings,
      ownerVerifiedListings,
      fullyVerifiedListings,
      unverifiedListings,
      activeDeals,
      pendingVerifications,
      activeNegotiations,
      regionalBreakdown,
      stateCityBreakdown,
      verificationBreakdown,
      flaggedMissingStateCount,
    };
  }

  static getListingsForModeration() {
    const rows = db.prepare(`
      SELECT p.*, pl.state, pl.city, pl.locality,
             u.full_name as landlord_name, u.email as landlord_email,
             s.display_name as source_display_name
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN property_sources s ON p.source_id = s.id
      WHERE p.deleted_at IS NULL
      ORDER BY p.created_at DESC
    `).all();

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      monthlyRentRupees: Math.round(r.monthly_rent_paise / 100),
      securityDepositRupees: Math.round(r.security_deposit_paise / 100),
      landlordName: r.landlord_name,
      landlordEmail: r.landlord_email,
      state: r.state,
      city: r.city,
      locality: r.locality,
      location: `${r.locality}, ${r.city}, ${r.state}`,
      status: r.status,
      verificationStatus: r.verification_status || 'UNVERIFIED',
      availabilityStatus: r.availability_status || 'OWNER_CONFIRMED',
      posterCategory: r.poster_category || 'OWNER',
      parking: r.parking || 'NONE',
      isStaleFlagged: Boolean(r.is_stale_flagged),
      isSuspiciousFlagged: Boolean(r.is_suspicious_flagged),
      suspiciousReason: r.suspicious_reason || null,
      sourceDisplayName: r.source_display_name || 'Direct Landlord',
      originalSourceUrl: r.original_source_url || null,
      lastSyncedAt: r.last_synced_at || r.updated_at,
      rejectionReason: r.rejection_reason,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  static updateListingStatus(propertyId, status, rejectionReason = null) {
    db.prepare(`
      UPDATE properties SET status = ?, rejection_reason = ?, updated_at = ? WHERE id = ?
    `).run(status, rejectionReason || null, new Date().toISOString(), propertyId);

    return { propertyId, status, rejectionReason };
  }

  static updateListing(propertyId, updates = {}) {
    const existing = db.prepare('SELECT * FROM properties WHERE id = ?').get(propertyId);
    if (!existing) {
      const error = new Error('Property listing not found.');
      error.statusCode = 404;
      throw error;
    }

    const ownerVerified = updates.ownerIdentityVerified ? 1 : 0;
    const propertyExists = updates.propertyExistenceVerified ? 1 : 0;
    const authorityVerified = updates.ownershipAuthorityVerified ? 1 : 0;
    const availConfirmed = updates.availabilityConfirmed ? 1 : 0;
    const allFourChecks = ownerVerified && propertyExists && authorityVerified && availConfirmed;

    const now = new Date().toISOString();
    const nextStatus = updates.status || existing.status;
    let nextVerification = updates.verificationStatus || existing.verification_status || 'UNVERIFIED';
    if (allFourChecks) {
      nextVerification = 'FULLY_VERIFIED';
    }
    const nextAvailability = updates.availabilityStatus || existing.availability_status || 'OWNER_CONFIRMED';
    const nextRentPaise =
      updates.monthlyRentRupees !== undefined && updates.monthlyRentRupees !== null
        ? Math.round(Number(updates.monthlyRentRupees) * 100)
        : existing.monthly_rent_paise;
    const nextRejection =
      nextStatus === 'REJECTED' ? (updates.rejectionReason || existing.rejection_reason || 'Admin rejected') : null;

    if (nextRentPaise !== existing.monthly_rent_paise) {
      const pct = Math.round(((nextRentPaise - existing.monthly_rent_paise) / (existing.monthly_rent_paise || 1)) * 1000) / 10;
      db.prepare(`
        INSERT INTO property_price_history (
          id, property_id, previous_rent_paise, new_rent_paise,
          previous_deposit_paise, new_deposit_paise, change_percent, source_id, detected_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        propertyId,
        existing.monthly_rent_paise,
        nextRentPaise,
        existing.security_deposit_paise,
        existing.security_deposit_paise,
        pct,
        existing.source_id || null,
        now
      );
    }

    const isStaleFlag = ['AVAILABILITY_UNCONFIRMED', 'EXPIRED'].includes(nextAvailability) ? 1 : 0;

    db.prepare(`
      UPDATE properties
      SET status = ?,
          verification_status = ?,
          availability_status = ?,
          monthly_rent_paise = ?,
          rejection_reason = ?,
          is_stale_flagged = ?,
          is_suspicious_flagged = COALESCE(?, is_suspicious_flagged),
          updated_at = ?
      WHERE id = ?
    `).run(
      nextStatus,
      nextVerification,
      nextAvailability,
      nextRentPaise,
      nextRejection,
      isStaleFlag,
      updates.clearSuspicious ? 0 : null,
      now,
      propertyId
    );

    if (
      updates.verificationStatus ||
      updates.availabilityStatus ||
      updates.ownerIdentityVerified ||
      updates.propertyExistenceVerified ||
      updates.ownershipAuthorityVerified ||
      updates.availabilityConfirmed
    ) {
      db.prepare(`
        INSERT INTO property_verification_history (
          id, property_id, verification_status,
          owner_identity_verified, property_existence_verified, ownership_authority_verified, availability_confirmed,
          verification_method, verified_by, notes, verified_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        propertyId,
        nextVerification,
        ownerVerified || (nextVerification === 'OWNER_VERIFIED' || nextVerification === 'FULLY_VERIFIED' ? 1 : 0),
        propertyExists || (nextVerification === 'PROPERTY_VERIFIED' || nextVerification === 'FULLY_VERIFIED' ? 1 : 0),
        authorityVerified || (nextVerification === 'FULLY_VERIFIED' ? 1 : 0),
        availConfirmed || (nextVerification === 'AVAILABILITY_CONFIRMED' || nextVerification === 'FULLY_VERIFIED' ? 1 : 0),
        updates.verificationMethod || 'ADMIN_MANUAL_REVIEW',
        updates.adminEmail || 'ADMIN_REVIEWER',
        updates.verificationNotes || `Status updated to ${nextVerification} / availability ${nextAvailability}`,
        now
      );
    }

    return {
      propertyId,
      status: nextStatus,
      verificationStatus: nextVerification,
      availabilityStatus: nextAvailability,
      monthlyRentRupees: Math.round(nextRentPaise / 100),
      rejectionReason: nextRejection,
    };
  }

  static getAuditLogs(limit = 50) {
    return db.prepare(`
      SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?
    `).all(limit);
  }

  static getReports() {
    return db.prepare(`
      SELECT r.*, u.full_name as reporter_name
      FROM reports r
      JOIN users u ON r.reporter_id = u.id
      ORDER BY r.created_at DESC
    `).all();
  }
}

export default AdminService;
