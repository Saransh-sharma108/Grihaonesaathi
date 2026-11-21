import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_FILE || path.join(dataDir, 'griha_saathi.db');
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
    CREATE INDEX IF NOT EXISTS idx_locations_geo ON property_locations(state, city, locality);
    CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id, created_at);
  `);
}

export default db;

