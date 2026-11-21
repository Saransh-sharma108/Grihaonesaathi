import db from '../db/database.js';

export class AdminService {
  static getPlatformStats() {
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const totalLandlords = db.prepare('SELECT COUNT(*) as count FROM user_roles WHERE role = \'LANDLORD\'').get().count;
    const totalRenters = db.prepare('SELECT COUNT(*) as count FROM user_roles WHERE role = \'RENTER\'').get().count;
    const activeListings = db.prepare('SELECT COUNT(*) as count FROM properties WHERE status = \'ACTIVE\' AND deleted_at IS NULL').get().count;
    const activeDeals = db.prepare('SELECT COUNT(*) as count FROM rental_deals').get().count;
    const pendingVerifications = db.prepare('SELECT COUNT(*) as count FROM verification_requests WHERE status IN (\'CONSENT_PENDING\', \'DOCUMENTS_PENDING\', \'SUBMITTED\', \'UNDER_REVIEW\')').get().count;
    const activeNegotiations = db.prepare('SELECT COUNT(*) as count FROM negotiations WHERE current_status IN (\'PENDING\', \'COUNTEROFFER_RECEIVED\')').get().count;

    // Regional breakdown
    const regionalBreakdown = db.prepare(`
      SELECT pl.state, COUNT(p.id) as listing_count
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      WHERE p.deleted_at IS NULL
      GROUP BY pl.state
    `).all();

    return {
      totalUsers,
      totalLandlords,
      totalRenters,
      activeListings,
      activeDeals,
      pendingVerifications,
      activeNegotiations,
      regionalBreakdown,
    };
  }

  static getListingsForModeration() {
    const rows = db.prepare(`
      SELECT p.*, pl.state, pl.city, pl.locality, u.full_name as landlord_name, u.email as landlord_email
      FROM properties p
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u ON p.landlord_id = u.id
      WHERE p.deleted_at IS NULL
      ORDER BY p.created_at DESC
    `).all();

    return rows.map(r => ({
      id: r.id,
      title: r.title,
      category: r.category,
      monthlyRentRupees: Math.round(r.monthly_rent_paise / 100),
      landlordName: r.landlord_name,
      landlordEmail: r.landlord_email,
      location: `${r.locality}, ${r.city}, ${r.state}`,
      status: r.status,
      rejectionReason: r.rejection_reason,
      createdAt: r.created_at,
    }));
  }

  static updateListingStatus(propertyId, status, rejectionReason = null) {
    db.prepare(`
      UPDATE properties SET status = ?, rejection_reason = ?, updated_at = ? WHERE id = ?
    `).run(status, rejectionReason || null, new Date().toISOString(), propertyId);

    return { propertyId, status, rejectionReason };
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

