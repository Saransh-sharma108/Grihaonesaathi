// Griha Saathi — Data Freshness Engine
// Computes decay models, freshness distributions, and quality metrics

import db from '../../../db/database.js';

export class FreshnessService {
  /**
   * Calculates exponential freshness score (1.00 down to 0.10)
   * based on elapsed days since last confirmation
   */
  static calculateFreshnessScore(lastConfirmedAt, lastSyncedAt) {
    const referenceDate = lastConfirmedAt || lastSyncedAt;
    if (!referenceDate) return 0.1;

    const days = Math.max(0, (Date.now() - new Date(referenceDate).getTime()) / (1000 * 60 * 60 * 24));

    // Half-life decay model: 1.0 at day 0, 0.70 at day 14, 0.50 at day 30, 0.25 at day 60
    const score = Math.exp(-0.023 * days);
    return Math.max(0.1, Math.min(1.0, Math.round(score * 100) / 100));
  }

  /**
   * Generates comprehensive platform-wide freshness and quality metrics
   */
  static getQualityMetrics() {
    const totalListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL").get().count;
    const activeListings = db.prepare("SELECT COUNT(*) as count FROM properties WHERE status = 'ACTIVE' AND deleted_at IS NULL").get().count;

    // Availability distribution
    const availRows = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM property_availability
      GROUP BY status
    `).all();

    const availabilityMap = {
      OWNER_CONFIRMED: 0,
      PARTNER_SUPPLIED: 0,
      RECENTLY_SYNCHRONIZED: 0,
      AVAILABILITY_UNCONFIRMED: 0,
      EXPIRED: 0,
    };
    for (const r of availRows) {
      if (availabilityMap[r.status] !== undefined) {
        availabilityMap[r.status] = r.count;
      }
    }

    // Source breakdown
    const sourceRows = db.prepare(`
      SELECT s.name, s.display_name, s.status as permission_status,
             COUNT(p.id) as listings_count,
             AVG(p.data_freshness_score) as avg_freshness,
             MAX(p.last_synced_at) as last_synced_at
      FROM property_sources s
      LEFT JOIN properties p ON s.id = p.source_id AND p.deleted_at IS NULL
      GROUP BY s.id
    `).all();

    // Duplicate review queue count
    const pendingDuplicates = db.prepare(`
      SELECT COUNT(*) as count FROM duplicate_review_queue WHERE status = 'PENDING_REVIEW'
    `).get().count;

    // Contact permissions count
    const contactPermissionsCount = db.prepare(`
      SELECT COUNT(*) as count FROM contact_permissions WHERE consent_obtained = 1
    `).get().count;

    return {
      totalListings,
      activeListings,
      pendingDuplicates,
      contactPermissionsCount,
      availabilityDistribution: availabilityMap,
      sourceBreakdown: sourceRows.map(r => ({
        sourceName: r.name,
        displayName: r.display_name,
        permissionStatus: r.permission_status,
        listingsCount: r.listings_count,
        avgFreshnessScore: r.avg_freshness ? Math.round(r.avg_freshness * 100) / 100 : 0.0,
        lastSyncedAt: r.last_synced_at,
      })),
      evaluatedAt: new Date().toISOString(),
    };
  }
}

export default FreshnessService;

