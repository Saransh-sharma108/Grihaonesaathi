import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import config from '../config/env.js';
import { runMigrations } from './migrations.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, '../..');

const dataDir = path.resolve(backendDir, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const rawDbPath = config.db.file || path.join(dataDir, 'griha_saathi.db');
const dbPath = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(backendDir, rawDbPath);
export const db = new Database(dbPath);

// Enable WAL mode and foreign key enforcement for data integrity
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    -- 1. Identity & Role Management
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      full_name TEXT NOT NULL,
      phone_number TEXT,
      is_phone_verified INTEGER DEFAULT 0,
      is_email_verified INTEGER DEFAULT 0,
      google_id TEXT UNIQUE,
      avatar_url TEXT,
      active_role TEXT DEFAULT 'RENTER',
      is_active INTEGER DEFAULT 1,
      is_suspended INTEGER DEFAULT 0,
      terms_accepted_at TEXT NOT NULL,
      terms_version TEXT DEFAULT 'v1.0.0',
      reset_password_token TEXT,
      reset_password_expires_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_roles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      assigned_at TEXT NOT NULL,
      UNIQUE(user_id, role)
    );

    CREATE TABLE IF NOT EXISTS renter_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      occupation TEXT,
      preferred_locations TEXT DEFAULT '[]',
      budget_min_paise INTEGER,
      budget_max_paise INTEGER,
      family_type TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS landlord_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      id_verified INTEGER DEFAULT 0,
      police_verified INTEGER DEFAULT 0,
      verification_badge_level TEXT DEFAULT 'STANDARD',
      response_time_minutes INTEGER DEFAULT 60,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 2. Property Discovery & Listings
    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      landlord_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      monthly_rent_paise INTEGER NOT NULL,
      security_deposit_paise INTEGER NOT NULL,
      maintenance_paise INTEGER DEFAULT 0,
      furnishing TEXT DEFAULT 'UNFURNISHED',
      bedrooms INTEGER NOT NULL DEFAULT 1,
      bathrooms INTEGER NOT NULL DEFAULT 1,
      balconies INTEGER DEFAULT 0,
      carpet_area_sqft INTEGER NOT NULL,
      floor_number INTEGER DEFAULT 0,
      total_floors INTEGER DEFAULT 1,
      preferred_tenants TEXT DEFAULT '[]',
      available_from TEXT NOT NULL,
      status TEXT DEFAULT 'ACTIVE',
      rejection_reason TEXT,
      view_count INTEGER DEFAULT 0,
      save_count INTEGER DEFAULT 0,
      is_demo INTEGER DEFAULT 0,
      source_type TEXT DEFAULT 'DIRECT_LANDLORD',
      verification_evidence TEXT,
      license_type TEXT DEFAULT 'PROPRIETARY',
      geo_accuracy TEXT DEFAULT 'APPROXIMATE',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS property_locations (
      id TEXT PRIMARY KEY,
      property_id TEXT UNIQUE NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      state TEXT NOT NULL,
      city TEXT NOT NULL,
      locality TEXT NOT NULL,
      sub_locality TEXT,
      postal_code TEXT NOT NULL,
      exact_address TEXT NOT NULL,
      landmark TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS property_images (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      caption TEXT,
      is_cover INTEGER DEFAULT 0,
      display_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS property_amenities (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      amenity_name TEXT NOT NULL,
      category TEXT,
      UNIQUE(property_id, amenity_name)
    );

    CREATE TABLE IF NOT EXISTS saved_properties (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, property_id)
    );

    -- 3. Connections & Messaging
    CREATE TABLE IF NOT EXISTS connections (
      id TEXT PRIMARY KEY,
      renter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      landlord_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      status TEXT DEFAULT 'PENDING',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(renter_id, landlord_id, property_id)
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      renter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      landlord_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(renter_id, landlord_id, property_id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      read_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS property_visits (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      renter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      landlord_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      proposed_date TEXT NOT NULL,
      proposed_time_slot TEXT NOT NULL,
      status TEXT DEFAULT 'PROPOSED',
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 4. Negotiations & Rental Deals
    CREATE TABLE IF NOT EXISTS negotiations (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
      renter_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      landlord_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      proposed_rent_paise INTEGER NOT NULL,
      proposed_deposit_paise INTEGER NOT NULL,
      proposed_move_in TEXT NOT NULL,
      current_status TEXT DEFAULT 'PENDING',
      active_proposer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS counteroffers (
      id TEXT PRIMARY KEY,
      negotiation_id TEXT NOT NULL REFERENCES negotiations(id) ON DELETE CASCADE,
      proposer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      proposed_rent_paise INTEGER NOT NULL,
      proposed_deposit_paise INTEGER NOT NULL,
      proposed_move_in TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rental_deals (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
      renter_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      landlord_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      negotiation_id TEXT REFERENCES negotiations(id),
      agreed_rent_paise INTEGER NOT NULL,
      agreed_deposit_paise INTEGER NOT NULL,
      move_in_date TEXT NOT NULL,
      status TEXT DEFAULT 'AGREED',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rental_agreements (
      id TEXT PRIMARY KEY,
      deal_id TEXT UNIQUE NOT NULL REFERENCES rental_deals(id) ON DELETE CASCADE,
      document_url TEXT,
      is_draft INTEGER DEFAULT 1,
      draft_generated_at TEXT NOT NULL,
      executed_at TEXT,
      stamp_duty_guidelines_acknowledged INTEGER DEFAULT 0,
      state_jurisdiction TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    -- 5. DPDP-Compliant Police Verification Workflow
    CREATE TABLE IF NOT EXISTS verification_requests (
      id TEXT PRIMARY KEY,
      deal_id TEXT REFERENCES rental_deals(id) ON DELETE SET NULL,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
      landlord_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      tenant_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      target_state TEXT NOT NULL,
      target_police_station TEXT NOT NULL,
      status TEXT DEFAULT 'CONSENT_PENDING',
      official_reference_number TEXT,
      official_portal_url TEXT,
      submission_date TEXT,
      consent_obtained INTEGER DEFAULT 0,
      consent_timestamp TEXT,
      consent_version TEXT,
      rejection_notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS verification_documents (
      id TEXT PRIMARY KEY,
      verification_id TEXT NOT NULL REFERENCES verification_requests(id) ON DELETE CASCADE,
      document_type TEXT NOT NULL,
      encrypted_file_path TEXT NOT NULL,
      masked_identifier TEXT,
      encryption_iv TEXT NOT NULL,
      uploaded_at TEXT NOT NULL,
      retention_expires_at TEXT NOT NULL
    );

    -- 6. Notifications, Reports, Audit Logs
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      category TEXT NOT NULL,
      link_url TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reported_property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
      reported_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      reason TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT DEFAULT 'PENDING',
      admin_notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      actor_email TEXT,
      actor_role TEXT,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT,
      ip_address TEXT,
      user_agent TEXT,
      details TEXT DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    -- Performance Indexes
    CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
    CREATE INDEX IF NOT EXISTS idx_properties_rent ON properties(monthly_rent_paise);
    CREATE INDEX IF NOT EXISTS idx_properties_is_demo ON properties(is_demo);
    CREATE INDEX IF NOT EXISTS idx_properties_source_type ON properties(source_type);
    CREATE INDEX IF NOT EXISTS idx_locations_geo ON property_locations(state, city, locality);
    CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id, created_at);

    -- 7. Nationwide Real Estate Data Acquisition & Intelligence Engine
    CREATE TABLE IF NOT EXISTS property_sources (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      source_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'DISABLED',
      base_url TEXT,
      rate_limit_per_minute INTEGER DEFAULT 30,
      sync_frequency_minutes INTEGER DEFAULT 1440,
      is_active INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS data_source_permissions (
      id TEXT PRIMARY KEY,
      source_id TEXT UNIQUE NOT NULL REFERENCES property_sources(id) ON DELETE CASCADE,
      permission_status TEXT NOT NULL DEFAULT 'DISABLED',
      agreement_reference TEXT,
      agreement_document_url TEXT,
      permitted_fields TEXT NOT NULL DEFAULT '[]',
      usage_rights TEXT NOT NULL DEFAULT '[]',
      image_usage_rights TEXT NOT NULL DEFAULT 'NONE',
      contact_usage_rights TEXT NOT NULL DEFAULT 'PROHIBITED',
      allowed_update_frequency_minutes INTEGER DEFAULT 1440,
      data_retention_days INTEGER DEFAULT 365,
      prohibited_actions TEXT NOT NULL DEFAULT '["CAPTCHA_BYPASS", "LOGIN_SCRAPING", "AUTH_BYPASS", "PHONE_EXTRACTION"]',
      notes TEXT,
      last_permission_review_at TEXT NOT NULL,
      reviewed_by TEXT REFERENCES users(id),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ingestion_logs (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL REFERENCES property_sources(id) ON DELETE CASCADE,
      job_id TEXT,
      batch_id TEXT,
      status TEXT NOT NULL,
      records_fetched INTEGER DEFAULT 0,
      records_normalized INTEGER DEFAULT 0,
      records_inserted INTEGER DEFAULT 0,
      records_updated INTEGER DEFAULT 0,
      records_rejected INTEGER DEFAULT 0,
      duplicate_candidates_detected INTEGER DEFAULT 0,
      rejection_reasons TEXT DEFAULT '{}',
      errors TEXT DEFAULT '[]',
      duration_ms INTEGER DEFAULT 0,
      executed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS property_availability (
      id TEXT PRIMARY KEY,
      property_id TEXT UNIQUE NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'OWNER_CONFIRMED',
      confidence_score REAL DEFAULT 1.0,
      last_confirmed_at TEXT NOT NULL,
      last_checked_at TEXT NOT NULL,
      confirmation_method TEXT NOT NULL,
      expires_at TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS availability_history (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      previous_status TEXT,
      new_status TEXT NOT NULL,
      trigger_event TEXT NOT NULL,
      actor_id TEXT REFERENCES users(id),
      actor_type TEXT NOT NULL,
      proof_reference TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_permissions (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      contact_name TEXT NOT NULL,
      contact_role TEXT NOT NULL DEFAULT 'OWNER',
      contact_phone_masked TEXT NOT NULL,
      contact_phone_encrypted TEXT,
      contact_email_masked TEXT,
      consent_obtained INTEGER DEFAULT 0,
      consent_type TEXT NOT NULL DEFAULT 'DIRECT_PLATFORM',
      consent_timestamp TEXT,
      purpose_specification TEXT NOT NULL DEFAULT 'TENANCY_COMMUNICATION',
      retention_expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS property_media (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      media_type TEXT NOT NULL DEFAULT 'IMAGE',
      source_id TEXT REFERENCES property_sources(id),
      original_url TEXT NOT NULL,
      storage_url TEXT NOT NULL,
      usage_rights TEXT NOT NULL DEFAULT 'FULL_DISPLAY',
      attribution_text TEXT,
      is_cover INTEGER DEFAULT 0,
      display_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS data_sync_jobs (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL REFERENCES property_sources(id) ON DELETE CASCADE,
      job_type TEXT NOT NULL DEFAULT 'INCREMENTAL_SYNC',
      status TEXT NOT NULL DEFAULT 'QUEUED',
      scheduled_at TEXT NOT NULL,
      started_at TEXT,
      completed_at TEXT,
      retry_count INTEGER DEFAULT 0,
      max_retries INTEGER DEFAULT 3,
      backoff_seconds INTEGER DEFAULT 60,
      error_message TEXT,
      metrics TEXT DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS duplicate_review_queue (
      id TEXT PRIMARY KEY,
      canonical_property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      candidate_property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      confidence_score REAL NOT NULL,
      matching_factors TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
      reviewed_by TEXT REFERENCES users(id),
      reviewed_at TEXT,
      review_notes TEXT,
      created_at TEXT NOT NULL
    );

    -- 8. Email Verification & Google OTP Management
    CREATE TABLE IF NOT EXISTS email_otps (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'GOOGLE_AUTH',
      session_token TEXT UNIQUE NOT NULL,
      metadata TEXT DEFAULT '{}',
      attempts_left INTEGER DEFAULT 5,
      expires_at TEXT NOT NULL,
      last_sent_at TEXT NOT NULL,
      is_used INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 9. Historical Price Changes Tracking
    CREATE TABLE IF NOT EXISTS property_price_history (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      previous_rent_paise INTEGER NOT NULL,
      new_rent_paise INTEGER NOT NULL,
      previous_deposit_paise INTEGER,
      new_deposit_paise INTEGER,
      change_percent REAL DEFAULT 0,
      source_id TEXT REFERENCES property_sources(id),
      detected_at TEXT NOT NULL
    );

    -- 10. Multi-Stage Verification Audit Trail
    CREATE TABLE IF NOT EXISTS property_verification_history (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      verification_status TEXT NOT NULL,
      owner_identity_verified INTEGER DEFAULT 0,
      property_existence_verified INTEGER DEFAULT 0,
      ownership_authority_verified INTEGER DEFAULT 0,
      availability_confirmed INTEGER DEFAULT 0,
      verification_method TEXT,
      verified_by TEXT,
      notes TEXT,
      verified_at TEXT NOT NULL
    );

    -- Intelligence Engine Indexes
    CREATE INDEX IF NOT EXISTS idx_sources_status ON property_sources(status, is_active);
    CREATE INDEX IF NOT EXISTS idx_permissions_source ON data_source_permissions(source_id, permission_status);
    CREATE INDEX IF NOT EXISTS idx_ingestion_source ON ingestion_logs(source_id, executed_at);
    CREATE INDEX IF NOT EXISTS idx_availability_status ON property_availability(status, expires_at);
    CREATE INDEX IF NOT EXISTS idx_availability_history_prop ON availability_history(property_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_sync_jobs_status ON data_sync_jobs(status, scheduled_at);
    CREATE INDEX IF NOT EXISTS idx_duplicate_queue_status ON duplicate_review_queue(status, confidence_score);
    CREATE INDEX IF NOT EXISTS idx_email_otps_session ON email_otps(session_token);
    CREATE INDEX IF NOT EXISTS idx_email_otps_email ON email_otps(email, purpose);
    CREATE INDEX IF NOT EXISTS idx_price_history_prop ON property_price_history(property_id, detected_at);
    CREATE INDEX IF NOT EXISTS idx_verification_hist_prop ON property_verification_history(property_id, verified_at);
  `);

  // Safe Non-Destructive Migrations for Existing Properties Table
  const propertyMigrations = [
    `ALTER TABLE properties ADD COLUMN source_id TEXT REFERENCES property_sources(id)`,
    `ALTER TABLE properties ADD COLUMN original_listing_id TEXT`,
    `ALTER TABLE properties ADD COLUMN original_source_url TEXT`,
    `ALTER TABLE properties ADD COLUMN availability_status TEXT DEFAULT 'OWNER_CONFIRMED'`,
    `ALTER TABLE properties ADD COLUMN data_freshness_score REAL DEFAULT 1.0`,
    `ALTER TABLE properties ADD COLUMN last_synced_at TEXT`,
    `ALTER TABLE properties ADD COLUMN canonical_property_id TEXT REFERENCES properties(id)`,
    `ALTER TABLE properties ADD COLUMN is_demo INTEGER DEFAULT 0`,
    `ALTER TABLE properties ADD COLUMN source_type TEXT DEFAULT 'DIRECT_LANDLORD'`,
    `ALTER TABLE properties ADD COLUMN verification_evidence TEXT DEFAULT NULL`,
    `ALTER TABLE properties ADD COLUMN license_type TEXT DEFAULT 'PROPRIETARY'`,
    `ALTER TABLE properties ADD COLUMN geo_accuracy TEXT DEFAULT 'APPROXIMATE'`,
    `ALTER TABLE properties ADD COLUMN parking TEXT DEFAULT 'NONE'`,
    `ALTER TABLE properties ADD COLUMN poster_category TEXT DEFAULT 'OWNER'`,
    `ALTER TABLE properties ADD COLUMN broker_rera_id TEXT`,
    `ALTER TABLE properties ADD COLUMN owner_authorization_ref TEXT`,
    `ALTER TABLE properties ADD COLUMN verification_status TEXT DEFAULT 'UNVERIFIED'`,
    `ALTER TABLE properties ADD COLUMN is_stale_flagged INTEGER DEFAULT 0`,
    `ALTER TABLE properties ADD COLUMN is_suspicious_flagged INTEGER DEFAULT 0`,
    `ALTER TABLE properties ADD COLUMN suspicious_reason TEXT`,
    `ALTER TABLE properties ADD COLUMN built_up_area_sqft REAL`,
    `ALTER TABLE property_locations ADD COLUMN district TEXT`,
    `ALTER TABLE contact_permissions ADD COLUMN public_owner_name TEXT`,
    `ALTER TABLE contact_permissions ADD COLUMN public_owner_phone TEXT`,
    `ALTER TABLE contact_permissions ADD COLUMN public_owner_email TEXT`,
    `ALTER TABLE contact_permissions ADD COLUMN contact_method TEXT DEFAULT 'PLATFORM_CONNECTION'`,
    `ALTER TABLE data_source_permissions ADD COLUMN block_reason TEXT`,
    `ALTER TABLE users ADD COLUMN reset_password_token TEXT`,
    `ALTER TABLE users ADD COLUMN reset_password_expires_at TEXT`
  ];

  for (const migration of propertyMigrations) {
    try {
      db.exec(migration);
    } catch {
      // Column already exists in schema; ignore harmless duplicate column error
    }
  }

  // Additional indexes that depend on migrated columns
  try {
    db.exec(`CREATE INDEX IF NOT EXISTS idx_properties_verification ON properties(verification_status)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_properties_stale ON properties(is_stale_flagged)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_properties_suspicious ON properties(is_suspicious_flagged)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_properties_source_listing ON properties(source_id, original_listing_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_locations_district ON property_locations(district)`);
  } catch {
    // Ignore if index creation encountered harmless issue
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS assistant_knowledge_sources (
      id TEXT PRIMARY KEY,
      source_type TEXT NOT NULL CHECK (source_type IN ('PRODUCT', 'OFFICIAL_LEGAL')),
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      jurisdiction TEXT NOT NULL,
      reference TEXT,
      source_url TEXT,
      topic_key TEXT,
      published_at TEXT,
      last_checked_at TEXT,
      expires_at TEXT,
      status TEXT NOT NULL DEFAULT 'PENDING_REVIEW'
        CHECK (status IN ('PENDING_REVIEW', 'ACTIVE', 'STALE', 'SUPERSEDED', 'DISABLED')),
      content_sha256 TEXT NOT NULL,
      auto_refresh INTEGER NOT NULL DEFAULT 0,
      refresh_interval_days INTEGER NOT NULL DEFAULT 30,
      next_refresh_at TEXT,
      supersedes_source_id TEXT,
      reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      reviewed_at TEXT,
      last_sync_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assistant_knowledge_chunks (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL REFERENCES assistant_knowledge_sources(id) ON DELETE CASCADE,
      chunk_index INTEGER NOT NULL,
      content TEXT NOT NULL,
      UNIQUE(source_id, chunk_index)
    );

    CREATE TABLE IF NOT EXISTS assistant_knowledge_sync_runs (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL REFERENCES assistant_knowledge_sources(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      started_at TEXT NOT NULL,
      completed_at TEXT,
      error_code TEXT,
      content_sha256 TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_assistant_sources_search
      ON assistant_knowledge_sources(source_type, jurisdiction, status, topic_key);
    CREATE INDEX IF NOT EXISTS idx_assistant_chunks_source
      ON assistant_knowledge_chunks(source_id, chunk_index);
    CREATE INDEX IF NOT EXISTS idx_assistant_sync_due
      ON assistant_knowledge_sources(status, auto_refresh, next_refresh_at);
  `);

  runMigrations(db);
}

export default db;

