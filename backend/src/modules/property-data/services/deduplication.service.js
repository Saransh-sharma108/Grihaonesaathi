// Griha Saathi — Deduplication Service
// Detects cross-source property overlaps using multi-factor fuzzy confidence scoring

import db from '../../../db/database.js';
import { v4 as uuidv4 } from 'uuid';
import { calculateHaversineDistance } from '../../../utils/haversine.js';

export class DeduplicationService {
  /**
   * Scans existing active properties within locality/coordinates for duplicates
   * @param {object} candidate Normalized property payload
   * @returns {object} { isDuplicate: boolean, confidenceScore: number, canonicalPropertyId: string|null, matchingFactors: string[] }
   */
  static findDuplicates(candidate) {
    if (!candidate.location?.latitude || !candidate.location?.longitude) {
      return { isDuplicate: false, confidenceScore: 0, canonicalPropertyId: null, matchingFactors: [] };
    }

    const { latitude, longitude, state, city } = candidate.location;

    // Fast bounding box query: ~1 km radius (0.01 degrees)
    const latDelta = 0.01;
    const lngDelta = 0.015;

    const existing = db.prepare(`
      SELECT p.id, p.title, p.category, p.monthly_rent_paise, p.bedrooms, p.carpet_area_sqft,
             p.source_id, p.original_listing_id,
             pl.locality, pl.city, pl.state, pl.latitude, pl.longitude,
             cp.contact_phone_masked, cp.contact_name
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      LEFT JOIN contact_permissions cp ON p.id = cp.property_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
        AND pl.latitude BETWEEN ? AND ?
        AND pl.longitude BETWEEN ? AND ?
    `).all(latitude - latDelta, latitude + latDelta, longitude - lngDelta, longitude + lngDelta);

    // Preload images for proximate listings for photo overlap comparison
    const existingImagesMap = new Map();
    if (existing.length > 0 && Array.isArray(candidate.images) && candidate.images.length > 0) {
      const imgStmt = db.prepare('SELECT image_url FROM property_images WHERE property_id = ?');
      for (const prop of existing) {
        const imgs = imgStmt.all(prop.id).map((r) => String(r.image_url || '').trim().toLowerCase());
        existingImagesMap.set(prop.id, new Set(imgs));
      }
    }

    let highestConfidence = 0;
    let bestMatchId = null;
    let bestFactors = [];

    for (const prop of existing) {
      // Skip self comparison if candidate has an existing ID
      if (candidate.id && candidate.id === prop.id) continue;

      const scoreResult = this.computeMatchScore(candidate, prop, existingImagesMap.get(prop.id));
      if (scoreResult.score > highestConfidence) {
        highestConfidence = scoreResult.score;
        bestMatchId = prop.id;
        bestFactors = scoreResult.factors;
      }
    }

    const suspiciousCheck = this.detectSuspiciousListing(candidate, existingImagesMap);
    const isDuplicate = highestConfidence >= 0.75;

    return {
      isDuplicate,
      confidenceScore: Math.round(highestConfidence * 100) / 100,
      canonicalPropertyId: isDuplicate ? bestMatchId : null,
      matchingFactors: bestFactors,
      isSuspicious: suspiciousCheck.isSuspicious,
      suspiciousReason: suspiciousCheck.reason,
    };
  }

