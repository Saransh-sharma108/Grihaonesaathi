// Griha Saathi — Source Registry Service
// Administrative control and source lifecycle management

import db from '../../../db/database.js';
import { v4 as uuidv4 } from 'uuid';
import { PERMISSION_STATES } from '../constants/geoData.js';
import config from '../../../config/env.js';

function getMissingCredentialsForSource(sourceName) {
  if (sourceName === '99acres') {
    const missing = [];
    if (!config.partners.ninetyNineAcresApiKey) missing.push('NINETY_NINE_ACRES_API_KEY');
    if (!config.partners.ninetyNineAcresFeedUrl) missing.push('NINETY_NINE_ACRES_FEED_URL');
    return missing;
  }
  if (sourceName === 'magicbricks') {
    const missing = [];
    if (!config.partners.magicbricksApiKey) missing.push('MAGICBRICKS_API_KEY');
    if (!config.partners.magicbricksFeedUrl) missing.push('MAGICBRICKS_FEED_URL');
    return missing;
  }
  if (sourceName === 'housing') {
    const missing = [];
    if (!config.partners.housingPartnerToken) missing.push('HOUSING_PARTNER_TOKEN');
    if (!config.partners.housingFeedUrl) missing.push('HOUSING_FEED_URL');
    return missing;
  }
  if (sourceName === 'squareyards') {
    const missing = [];
    if (!config.partners.squareyardsApiKey) missing.push('SQUAREYARDS_API_KEY');
    if (!config.partners.squareyardsFeedUrl) missing.push('SQUAREYARDS_FEED_URL');
    return missing;
  }
  if (sourceName === 'nestaway') {
    const missing = [];
    if (!config.partners.nestawayApiKey) missing.push('NESTAWAY_API_KEY');
    if (!config.partners.nestawayFeedUrl) missing.push('NESTAWAY_FEED_URL');
    return missing;
  }
  if (sourceName === 'makaan') {
    const missing = [];
    if (!config.partners.makaanPartnerToken) missing.push('MAKAAN_PARTNER_TOKEN');
    if (!config.partners.makaanFeedUrl) missing.push('MAKAAN_FEED_URL');
    return missing;
  }
  if (sourceName === 'realestateindia') {
    const missing = [];
    if (!config.partners.realestateindiaApiKey) missing.push('REALESTATEINDIA_API_KEY');
    if (!config.partners.realestateindiaFeedUrl) missing.push('REALESTATEINDIA_FEED_URL');
    return missing;
  }
  if (sourceName === 'commonfloor') {
    const missing = [];
    if (!config.partners.commonfloorApiKey) missing.push('COMMONFLOOR_API_KEY');
    if (!config.partners.commonfloorFeedUrl) missing.push('COMMONFLOOR_FEED_URL');
    return missing;
  }
  if (sourceName === 'proptiger') {
    const missing = [];
    if (!config.partners.proptigerPartnerToken) missing.push('PROPTIGER_PARTNER_TOKEN');
    if (!config.partners.proptigerFeedUrl) missing.push('PROPTIGER_FEED_URL');
    return missing;
  }
  if (sourceName === 'housing_board') {
    return config.partners.dataGovInApiKey ? [] : ['DATA_GOV_IN_API_KEY (optional for Data.gov.in live API)'];
  }
  return [];
}

