import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import { LAUNCH_REGIONS, ALL_INDIA_REGIONS } from '../constants/regions.js';
import { maskAadhaar, encryptBuffer } from '../utils/crypto.js';

export class VerificationService {
  static initiateRequest(landlordId, { dealId, propertyId, tenantId, targetState, targetPoliceStation }) {
    // Check if property belongs to this landlord
    const prop = db.prepare('SELECT landlord_id FROM properties WHERE id = ?').get(propertyId);
    if (!prop || prop.landlord_id !== landlordId) {
      const error = new Error('You can only initiate verification for properties you own.');
      error.statusCode = 403;
      throw error;
    }

    // Check if an active verification exists
    const existing = db.prepare(`
      SELECT id, status FROM verification_requests
      WHERE property_id = ? AND tenant_id = ? AND status NOT IN ('REJECTED')
    `).get(propertyId, tenantId);

    if (existing) {
      const error = new Error(`An active verification request already exists (Status: ${existing.status}).`);
      error.statusCode = 400;
      throw error;
    }

    const reqId = uuidv4();
    const now = new Date().toISOString();
    const stateConfig =
      ALL_INDIA_REGIONS.find((r) => r.name === targetState || r.geoName === targetState) ||
      LAUNCH_REGIONS[0];

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO verification_requests (
          id, deal_id, property_id, landlord_id, tenant_id, target_state, target_police_station,
          status, official_portal_url, consent_obtained, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'CONSENT_PENDING', ?, 0, ?, ?)
      `).run(
        reqId,
        dealId || null,
        propertyId,
        landlordId,
        tenantId,
        targetState,
        targetPoliceStation,
        stateConfig.policePortalUrl,
        now,
        now
      );

      // Notify tenant
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'Police Verification Initiated', ?, 'VERIFICATION', '/renter/verification', 0, ?)
      `).run(
        uuidv4(),
        tenantId,
        `Your landlord initiated tenant police verification for ${targetState}. Please review and grant informed consent.`,
        now
      );
    });

    tx();

    return this.getById(reqId, landlordId);
  }

  static grantTenantConsent(verificationId, tenantId, consentVersion = 'DPDP-2023-V1.2') {
    const req = db.prepare('SELECT * FROM verification_requests WHERE id = ?').get(verificationId);
    if (!req) {
      const error = new Error('Verification request not found.');
      error.statusCode = 404;
      throw error;
    }

    if (req.tenant_id !== tenantId) {
      const error = new Error('Only the designated tenant can provide DPDP consent.');
      error.statusCode = 403;
      throw error;
    }

    if (req.status !== 'CONSENT_PENDING') {
      const error = new Error(`Cannot record consent for status: ${req.status}`);
      error.statusCode = 400;
      throw error;
    }

    const now = new Date().toISOString();

    const tx = db.transaction(() => {
      db.prepare(`
        UPDATE verification_requests
        SET consent_obtained = 1, consent_timestamp = ?, consent_version = ?,
            status = 'DOCUMENTS_PENDING', updated_at = ?
        WHERE id = ?
      `).run(now, consentVersion, now, verificationId);

      // Notify landlord that consent is received
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'Tenant Consent Granted', 'Tenant provided informed consent for police verification. Awaiting document uploads.', 'VERIFICATION', '/landlord/verification', 0, ?)
      `).run(uuidv4(), req.landlord_id, now);
    });

    tx();

    return this.getById(verificationId, tenantId);
  }

  static uploadDocument(verificationId, tenantId, { documentType, identifier, fileBuffer, fileName }) {
    const req = db.prepare('SELECT * FROM verification_requests WHERE id = ?').get(verificationId);
    if (!req) {
      const error = new Error('Verification request not found.');
      error.statusCode = 404;
      throw error;
    }

    if (req.tenant_id !== tenantId) {
      const error = new Error('Unauthorized.');
      error.statusCode = 403;
      throw error;
    }

    const maskedId = documentType === 'AADHAAR_MASKED' ? maskAadhaar(identifier) : identifier.slice(-4).padStart(identifier.length, 'X');
    
    // Encrypt file buffer with AES-256 envelope encryption
    const { iv, encryptedData } = encryptBuffer(fileBuffer || Buffer.from('SAMPLE_ENCRYPTED_IDENTITY_DOCUMENT_PAYLOAD'));
    const docId = uuidv4();
    const now = new Date().toISOString();
    const retentionExpiry = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(); // 1-year retention

    db.prepare(`
      INSERT INTO verification_documents (
        id, verification_id, document_type, encrypted_file_path, masked_identifier, encryption_iv, uploaded_at, retention_expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      docId,
      verificationId,
      documentType,
      `secure/vault/${docId}.enc`,
      maskedId,
      iv,
      now,
      retentionExpiry
    );

    return {
      documentId: docId,
      documentType,
      maskedIdentifier: maskedId,
      uploadedAt: now,
    };
  }

  static submitOfficialReference(verificationId, landlordId, { officialReferenceNumber, officialPortalUrl, submissionDate }) {
    const req = db.prepare('SELECT * FROM verification_requests WHERE id = ?').get(verificationId);
    if (!req) {
      const error = new Error('Verification request not found.');
      error.statusCode = 404;
      throw error;
    }

    if (req.landlord_id !== landlordId) {
      const error = new Error('Only the landlord can record the official police portal submission.');
      error.statusCode = 403;
      throw error;
    }

    if (!req.consent_obtained) {
      const error = new Error('Cannot submit verification without prior tenant informed consent.');
      error.statusCode = 400;
      throw error;
    }

    const now = new Date().toISOString();

    const tx = db.transaction(() => {
      db.prepare(`
        UPDATE verification_requests
        SET official_reference_number = ?, official_portal_url = ?, submission_date = ?,
            status = 'SUBMITTED', updated_at = ?
        WHERE id = ?
      `).run(officialReferenceNumber, officialPortalUrl, submissionDate, now, verificationId);

      // Notify tenant of official submission
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'Police Verification Submitted', ?, 'VERIFICATION', '/renter/verification', 0, ?)
      `).run(
        uuidv4(),
        req.tenant_id,
        `Your verification application was submitted to the official portal (Ref: ${officialReferenceNumber}). Currently awaiting police review.`,
        now
      );
    });

    tx();

    return this.getById(verificationId, landlordId);
  }

  static getUserRequests(userId, role) {
    const isLandlord = role === 'LANDLORD';
    const field = isLandlord ? 'vr.landlord_id' : 'vr.tenant_id';

    const rows = db.prepare(`
      SELECT vr.*,
             p.title as property_title, p.category,
             pl.city, pl.locality,
             u_tenant.full_name as tenant_name, u_tenant.email as tenant_email,
             u_landlord.full_name as landlord_name
      FROM verification_requests vr
      JOIN properties p ON vr.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_tenant ON vr.tenant_id = u_tenant.id
      JOIN users u_landlord ON vr.landlord_id = u_landlord.id
      WHERE ${field} = ?
      ORDER BY vr.created_at DESC
    `).all(userId);

    return rows.map((r) => this.hydrateRequest(r));
  }

  static getById(verificationId, userId = null) {
    const row = db.prepare(`
      SELECT vr.*,
             p.title as property_title, p.category,
             pl.state, pl.city, pl.locality, pl.postal_code,
             u_tenant.full_name as tenant_name, u_tenant.email as tenant_email, u_tenant.phone_number as tenant_phone,
             u_landlord.full_name as landlord_name, u_landlord.email as landlord_email
      FROM verification_requests vr
      JOIN properties p ON vr.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_tenant ON vr.tenant_id = u_tenant.id
      JOIN users u_landlord ON vr.landlord_id = u_landlord.id
      WHERE vr.id = ?
    `).get(verificationId);

    if (!row) return null;
    return this.hydrateRequest(row);
  }

  static hydrateRequest(row) {
    const docs = db.prepare(`
      SELECT id, document_type, masked_identifier, uploaded_at, retention_expires_at
      FROM verification_documents
      WHERE verification_id = ?
    `).all(row.id);

    const regionConfig =
      ALL_INDIA_REGIONS.find((r) => r.name === row.target_state || r.geoName === row.target_state) ||
      LAUNCH_REGIONS[0];

    return {
      id: row.id,
      dealId: row.deal_id,
      propertyId: row.property_id,
      propertyTitle: row.property_title,
      propertyCategory: row.category,
      propertyLocation: `${row.locality}, ${row.city}`,
      tenantId: row.tenant_id,
      tenantName: row.tenant_name,
      tenantEmail: row.tenant_email,
      landlordId: row.landlord_id,
      landlordName: row.landlord_name,
      targetState: row.target_state,
      targetPoliceStation: row.target_police_station,
      status: row.status,
      officialReferenceNumber: row.official_reference_number,
      officialPortalUrl: row.official_portal_url || regionConfig.policePortalUrl,
      submissionDate: row.submission_date,
      consentObtained: !!row.consent_obtained,
      consentTimestamp: row.consent_timestamp,
      consentVersion: row.consent_version,
      rejectionNotes: row.rejection_notes,
      portalName: regionConfig.portalName,
      guidanceNotes: regionConfig.guidanceNotes,
      documents: docs.map(d => ({
        id: d.id,
        documentType: d.document_type,
        maskedIdentifier: d.masked_identifier,
        uploadedAt: d.uploaded_at,
        retentionExpiresAt: d.retention_expires_at,
      })),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export default VerificationService;