  /**
   * Checks for suspicious patterns: extreme unrealistic rent, duplicate external image reuse across unrelated listings, or placeholder contact/title signals
   */
  static detectSuspiciousListing(candidate, existingImagesMap = null) {
    const reasons = [];
    const rentRupees = candidate.monthlyRentRupees || Math.round((candidate.monthlyRentPaise || 0) / 100);
    const bedrooms = Number(candidate.bedrooms || 1);

    if (rentRupees > 0 && rentRupees < 1500 && candidate.category !== 'HOSTEL' && candidate.category !== 'PG') {
      reasons.push(`UNREALISTIC_LOW_RENT_INR_${rentRupees}`);
    }
    if (rentRupees > 5000000) {
      reasons.push(`EXTREME_RENT_OUTLIER_INR_${rentRupees}`);
    }
    if (bedrooms >= 3 && rentRupees > 0 && rentRupees < 4000) {
      reasons.push(`SUSPICIOUS_RENT_FOR_${bedrooms}BHK`);
    }

    // Check if identical non-local stock images appear on existing listings in a DIFFERENT city
    if (Array.isArray(candidate.images) && candidate.images.length > 0 && candidate.location?.city) {
      const cleanImgs = candidate.images
        .map((u) => String(u || '').trim().toLowerCase())
        .filter((u) => u.startsWith('http') && !u.includes('localhost'));
      if (cleanImgs.length > 0) {
        const placeholders = cleanImgs.map(() => '?').join(',');
        const crossCityReuse = db.prepare(`
          SELECT DISTINCT pl.city
          FROM property_images pi
          JOIN properties p ON pi.property_id = p.id
          JOIN property_locations pl ON p.id = pl.property_id
          WHERE LOWER(pi.image_url) IN (${placeholders})
            AND LOWER(pl.city) != LOWER(?)
            AND p.deleted_at IS NULL
        `).all(...cleanImgs, candidate.location.city);
        if (crossCityReuse.length > 0) {
          reasons.push(`CROSS_CITY_IMAGE_REUSE_${crossCityReuse.map((r) => r.city).join('_')}`);
        }
      }
    }

    return {
      isSuspicious: reasons.length > 0,
      reason: reasons.length > 0 ? reasons.join(', ') : null,
    };
  }

  /**
   * Calculates multi-factor match score between candidate and existing listing
   */
  static computeMatchScore(candidate, existing, existingImageSet = null) {
    let score = 0;
    const factors = [];

    // 0. Identical authorized external source listing ID (instant high confidence)
    if (
      candidate.originalListingId &&
      existing.original_listing_id &&
      String(candidate.originalListingId) === String(existing.original_listing_id) &&
      candidate.sourceId &&
      existing.source_id &&
      candidate.sourceId !== existing.source_id
    ) {
      score += 0.45;
      factors.push('CROSS_SOURCE_SHARED_LISTING_REF');
    }

    // 1. Geographic Proximity (Max 0.40)
    const distanceKm = calculateHaversineDistance(
      candidate.location.latitude,
      candidate.location.longitude,
      existing.latitude,
      existing.longitude
    );

    if (distanceKm <= 0.05) { // Under 50 meters
      score += 0.40;
      factors.push('EXACT_GEOLOCATION_UNDER_50M');
    } else if (distanceKm <= 0.15) { // Under 150 meters
      score += 0.30;
      factors.push('PROXIMATE_GEOLOCATION_UNDER_150M');
    } else if (distanceKm <= 0.50) { // Under 500 meters
      score += 0.15;
      factors.push('NEIGHBORHOOD_PROXIMITY_UNDER_500M');
    }

    // 2. Exact Bedroom Count (Max 0.20)
    if (candidate.bedrooms === existing.bedrooms) {
      score += 0.20;
      factors.push(`IDENTICAL_BEDROOM_COUNT_${candidate.bedrooms}BHK`);
    }

    // 3. Property Category Match (Max 0.15)
    if (candidate.category === existing.category) {
      score += 0.15;
      factors.push(`IDENTICAL_CATEGORY_${candidate.category}`);
    }

    // 4. Rent Proximity (Max 0.15)
    const candRent = candidate.monthlyRentPaise;
    const existRent = existing.monthly_rent_paise;
    if (candRent && existRent) {
      const diffRatio = Math.abs(candRent - existRent) / Math.max(candRent, existRent);
      if (diffRatio <= 0.05) { // Within 5%
        score += 0.15;
        factors.push('RENT_MATCH_WITHIN_5_PERCENT');
      } else if (diffRatio <= 0.10) { // Within 10%
        score += 0.10;
        factors.push('RENT_MATCH_WITHIN_10_PERCENT');
      }
    }

    // 5. Carpet Area Proximity (Max 0.10)
    if (candidate.carpetAreaSqft && existing.carpet_area_sqft) {
      const areaDiffRatio = Math.abs(candidate.carpetAreaSqft - existing.carpet_area_sqft) / Math.max(candidate.carpetAreaSqft, existing.carpet_area_sqft);
      if (areaDiffRatio <= 0.10) {
        score += 0.10;
        factors.push('AREA_MATCH_WITHIN_10_PERCENT');
      }
    }

    // 6. Listing Photo URL Overlap (Max 0.20)
    if (existingImageSet && existingImageSet.size > 0 && Array.isArray(candidate.images) && candidate.images.length > 0) {
      const candImgSet = new Set(candidate.images.map((u) => String(u || '').trim().toLowerCase()).filter(Boolean));
      let overlapCount = 0;
      for (const img of candImgSet) {
        if (existingImageSet.has(img)) overlapCount += 1;
      }
      if (overlapCount > 0) {
        score += 0.20;
        factors.push(`IDENTICAL_IMAGE_OVERLAP_${overlapCount}`);
      }
    }

    // 7. Lawful Owner / Contact Identity Overlap (Max 0.15)
    const candContactName = candidate.landlord?.name ? String(candidate.landlord.name).trim().toLowerCase() : '';
    const existContactName = existing.contact_name ? String(existing.contact_name).trim().toLowerCase() : '';
    if (candContactName && existContactName && candContactName === existContactName && !candContactName.includes('partner desk')) {
      score += 0.15;
      factors.push('MATCHING_AUTHORIZED_OWNER_NAME');
    }

    return { score, factors };
  }

