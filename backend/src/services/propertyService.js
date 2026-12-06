import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import { calculateHaversineDistance } from '../utils/haversine.js';
import {
  ALL_INDIA_REGIONS,
  APPROVED_FIVE_REGIONS,
  APPROVED_STATE_SQL_NAMES,
  validateApprovedRegionAndCity,
} from '../constants/regions.js';

const APPROVED_SQL_PLACEHOLDERS = APPROVED_STATE_SQL_NAMES.map(() => '?').join(', ');

export class PropertyService {
  static search(filters, currentUser = null) {
    let query = `
      SELECT p.*, 
             pl.state, pl.district, pl.city, pl.locality, pl.sub_locality, pl.postal_code, pl.latitude, pl.longitude,
             u.full_name as landlord_name,
             lp.verification_badge_level, lp.response_time_minutes,
             s.display_name as source_display_name,
             cp.public_owner_name, cp.public_owner_phone, cp.public_owner_email, cp.contact_phone_masked, cp.consent_obtained, cp.contact_method,
             dsp.contact_usage_rights
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN landlord_profiles lp ON u.id = lp.user_id
      LEFT JOIN property_sources s ON p.source_id = s.id
      LEFT JOIN contact_permissions cp ON p.id = cp.property_id
      LEFT JOIN data_source_permissions dsp ON p.source_id = dsp.source_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
        AND LOWER(TRIM(pl.state)) IN (${APPROVED_SQL_PLACEHOLDERS})
    `;
    const params = [...APPROVED_STATE_SQL_NAMES];

    if (filters.assistantSafe === true) {
      query += ` AND p.is_demo = 0
        AND COALESCE(p.is_suspicious_flagged, 0) = 0
        AND COALESCE(p.is_stale_flagged, 0) = 0
        AND COALESCE(p.availability_status, 'OWNER_CONFIRMED') NOT IN ('AVAILABILITY_UNCONFIRMED', 'EXPIRED')`;
    }

    if (Array.isArray(filters.propertyIds) && filters.propertyIds.length > 0) {
      const propertyIds = filters.propertyIds.slice(0, 8);
      query += ` AND p.id IN (${propertyIds.map(() => '?').join(', ')})`;
      params.push(...propertyIds);
    }

    if (filters.q) {
      const searchTerm = `%${filters.q}%`;
      query += ` AND (p.title LIKE ? OR pl.locality LIKE ? OR pl.city LIKE ? OR pl.state LIKE ? OR p.description LIKE ?)`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }
    if (filters.state) {
      const normalized = filters.state.trim().toLowerCase();
      const matched = APPROVED_FIVE_REGIONS.find(
        (r) =>
          r.name.toLowerCase() === normalized ||
          r.geoName.toLowerCase() === normalized ||
          r.code.toLowerCase() === normalized ||
          (r.code === 'DL' && (normalized === 'delhi' || normalized === 'delhi (nct)')) ||
          (r.code === 'JK' && (normalized === 'jammu & kashmir' || normalized === 'jammu and kashmir'))
      );
      if (!matched) {
        return {
          properties: [],
          pagination: { total: 0, page: 1, limit: parseInt(filters.limit || '12', 10), totalPages: 0 },
        };
      }
      query += ` AND (LOWER(pl.state) = LOWER(?) OR LOWER(pl.state) = LOWER(?))`;
      params.push(matched.name, matched.geoName);
    }
    if (filters.city) {
      query += ` AND LOWER(pl.city) = LOWER(?)`;
      params.push(filters.city.trim());
    }
    if (filters.district) {
      query += ` AND LOWER(pl.district) = LOWER(?)`;
      params.push(filters.district.trim());
    }
    if (filters.locality) {
      query += ` AND (pl.locality LIKE ? OR pl.sub_locality LIKE ? OR pl.district LIKE ?)`;
      params.push(`%${filters.locality}%`, `%${filters.locality}%`, `%${filters.locality}%`);
    }
    if (filters.category) {
      query += ` AND p.category = ?`;
      params.push(filters.category);
    }
    if (filters.minRent) {
      const minPaise = parseInt(filters.minRent, 10) * 100;
      query += ` AND p.monthly_rent_paise >= ?`;
      params.push(minPaise);
    }
    if (filters.maxRent) {
      const maxPaise = parseInt(filters.maxRent, 10) * 100;
      query += ` AND p.monthly_rent_paise <= ?`;
      params.push(maxPaise);
    }
    if (filters.bedrooms) {
      if (String(filters.bedrooms) === '4+' || String(filters.bedrooms) === '4') {
        query += ` AND p.bedrooms >= 4`;
      } else {
        query += ` AND p.bedrooms = ?`;
        params.push(parseInt(filters.bedrooms, 10));
      }
    }
    if (filters.furnishing) {
      query += ` AND p.furnishing = ?`;
      params.push(filters.furnishing);
    }
    if (Array.isArray(filters.amenities)) {
      for (const amenity of filters.amenities.slice(0, 8)) {
        const alternatives = (Array.isArray(amenity) ? amenity : [amenity])
          .filter((name) => typeof name === 'string' && name.trim())
          .slice(0, 5);
        if (!alternatives.length) continue;
        query += ` AND EXISTS (
          SELECT 1 FROM property_amenities pa
          WHERE pa.property_id = p.id
            AND (${alternatives.map(() => 'LOWER(pa.amenity_name) LIKE ?').join(' OR ')})
        )`;
        params.push(...alternatives.map((name) => `%${name.toLowerCase()}%`));
      }
    }
    if (filters.isDemo !== undefined && filters.isDemo !== null && filters.isDemo !== '') {
      const isDemoVal = (filters.isDemo === 'true' || filters.isDemo === '1' || filters.isDemo === 1) ? 1 : 0;
      query += ` AND p.is_demo = ?`;
      params.push(isDemoVal);
    } else if (filters.verifiedOnly === 'true' || filters.verifiedOnly === true) {
      query += ` AND p.is_demo = 0 AND COALESCE(p.verification_status, 'UNVERIFIED') = 'FULLY_VERIFIED'`;
    }
    if (filters.sourceType) {
      query += ` AND p.source_type = ?`;
      params.push(filters.sourceType);
    }
    if (filters.verificationStatus) {
      query += ` AND COALESCE(p.verification_status, 'UNVERIFIED') = ?`;
      params.push(filters.verificationStatus);
    }
    if (filters.availabilityStatus) {
      query += ` AND COALESCE(p.availability_status, 'OWNER_CONFIRMED') = ?`;
      params.push(filters.availabilityStatus);
    }

    // Sorting - prioritize genuine verified inventory (is_demo = 0)
    if (filters.sortBy === 'rent_asc') {
      query += ` ORDER BY p.is_demo ASC, p.monthly_rent_paise ASC`;
    } else if (filters.sortBy === 'rent_desc') {
      query += ` ORDER BY p.is_demo ASC, p.monthly_rent_paise DESC`;
    } else {
      query += ` ORDER BY p.is_demo ASC, p.created_at DESC`;
    }

    // Pagination
    const page = Math.max(1, parseInt(filters.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(filters.limit || '12', 10)));
    const offset = (page - 1) * limit;

    const countQuery = `SELECT COUNT(*) as total FROM (${query})`;
    const totalCount = db.prepare(countQuery).get(...params).total;

    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const rows = db.prepare(query).all(...params);

    // Hydrate images, amenities, and saved status
    const result = rows.map((r) => this.hydrateProperty(r, currentUser));

    return {
      properties: result,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  static findNearby(lat, lng, radiusKm = 25, currentUser = null) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    // Bounding box approximation (~1 deg lat = 111 km)
    const latDelta = radiusKm / 111.0;
    const lngDelta = radiusKm / (111.0 * Math.cos((latitude * Math.PI) / 180));

    const rows = db.prepare(`
      SELECT p.*, 
             pl.state, pl.district, pl.city, pl.locality, pl.sub_locality, pl.postal_code, pl.latitude, pl.longitude,
             u.full_name as landlord_name,
             lp.verification_badge_level, lp.response_time_minutes,
             s.display_name as source_display_name,
             cp.public_owner_name, cp.public_owner_phone, cp.public_owner_email, cp.contact_phone_masked, cp.consent_obtained, cp.contact_method,
             dsp.contact_usage_rights
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN landlord_profiles lp ON u.id = lp.user_id
      LEFT JOIN property_sources s ON p.source_id = s.id
      LEFT JOIN contact_permissions cp ON p.id = cp.property_id
      LEFT JOIN data_source_permissions dsp ON p.source_id = dsp.source_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
        AND LOWER(TRIM(pl.state)) IN (${APPROVED_SQL_PLACEHOLDERS})
        AND pl.latitude BETWEEN ? AND ?
        AND pl.longitude BETWEEN ? AND ?
    `).all(...APPROVED_STATE_SQL_NAMES, latitude - latDelta, latitude + latDelta, longitude - lngDelta, longitude + lngDelta);

    const withDistance = rows
      .map((r) => {
        const distance = calculateHaversineDistance(latitude, longitude, r.latitude, r.longitude);
        return {
          ...this.hydrateProperty(r, currentUser),
          distanceKm: distance,
        };
      })
      .filter((p) => p.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return withDistance;
  }

  static getById(id, currentUser = null) {
    const row = db.prepare(`
      SELECT p.*, 
             pl.state, pl.district, pl.city, pl.locality, pl.sub_locality, pl.postal_code, pl.exact_address, pl.landmark, pl.latitude, pl.longitude,
             u.id as landlord_user_id, u.full_name as landlord_name, u.phone_number as landlord_phone,
             lp.verification_badge_level, lp.response_time_minutes, lp.police_verified,
             s.display_name as source_display_name,
             cp.public_owner_name, cp.public_owner_phone, cp.public_owner_email, cp.contact_phone_masked, cp.consent_obtained, cp.contact_method,
             dsp.contact_usage_rights
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN landlord_profiles lp ON u.id = lp.user_id
      LEFT JOIN property_sources s ON p.source_id = s.id
      LEFT JOIN contact_permissions cp ON p.id = cp.property_id
      LEFT JOIN data_source_permissions dsp ON p.source_id = dsp.source_id
      WHERE p.id = ? AND p.deleted_at IS NULL
    `).get(id);

    if (!row) return null;
    if (
      row.status !== 'ACTIVE'
      && row.landlord_id !== currentUser?.id
      && !currentUser?.roles?.includes('ADMIN')
    ) {
      return null;
    }

    // Increment view count
    db.prepare('UPDATE properties SET view_count = view_count + 1 WHERE id = ?').run(id);

    const hydrated = this.hydrateProperty(row, currentUser);

    const priceHistory = db.prepare(`
      SELECT id, previous_rent_paise, new_rent_paise, previous_deposit_paise, new_deposit_paise, change_percent, detected_at
      FROM property_price_history
      WHERE property_id = ?
      ORDER BY detected_at DESC
      LIMIT 10
    `).all(id).map((h) => ({
      id: h.id,
      previousRentRupees: Math.round(h.previous_rent_paise / 100),
      newRentRupees: Math.round(h.new_rent_paise / 100),
      changePercent: h.change_percent,
      detectedAt: h.detected_at,
    }));
    hydrated.priceHistory = priceHistory;

    const verificationHistory = db.prepare(`
      SELECT id, verification_status, owner_identity_verified, property_existence_verified,
             ownership_authority_verified, availability_confirmed, verification_method, verified_by, notes, verified_at
      FROM property_verification_history
      WHERE property_id = ?
      ORDER BY verified_at DESC
      LIMIT 15
    `).all(id).map((v) => ({
      id: v.id,
      verificationStatus: v.verification_status,
      ownerIdentityVerified: Boolean(v.owner_identity_verified),
      propertyExistenceVerified: Boolean(v.property_existence_verified),
      ownershipAuthorityVerified: Boolean(v.ownership_authority_verified),
      availabilityConfirmed: Boolean(v.availability_confirmed),
      verificationMethod: v.verification_method,
      verifiedBy: v.verified_by,
      notes: v.notes,
      verifiedAt: v.verified_at,
    }));
    hydrated.verificationHistory = verificationHistory;

    // Location privacy rule:
    // If current user is not the owner or an admin or an accepted connection, hide exact address
    let isAuthorizedToSeeExactAddress = false;
    if (currentUser) {
      if (currentUser.id === row.landlord_id || currentUser.roles.includes('ADMIN')) {
        isAuthorizedToSeeExactAddress = true;
      } else {
        const conn = db.prepare('SELECT status FROM connections WHERE renter_id = ? AND property_id = ?').get(currentUser.id, id);
        if (conn && conn.status === 'ACCEPTED') {
          isAuthorizedToSeeExactAddress = true;
        }
      }
    }

    if (!isAuthorizedToSeeExactAddress) {
      hydrated.location.exactAddress = null;
      hydrated.location.isApproximate = true;
      hydrated.landlordPhone = null; // Hide raw phone number unless connected
    } else {
      hydrated.location.exactAddress = row.exact_address;
      hydrated.location.isApproximate = false;
      hydrated.landlordPhone = row.landlord_phone;
    }

    return hydrated;
  }

  static create(landlordId, payload) {
    const locCheck = validateApprovedRegionAndCity(payload?.location?.state, payload?.location?.city);
    if (!locCheck.valid) {
      const error = new Error(locCheck.reason);
      error.statusCode = 400;
      throw error;
    }

    const propId = uuidv4();
    const now = new Date().toISOString();

    const insert = db.transaction(() => {
      db.prepare(`
        INSERT INTO properties (
          id, landlord_id, title, description, category, monthly_rent_paise, security_deposit_paise,
          maintenance_paise, furnishing, bedrooms, bathrooms, balconies, carpet_area_sqft,
          floor_number, total_floors, preferred_tenants, available_from, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
      `).run(
        propId,
        landlordId,
        payload.title,
        payload.description,
        payload.category,
        Math.round(payload.monthlyRentRupees * 100),
        Math.round(payload.securityDepositRupees * 100),
        Math.round((payload.maintenanceRupees || 0) * 100),
        payload.furnishing,
        payload.bedrooms,
        payload.bathrooms,
        payload.balconies,
        payload.carpetAreaSqft,
        payload.floorNumber,
        payload.totalFloors,
        JSON.stringify(payload.preferredTenants || []),
        payload.availableFrom,
        now,
        now
      );

      db.prepare(`
        INSERT INTO property_locations (
          id, property_id, state, district, city, locality, sub_locality, postal_code, exact_address, landmark, latitude, longitude, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        propId,
        locCheck.region.name,
        payload.location.district || null,
        locCheck.normalizedCity || payload.location.city,
        payload.location.locality,
        payload.location.subLocality || null,
        payload.location.postalCode,
        payload.location.exactAddress,
        payload.location.landmark || null,
        payload.location.latitude,
        payload.location.longitude,
        now
      );

      payload.images.forEach((url, idx) => {
        db.prepare(`
          INSERT INTO property_images (id, property_id, image_url, caption, is_cover, display_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(uuidv4(), propId, url, `Image ${idx + 1}`, idx === 0 ? 1 : 0, idx, now);
      });

      (payload.amenities || []).forEach((amenity) => {
        db.prepare(`
          INSERT INTO property_amenities (id, property_id, amenity_name, category)
          VALUES (?, ?, ?, 'Feature')
        `).run(uuidv4(), propId, amenity);
      });
    });

    insert();

    return this.getById(propId);
  }

  static getLandlordProperties(landlordId) {
    const rows = db.prepare(`
      SELECT p.*, pl.state, pl.city, pl.locality, pl.exact_address, pl.latitude, pl.longitude
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.landlord_id = ? AND p.deleted_at IS NULL
      ORDER BY p.created_at DESC
    `).all(landlordId);

    return rows.map((r) => this.hydrateProperty(r));
  }

  static updateStatus(landlordId, propertyId, status) {
    const property = db.prepare(`
      SELECT id, landlord_id
      FROM properties
      WHERE id = ? AND deleted_at IS NULL
    `).get(propertyId);
    if (!property) {
      const error = new Error('Property listing not found.');
      error.statusCode = 404;
      error.code = 'PROPERTY_NOT_FOUND';
      error.isOperational = true;
      throw error;
    }
    if (property.landlord_id !== landlordId) {
      const error = new Error('You are not authorized to manage this property listing.');
      error.statusCode = 403;
      error.code = 'FORBIDDEN';
      error.isOperational = true;
      throw error;
    }

    db.prepare('UPDATE properties SET status = ?, updated_at = ? WHERE id = ?')
      .run(status, new Date().toISOString(), propertyId);
    return { id: propertyId, status };
  }

  static toggleSave(userId, propertyId) {
    const existing = db.prepare('SELECT id FROM saved_properties WHERE user_id = ? AND property_id = ?').get(userId, propertyId);
    if (existing) {
      db.prepare('DELETE FROM saved_properties WHERE id = ?').run(existing.id);
      db.prepare('UPDATE properties SET save_count = MAX(0, save_count - 1) WHERE id = ?').run(propertyId);
      return { saved: false };
    } else {
      db.prepare('INSERT INTO saved_properties (id, user_id, property_id, created_at) VALUES (?, ?, ?, ?)').run(
        uuidv4(),
        userId,
        propertyId,
        new Date().toISOString()
      );
      db.prepare('UPDATE properties SET save_count = save_count + 1 WHERE id = ?').run(propertyId);
      return { saved: true };
    }
  }

  static getSavedProperties(userId) {
    const rows = db.prepare(`
      SELECT p.*, pl.state, pl.city, pl.locality, pl.postal_code, pl.latitude, pl.longitude,
             u.full_name as landlord_name, lp.verification_badge_level
      FROM saved_properties sp
      JOIN properties p ON sp.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN landlord_profiles lp ON u.id = lp.user_id
      WHERE sp.user_id = ? AND p.deleted_at IS NULL
      ORDER BY sp.created_at DESC
    `).all(userId);

    return rows.map((r) => this.hydrateProperty(r, { id: userId }));
  }

  static hydrateProperty(row, currentUser = null) {
    const images = db.prepare('SELECT image_url, caption, is_cover FROM property_images WHERE property_id = ? ORDER BY display_order ASC').all(row.id);
    const amenities = db.prepare('SELECT amenity_name FROM property_amenities WHERE property_id = ?').all(row.id).map(a => a.amenity_name);

    let isSaved = false;
    if (currentUser) {
      const saved = db.prepare('SELECT id FROM saved_properties WHERE user_id = ? AND property_id = ?').get(currentUser.id, row.id);
      isSaved = !!saved;
    }

    const latestVerification = db.prepare(`
      SELECT verification_method, verified_at
      FROM property_verification_history
      WHERE property_id = ?
      ORDER BY verified_at DESC
      LIMIT 1
    `).get(row.id);

    const parsedEvidence = row.verification_evidence
      ? (typeof row.verification_evidence === 'string' ? JSON.parse(row.verification_evidence) : row.verification_evidence)
      : null;
    const vStat = row.verification_status || 'UNVERIFIED';
    const verificationEvidenceStatus =
      parsedEvidence || ['OWNER_VERIFIED', 'PROPERTY_VERIFIED', 'AVAILABILITY_CONFIRMED', 'FULLY_VERIFIED'].includes(vStat)
        ? 'EVIDENCE_ON_FILE'
        : vStat === 'SOURCE_CONFIRMED'
        ? 'SOURCE_ATTESTED'
        : 'PENDING_EVIDENCE';

    return {
      id: row.id,
      landlordId: row.landlord_id,
      landlordName: row.landlord_name,
      landlordVerificationBadge: row.verification_badge_level || 'STANDARD',
      title: row.title,
      description: row.description,
      category: row.category,
      monthlyRentRupees: Math.round(row.monthly_rent_paise / 100),
      securityDepositRupees: Math.round(row.security_deposit_paise / 100),
      maintenanceRupees: Math.round((row.maintenance_paise || 0) / 100),
      furnishing: row.furnishing,
      bedrooms: row.bedrooms,
      bathrooms: row.bathrooms,
      balconies: row.balconies,
      carpetAreaSqft: row.carpet_area_sqft,
      builtUpAreaSqft: row.built_up_area_sqft || null,
      floorNumber: row.floor_number,
      totalFloors: row.total_floors,
      preferredTenants: JSON.parse(row.preferred_tenants || '[]'),
      availableFrom: row.available_from,
      status: row.status,
      sourceId: row.source_id || 'src-direct-landlord',
      sourceDisplayName: row.source_display_name || 'Direct Landlord',
      originalListingId: row.original_listing_id || null,
      originalSourceUrl: row.original_source_url || null,
      verificationStatus: row.verification_status || 'UNVERIFIED',
      verificationEvidenceStatus,
      verifiedAt: latestVerification?.verified_at || row.updated_at || row.created_at,
      verificationMethod: latestVerification?.verification_method || null,
      availabilityStatus: row.availability_status || 'OWNER_CONFIRMED',
      contactMethod: row.contact_method || (row.original_source_url ? 'ORIGINAL_SOURCE_LINK' : 'PLATFORM_CONNECTION'),
      isStaleFlagged: Boolean(row.is_stale_flagged),
      isSuspiciousFlagged: Boolean(row.is_suspicious_flagged),
      suspiciousReason: row.suspicious_reason || null,
      publicOwner: row.consent_obtained && row.contact_usage_rights === 'DIRECT'
        ? {
            displayName: row.public_owner_name || row.landlord_name,
            phone: row.public_owner_phone || null,
            email: row.public_owner_email || null,
            maskedPhone: row.contact_phone_masked || null,
            contactUsageRights: row.contact_usage_rights,
          }
        : row.consent_obtained && row.contact_phone_masked
        ? {
            displayName: row.landlord_name,
            phone: null,
            email: null,
            maskedPhone: row.contact_phone_masked,
            contactUsageRights: row.contact_usage_rights || 'MASKED_ONLY',
          }
        : null,
      parking: row.parking || 'NONE',
      posterCategory: row.poster_category || 'OWNER',
      brokerReraId: row.broker_rera_id || null,
      dataFreshnessScore: row.data_freshness_score !== null && row.data_freshness_score !== undefined ? row.data_freshness_score : 1.0,
      lastSyncedAt: row.last_synced_at || row.created_at,
      updatedAt: row.updated_at || row.created_at,
      viewCount: row.view_count,
      saveCount: row.save_count,
      isSaved,
      isDemo: row.is_demo === 1,
      sourceType: row.source_type || 'DIRECT_LANDLORD',
      verificationEvidence: parsedEvidence,
      licenseType: row.license_type || 'PROPRIETARY',
      geoAccuracy: row.geo_accuracy || 'APPROXIMATE',
      location: {
        state: row.state,
        district: row.district || null,
        city: row.city,
        locality: row.locality,
        subLocality: row.sub_locality,
        postalCode: row.postal_code,
        latitude: row.latitude,
        longitude: row.longitude,
      },
      coverImage: images.length ? images[0].image_url : null,
      images: images.map(img => img.image_url),
      amenities,
      createdAt: row.created_at,
    };
  }

  static getInventorySummary() {
    const totalActive = db.prepare(`
      SELECT COUNT(p.id) as count
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
        AND LOWER(TRIM(pl.state)) IN (${APPROVED_SQL_PLACEHOLDERS})
    `).get(...APPROVED_STATE_SQL_NAMES).count;

    const byState = db.prepare(`
      SELECT pl.state, COUNT(p.id) as count
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
        AND LOWER(TRIM(pl.state)) IN (${APPROVED_SQL_PLACEHOLDERS})
      GROUP BY pl.state
      ORDER BY count DESC
    `).all(...APPROVED_STATE_SQL_NAMES);

    const byVerificationStatus = db.prepare(`
      SELECT COALESCE(p.verification_status, 'UNVERIFIED') as status, COUNT(p.id) as count
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
        AND LOWER(TRIM(pl.state)) IN (${APPROVED_SQL_PLACEHOLDERS})
      GROUP BY COALESCE(p.verification_status, 'UNVERIFIED')
    `).all(...APPROVED_STATE_SQL_NAMES);

    const flaggedMissingStateCount = db.prepare(`
      SELECT COUNT(p.id) as count
      FROM properties p
      LEFT JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.deleted_at IS NULL AND (pl.state IS NULL OR TRIM(pl.state) = '')
    `).get().count;

    const targetNames = ['Jammu & Kashmir', 'Delhi (NCT)', 'Punjab', 'Himachal Pradesh', 'Haryana'];
    const targetStates = targetNames.map((name) => {
      const match = byState.find((s) => s.state === name);
      return { state: name, count: match ? match.count : 0 };
    });

    return {
      totalActive,
      byState,
      targetStates,
      byVerificationStatus,
      flaggedMissingStateCount,
      generatedAt: new Date().toISOString(),
    };
  }
}

export default PropertyService;

