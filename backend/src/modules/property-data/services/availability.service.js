// Griha Saathi — Real Availability Engine
// Strictly manages verified availability states and records immutable confirmation history

import db from '../../../db/database.js';
import { v4 as uuidv4 } from 'uuid';
import { AVAILABILITY_STATES } from '../constants/geoData.js';

export class AvailabilityService {
  /**
   * Retrieves active availability status and confidence for a property
   */
  static getAvailability(propertyId) {
    const row = db.prepare(`
      SELECT pa.*, p.title, p.last_synced_at
      FROM property_availability pa
      JOIN properties p ON pa.property_id = p.id
      WHERE pa.property_id = ?
    `).get(propertyId);

    if (!row) {
      return {
        status: AVAILABILITY_STATES.AVAILABILITY_UNCONFIRMED,
        confidenceScore: 0.5,
        lastConfirmedAt: null,
        confirmationMethod: 'NONE',
        isStale: true,
      };
    }

    return {
      id: row.id,
      propertyId: row.property_id,
      status: row.status,
      confidenceScore: row.confidence_score,
      lastConfirmedAt: row.last_confirmed_at,
      lastCheckedAt: row.last_checked_at,
      confirmationMethod: row.confirmation_method,
      expiresAt: row.expires_at,
      notes: row.notes,
      isStale: this.isStateStale(row.status, row.last_confirmed_at),
    };
  }

  /**
   * Updates availability state and appends immutable audit entry to availability_history
   */
  static updateAvailability(propertyId, newStatus, method, actor = null, proof = null) {
    const now = new Date().toISOString();

    const current = db.prepare('SELECT status FROM property_availability WHERE property_id = ?').get(propertyId);
    const prevStatus = current ? current.status : null;

    let confidenceScore = 1.0;
    if (newStatus === AVAILABILITY_STATES.OWNER_CONFIRMED) confidenceScore = 1.0;
    else if (newStatus === AVAILABILITY_STATES.PARTNER_SUPPLIED) confidenceScore = 0.85;
    else if (newStatus === AVAILABILITY_STATES.RECENTLY_SYNCHRONIZED) confidenceScore = 0.70;
    else if (newStatus === AVAILABILITY_STATES.AVAILABILITY_UNCONFIRMED) confidenceScore = 0.40;
    else if (newStatus === AVAILABILITY_STATES.EXPIRED) confidenceScore = 0.0;

    // Upsert property_availability
    db.prepare(`
      INSERT INTO property_availability (
        id, property_id, status, confidence_score, last_confirmed_at, last_checked_at,
        confirmation_method, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(property_id) DO UPDATE SET
        status = excluded.status,
        confidence_score = excluded.confidence_score,
        last_confirmed_at = CASE 
          WHEN excluded.status IN ('OWNER_CONFIRMED', 'PARTNER_SUPPLIED') THEN excluded.last_confirmed_at 
          ELSE property_availability.last_confirmed_at 
        END,
        last_checked_at = excluded.last_checked_at,
        confirmation_method = excluded.confirmation_method,
        updated_at = excluded.updated_at
    `).run(
      uuidv4(),
      propertyId,
      newStatus,
      confidenceScore,
      now,
      now,
      method,
      now,
      now
    );

    // Update parent property availability_status mirror column & stale flag
    const isStaleFlag = ['AVAILABILITY_UNCONFIRMED', 'EXPIRED'].includes(newStatus) ? 1 : 0;
    db.prepare(`
      UPDATE properties
      SET availability_status = ?, is_stale_flagged = ?, updated_at = ?
      WHERE id = ?
    `).run(newStatus, isStaleFlag, now, propertyId);

    // Immutable Event History
    db.prepare(`
      INSERT INTO availability_history (
        id, property_id, previous_status, new_status, trigger_event, actor_id, actor_type, proof_reference, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuidv4(),
      propertyId,
      prevStatus,
      newStatus,
      method,
      actor?.id || null,
      actor?.role || 'SYSTEM_JOB',
      proof || null,
      now
    );

    return this.getAvailability(propertyId);
  }

  /**
   * Helper to check if availability has expired or become unconfirmed based on elapsed days
   */
  static isStateStale(status, lastConfirmedAt) {
    if (!lastConfirmedAt) return true;
    const daysSince = (Date.now() - new Date(lastConfirmedAt).getTime()) / (1000 * 60 * 60 * 24);

    if (status === AVAILABILITY_STATES.OWNER_CONFIRMED && daysSince > 30) return true;
    if (status === AVAILABILITY_STATES.PARTNER_SUPPLIED && daysSince > 14) return true;
    if (status === AVAILABILITY_STATES.RECENTLY_SYNCHRONIZED && daysSince > 7) return true;

    return false;
  }

  /**
   * Batch audit job: demotes stale listings to AVAILABILITY_UNCONFIRMED or EXPIRED
   */
  static evaluateStaleListings() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString();

    // 1. Listings older than 60 days without owner confirmation -> EXPIRED
    const expiredProps = db.prepare(`
      SELECT property_id FROM property_availability
      WHERE status != 'EXPIRED' AND last_confirmed_at < ?
    `).all(sixtyDaysAgo);

    for (const p of expiredProps) {
      this.updateAvailability(p.property_id, AVAILABILITY_STATES.EXPIRED, 'AUTOMATED_EXPIRY_SWEEP', null, 'Unconfirmed > 60 days');
    }

    // 2. Listings between 30 and 60 days old -> AVAILABILITY_UNCONFIRMED
    const unconfirmedProps = db.prepare(`
      SELECT property_id FROM property_availability
      WHERE status IN ('OWNER_CONFIRMED', 'PARTNER_SUPPLIED', 'RECENTLY_SYNCHRONIZED')
        AND last_confirmed_at < ? AND last_confirmed_at >= ?
    `).all(thirtyDaysAgo, sixtyDaysAgo);

    for (const p of unconfirmedProps) {
      this.updateAvailability(p.property_id, AVAILABILITY_STATES.AVAILABILITY_UNCONFIRMED, 'AUTOMATED_FRESHNESS_AUDIT', null, 'Unconfirmed > 30 days');
    }

    return {
      expiredCount: expiredProps.length,
      unconfirmedCount: unconfirmedProps.length,
      evaluatedAt: now.toISOString(),
    };
  }
}

export default AvailabilityService;