  /**
   * Enqueues candidate into duplicate_review_queue
   */
  static enqueueDuplicate(canonicalId, candidateId, confidenceScore, factors) {
    const existingQueue = db.prepare(`
      SELECT id FROM duplicate_review_queue 
      WHERE canonical_property_id = ? AND candidate_property_id = ?
    `).get(canonicalId, candidateId);

    if (existingQueue) return existingQueue.id;

    const queueId = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO duplicate_review_queue (
        id, canonical_property_id, candidate_property_id, confidence_score, matching_factors, status, created_at
      ) VALUES (?, ?, ?, ?, ?, 'PENDING_REVIEW', ?)
    `).run(
      queueId,
      canonicalId,
      candidateId,
      confidenceScore,
      JSON.stringify(factors),
      now
    );

    return queueId;
  }

  /**
   * Retrieves pending duplicate review queue
   */
  static getPendingDuplicates() {
    const rows = db.prepare(`
      SELECT q.*,
             p1.title as canonical_title, p1.monthly_rent_paise as canonical_rent,
             p2.title as candidate_title, p2.monthly_rent_paise as candidate_rent,
             p2.source_id as candidate_source_id,
             s.display_name as candidate_source_name
      FROM duplicate_review_queue q
      JOIN properties p1 ON q.canonical_property_id = p1.id
      JOIN properties p2 ON q.candidate_property_id = p2.id
      LEFT JOIN property_sources s ON p2.source_id = s.id
      WHERE q.status = 'PENDING_REVIEW'
      ORDER BY q.confidence_score DESC, q.created_at DESC
    `).all();

    return rows.map(r => ({
      id: r.id,
      canonicalPropertyId: r.canonical_property_id,
      canonicalTitle: r.canonical_title,
      canonicalRentRupees: Math.round(r.canonical_rent / 100),
      candidatePropertyId: r.candidate_property_id,
      candidateTitle: r.candidate_title,
      candidateRentRupees: Math.round(r.candidate_rent / 100),
      candidateSourceName: r.candidate_source_name || 'External Feed',
      confidenceScore: r.confidence_score,
      matchingFactors: JSON.parse(r.matching_factors || '[]'),
      status: r.status,
      createdAt: r.created_at,
    }));
  }

  /**
   * Resolves a duplicate queue record (Admin only)
   */
  static resolveDuplicate(queueId, action, notes, adminUser) {
    const now = new Date().toISOString();

    const record = db.prepare('SELECT * FROM duplicate_review_queue WHERE id = ?').get(queueId);
    if (!record) {
      throw new Error(`Duplicate review record '${queueId}' not found.`);
    }

    const newStatus = action === 'MERGE' ? 'APPROVED_MERGE' : 'DISMISSED';

    db.prepare(`
      UPDATE duplicate_review_queue
      SET status = ?, reviewed_by = ?, reviewed_at = ?, review_notes = ?
      WHERE id = ?
    `).run(newStatus, adminUser?.id || 'usr-admin-001', now, notes || null, queueId);

    // If merge approved, link candidate to canonical property
    if (action === 'MERGE') {
      db.prepare(`
        UPDATE properties
        SET canonical_property_id = ?
        WHERE id = ?
      `).run(record.canonical_property_id, record.candidate_property_id);
    }

    return { success: true, queueId, status: newStatus };
  }
}

export default DeduplicationService;

