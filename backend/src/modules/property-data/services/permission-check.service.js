// Griha Saathi — Legal Permission & Access Control Service
// Strictly enforces contractual usage boundaries and prevents unauthorized data ingestion

import db from '../../../db/database.js';
import { PERMISSION_STATES } from '../constants/geoData.js';

export class PermissionCheckService {
  /**
   * Retrieves active permission and legal boundary record for a source
   * @param {string} sourceIdOrName
   * @returns {object|null}
   */
  static getSourcePermission(sourceIdOrName) {
    const row = db.prepare(`
      SELECT s.id as source_id, s.name as source_name, s.display_name, s.source_type, s.status as source_status,
             s.rate_limit_per_minute, s.sync_frequency_minutes, s.is_active,
             p.id as permission_id, p.permission_status, p.agreement_reference, p.permitted_fields,
             p.usage_rights, p.image_usage_rights, p.contact_usage_rights, p.prohibited_actions,
             p.allowed_update_frequency_minutes, p.data_retention_days, p.notes, p.last_permission_review_at
      FROM property_sources s
      LEFT JOIN data_source_permissions p ON s.id = p.source_id
      WHERE s.id = ? OR s.name = ?
    `).get(sourceIdOrName, sourceIdOrName);

    if (!row) return null;

    return {
      sourceId: row.source_id,
      sourceName: row.source_name,
      displayName: row.display_name,
      sourceType: row.source_type,
      sourceStatus: row.source_status,
      permissionStatus: row.permission_status || PERMISSION_STATES.DISABLED,
      agreementReference: row.agreement_reference,
      permittedFields: JSON.parse(row.permitted_fields || '[]'),
      usageRights: JSON.parse(row.usage_rights || '[]'),
      imageUsageRights: row.image_usage_rights || 'NONE',
      contactUsageRights: row.contact_usage_rights || 'PROHIBITED',
      prohibitedActions: JSON.parse(row.prohibited_actions || '[]'),
      rateLimitPerMinute: row.rate_limit_per_minute || 30,
      syncFrequencyMinutes: row.allowed_update_frequency_minutes || 1440,
      dataRetentionDays: row.data_retention_days || 365,
      isActive: Boolean(row.is_active),
      notes: row.notes,
      lastReviewedAt: row.last_permission_review_at,
    };
  }

  /**
   * Checks whether extraction or sync is legally authorized for this source
   * @param {string} sourceIdOrName
   * @returns {{ allowed: boolean, reason: string|null, permission: object|null }}
   */
  static isIngestionPermitted(sourceIdOrName) {
    const perm = this.getSourcePermission(sourceIdOrName);

    if (!perm) {
      return {
        allowed: false,
        reason: `Source '${sourceIdOrName}' is not registered in Griha Saathi Source Registry.`,
        permission: null
      };
    }

    if (!perm.isActive) {
      return {
        allowed: false,
        reason: `Source '${perm.displayName}' is currently marked INACTIVE.`,
        permission: perm
      };
    }

    if (perm.permissionStatus !== PERMISSION_STATES.APPROVED) {
      return {
        allowed: false,
        reason: `Access legally blocked: Source '${perm.displayName}' has status '${perm.permissionStatus}'. Extraction is strictly prohibited without verified written authorization.`,
        permission: perm
      };
    }

    return { allowed: true, reason: null, permission: perm };
  }

  /**
   * Sanitizes a listing payload against permitted fields specified in source contract
   * @param {object} rawListing
   * @param {object} permission
   * @returns {object} Filtered listing with unpermitted attributes stripped
   */
  static enforceFieldGate(rawListing, permission) {
    if (!permission || !permission.permittedFields) {
      return {};
    }

    const permitted = new Set(permission.permittedFields);
    const sanitized = {};

    // Mandatory core structural & system provenance/verification fields
    const coreKeys = [
      'id', 'sourceId', 'source', 'sourceType', 'originalListingId', 'sourceUrl',
      'title', 'category', 'rent', 'deposit', 'maintenance', 'availabilityStatus',
      'verificationStatus', 'posterCategory', 'brokerReraId', 'ownerAuthorizationRef',
      'isUnavailable', 'parking', 'floorNumber', 'totalFloors', 'availableFrom',
      'coverImage', 'preferredTenants', 'balconies',
    ];
    for (const key of coreKeys) {
      if (rawListing[key] !== undefined && (
        permitted.has(key) ||
        key.startsWith('original') ||
        key === 'id' ||
        key.startsWith('source') ||
        key === 'availabilityStatus' ||
        key === 'verificationStatus' ||
        key === 'posterCategory' ||
        key === 'brokerReraId' ||
        key === 'ownerAuthorizationRef' ||
        key === 'isUnavailable' ||
        key === 'parking' ||
        key === 'floorNumber' ||
        key === 'totalFloors' ||
        key === 'availableFrom' ||
        key === 'coverImage'
      )) {
        sanitized[key] = rawListing[key];
      }
    }

    // Alias mapping for canonical permitted fields
    if (permitted.has('carpetArea') && rawListing.carpetAreaSqft !== undefined) {
      sanitized.carpetAreaSqft = rawListing.carpetAreaSqft;
    }
    if ((permitted.has('contact') || permitted.has('landlord')) && rawListing.landlord !== undefined) {
      sanitized.landlord = rawListing.landlord;
    }

    // Secondary permitted fields
    for (const [key, value] of Object.entries(rawListing)) {
      if (permitted.has(key)) {
        sanitized[key] = value;
      }
    }

    // Media rights enforcement
    if (permission.imageUsageRights === 'NONE') {
      sanitized.images = [];
      sanitized.coverImage = null;
    } else if (permission.imageUsageRights === 'THUMBNAIL_ONLY' && Array.isArray(sanitized.images)) {
      sanitized.images = sanitized.images.slice(0, 1);
    }

    // Contact privacy enforcement
    if (permission.contactUsageRights === 'PROHIBITED') {
      delete sanitized.contactPhone;
      delete sanitized.contactEmail;
      delete sanitized.landlordPhone;
      delete sanitized.landlordEmail;
    } else if (permission.contactUsageRights === 'MASKED_ONLY') {
      if (sanitized.contactPhone) {
        sanitized.contactPhone = this.maskPhone(sanitized.contactPhone);
      }
      if (sanitized.landlordPhone) {
        sanitized.landlordPhone = this.maskPhone(sanitized.landlordPhone);
      }
    }

    return sanitized;
  }

  /**
   * Helper to mask phone numbers conforming to DPDP privacy standards
   */
  static maskPhone(phone) {
    if (!phone) return null;
    const clean = String(phone).replace(/[^0-9+]/g, '');
    if (clean.length < 10) return '+91 ******' + clean.slice(-2);
    return clean.slice(0, 4) + ' *** ' + clean.slice(-3);
  }
}

export default PermissionCheckService;
