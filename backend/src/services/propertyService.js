import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import { calculateHaversineDistance } from '../utils/haversine.js';

export class PropertyService {
  static search(filters, currentUser = null) {
    let query = `
      SELECT p.*, 
             pl.state, pl.city, pl.locality, pl.sub_locality, pl.postal_code, pl.latitude, pl.longitude,
             u.full_name as landlord_name,
             lp.verification_badge_level, lp.response_time_minutes
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN landlord_profiles lp ON u.id = lp.user_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
    `;
    const params = [];

    if (filters.state) {
      query += ` AND pl.state = ?`;
      params.push(filters.state);
    }
    if (filters.city) {
      query += ` AND pl.city = ?`;
      params.push(filters.city);
    }
    if (filters.locality) {
      query += ` AND (pl.locality LIKE ? OR pl.sub_locality LIKE ?)`;
      params.push(`%${filters.locality}%`, `%${filters.locality}%`);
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
      query += ` AND p.bedrooms = ?`;
      params.push(parseInt(filters.bedrooms, 10));
    }
    if (filters.furnishing) {
      query += ` AND p.furnishing = ?`;
      params.push(filters.furnishing);
    }

    // Sorting
    if (filters.sortBy === 'rent_asc') {
      query += ` ORDER BY p.monthly_rent_paise ASC`;
    } else if (filters.sortBy === 'rent_desc') {
      query += ` ORDER BY p.monthly_rent_paise DESC`;
    } else {
      query += ` ORDER BY p.created_at DESC`;
    }

    // Pagination
    const page = Math.max(1, parseInt(filters.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(filters.limit || '12', 10)));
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
             pl.state, pl.city, pl.locality, pl.sub_locality, pl.postal_code, pl.latitude, pl.longitude,
             u.full_name as landlord_name,
             lp.verification_badge_level, lp.response_time_minutes
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN landlord_profiles lp ON u.id = lp.user_id
      WHERE p.status = 'ACTIVE' AND p.deleted_at IS NULL
        AND pl.latitude BETWEEN ? AND ?
        AND pl.longitude BETWEEN ? AND ?
    `).all(latitude - latDelta, latitude + latDelta, longitude - lngDelta, longitude + lngDelta);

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
             pl.state, pl.city, pl.locality, pl.sub_locality, pl.postal_code, pl.exact_address, pl.landmark, pl.latitude, pl.longitude,
             u.id as landlord_user_id, u.full_name as landlord_name, u.phone_number as landlord_phone,
             lp.verification_badge_level, lp.response_time_minutes, lp.police_verified
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN landlord_profiles lp ON u.id = lp.user_id
      WHERE p.id = ? AND p.deleted_at IS NULL
    `).get(id);

    if (!row) return null;

    // Increment view count
    db.prepare('UPDATE properties SET view_count = view_count + 1 WHERE id = ?').run(id);

    const hydrated = this.hydrateProperty(row, currentUser);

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
          id, property_id, state, city, locality, sub_locality, postal_code, exact_address, landmark, latitude, longitude, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        propId,
        payload.location.state,
        payload.location.city,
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
      floorNumber: row.floor_number,
      totalFloors: row.total_floors,
      preferredTenants: JSON.parse(row.preferred_tenants || '[]'),
      availableFrom: row.available_from,
      status: row.status,
      viewCount: row.view_count,
      saveCount: row.save_count,
      isSaved,
      location: {
        state: row.state,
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
}

export default PropertyService;