export class SourceRegistryService {
  /**
   * Retrieves all registered sources and their detailed legal permissions
   */
  static getAllSources() {
    const rows = db.prepare(`
      SELECT s.*, 
             p.permission_status, p.agreement_reference, p.permitted_fields,
             p.usage_rights, p.image_usage_rights, p.contact_usage_rights,
             p.last_permission_review_at, p.notes, p.block_reason,
             (SELECT COUNT(*) FROM properties WHERE source_id = s.id) as total_listings_count,
             (SELECT MAX(executed_at) FROM ingestion_logs WHERE source_id = s.id) as last_sync_at
      FROM property_sources s
      LEFT JOIN data_source_permissions p ON s.id = p.source_id
      ORDER BY s.created_at ASC
    `).all();

    return rows.map(r => ({
      id: r.id,
      name: r.name,
      displayName: r.display_name,
      sourceType: r.source_type,
      status: r.status,
      baseUrl: r.base_url,
      rateLimitPerMinute: r.rate_limit_per_minute,
      syncFrequencyMinutes: r.sync_frequency_minutes,
      isActive: Boolean(r.is_active),
      permissionStatus: r.permission_status || PERMISSION_STATES.DISABLED,
      agreementReference: r.agreement_reference,
      permittedFields: JSON.parse(r.permitted_fields || '[]'),
      usageRights: JSON.parse(r.usage_rights || '[]'),
      imageUsageRights: r.image_usage_rights || 'NONE',
      contactUsageRights: r.contact_usage_rights || 'PROHIBITED',
      notes: r.notes,
      blockReason: r.block_reason || null,
      totalListings: r.total_listings_count || 0,
      lastSyncAt: r.last_sync_at,
      missingCredentials: getMissingCredentialsForSource(r.name),
      credentialsConfigured: getMissingCredentialsForSource(r.name).length === 0,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  /**
   * Get single source by ID or name
   */
  static getSourceById(idOrName) {
    const row = db.prepare(`
      SELECT s.*, 
             p.permission_status, p.agreement_reference, p.permitted_fields,
             p.usage_rights, p.image_usage_rights, p.contact_usage_rights,
             p.last_permission_review_at, p.notes, p.block_reason
      FROM property_sources s
      LEFT JOIN data_source_permissions p ON s.id = p.source_id
      WHERE s.id = ? OR s.name = ?
    `).get(idOrName, idOrName);

    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      displayName: row.display_name,
      sourceType: row.source_type,
      status: row.status,
      baseUrl: row.base_url,
      rateLimitPerMinute: row.rate_limit_per_minute,
      syncFrequencyMinutes: row.sync_frequency_minutes,
      isActive: Boolean(row.is_active),
      permissionStatus: row.permission_status || PERMISSION_STATES.DISABLED,
      agreementReference: row.agreement_reference,
      permittedFields: JSON.parse(row.permitted_fields || '[]'),
      usageRights: JSON.parse(row.usage_rights || '[]'),
      imageUsageRights: row.image_usage_rights || 'NONE',
      contactUsageRights: row.contact_usage_rights || 'PROHIBITED',
      notes: row.notes,
      blockReason: row.block_reason || null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Updates permission status and contractual rights for a source (Admin Only)
   */
  static updatePermission(sourceId, updates, adminUser) {
    const now = new Date().toISOString();

    const current = db.prepare('SELECT id, status, is_active FROM property_sources WHERE id = ?').get(sourceId);
    if (!current) {
      throw new Error(`Source with ID '${sourceId}' not found.`);
    }

    const newStatus = updates.permissionStatus || current.status;
    const isActive = updates.isActive !== undefined ? (updates.isActive ? 1 : 0) : current.is_active;

    // Update source table
    db.prepare(`
      UPDATE property_sources
      SET status = ?, is_active = ?, updated_at = ?
      WHERE id = ?
    `).run(newStatus, isActive, now, sourceId);

    // Update or insert data_source_permissions
    const existingPerm = db.prepare('SELECT id FROM data_source_permissions WHERE source_id = ?').get(sourceId);
    if (existingPerm) {
      db.prepare(`
        UPDATE data_source_permissions
        SET permission_status = ?,
            agreement_reference = COALESCE(?, agreement_reference),
            permitted_fields = COALESCE(?, permitted_fields),
            usage_rights = COALESCE(?, usage_rights),
            image_usage_rights = COALESCE(?, image_usage_rights),
            contact_usage_rights = COALESCE(?, contact_usage_rights),
            notes = COALESCE(?, notes),
            last_permission_review_at = ?,
            reviewed_by = ?,
            updated_at = ?
        WHERE source_id = ?
      `).run(
        newStatus,
        updates.agreementReference || null,
        updates.permittedFields ? JSON.stringify(updates.permittedFields) : null,
        updates.usageRights ? JSON.stringify(updates.usageRights) : null,
        updates.imageUsageRights || null,
        updates.contactUsageRights || null,
        updates.notes || null,
        now,
        adminUser?.id || null,
        now,
        sourceId
      );
    }

    // Append Audit Log
    db.prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, action, resource_type, resource_id, details, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuidv4(),
      adminUser?.id || 'usr-admin-001',
      adminUser?.email || 'admin@grihasaathi.in',
      'ADMIN',
      'UPDATE_DATA_SOURCE_PERMISSION',
      'PROPERTY_SOURCE',
      sourceId,
      JSON.stringify({ previousStatus: current.status, newStatus, updates }),
      now
    );

    return this.getAllSources().find(s => s.id === sourceId);
  }
}

export default SourceRegistryService;

