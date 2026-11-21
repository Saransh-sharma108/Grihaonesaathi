-- =======================================================================
-- GRIHA SAATHI — PRODUCTION DATABASE SCHEMA (POSTGRESQL COMPATIBLE)
-- Version: 1.0.0
-- Compliant with: DPDP Act 2023, RBI / Real Estate Data Integrity Standards
-- =======================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMERATED TYPES
CREATE TYPE user_role_enum AS ENUM ('RENTER', 'LANDLORD', 'ADMIN', 'MODERATOR', 'VERIFICATION_OPS');
CREATE TYPE property_category_enum AS ENUM ('APARTMENT', 'INDEPENDENT_HOUSE', 'FLAT', 'PG', 'ROOM', 'SHARED_ACCOMMODATION', 'HOSTEL', 'STUDIO', 'COMMERCIAL');
CREATE TYPE furnishing_status_enum AS ENUM ('UNFURNISHED', 'SEMI_FURNISHED', 'FULLY_FURNISHED');
CREATE TYPE listing_status_enum AS ENUM ('DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED', 'RENTED', 'ARCHIVED', 'REJECTED');
CREATE TYPE connection_status_enum AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'BLOCKED');
CREATE TYPE negotiation_status_enum AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'COUNTEROFFER_RECEIVED', 'EXPIRED', 'CANCELLED');
CREATE TYPE deal_status_enum AS ENUM ('AGREED', 'AGREEMENT_DRAFT_GENERATED', 'AWAITING_SIGNATURES', 'EXECUTED', 'ACTIVE', 'COMPLETED', 'TERMINATED', 'CANCELLED');
CREATE TYPE verification_status_enum AS ENUM ('NOT_STARTED', 'CONSENT_PENDING', 'DOCUMENTS_PENDING', 'SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'ACTION_REQUIRED');
CREATE TYPE visit_status_enum AS ENUM ('PROPOSED', 'CONFIRMED', 'RESCHEDULED', 'CANCELLED', 'COMPLETED');
CREATE TYPE report_status_enum AS ENUM ('PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED');

-- =======================================================================
-- 3. CORE IDENTITY & AUTHENTICATION
-- =======================================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    full_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20),
    is_phone_verified BOOLEAN DEFAULT FALSE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    google_id VARCHAR(255) UNIQUE,
    avatar_url VARCHAR(500),
    active_role user_role_enum DEFAULT 'RENTER',
    is_active BOOLEAN DEFAULT TRUE,
    is_suspended BOOLEAN DEFAULT FALSE,
    terms_accepted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    terms_version VARCHAR(20) DEFAULT 'v1.0.0',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role user_role_enum NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, role)
);

CREATE TABLE renter_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    occupation VARCHAR(100),
    preferred_locations JSONB DEFAULT '[]'::jsonb,
    budget_min_paise BIGINT,
    budget_max_paise BIGINT,
    family_type VARCHAR(50), -- Bachelor, Family, Student, Corporate
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE landlord_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    id_verified BOOLEAN DEFAULT FALSE,
    police_verified BOOLEAN DEFAULT FALSE,
    verification_badge_level VARCHAR(50) DEFAULT 'STANDARD',
    response_time_minutes INT DEFAULT 60,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================================================================
-- 4. PROPERTY SYSTEM
-- =======================================================================

CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category property_category_enum NOT NULL,
    monthly_rent_paise BIGINT NOT NULL, -- Stored in paise (1 INR = 100 paise)
    security_deposit_paise BIGINT NOT NULL,
    maintenance_paise BIGINT DEFAULT 0,
    furnishing furnishing_status_enum DEFAULT 'UNFURNISHED',
    bedrooms INT NOT NULL DEFAULT 1,
    bathrooms INT NOT NULL DEFAULT 1,
    balconies INT DEFAULT 0,
    carpet_area_sqft INT NOT NULL,
    floor_number INT DEFAULT 0,
    total_floors INT DEFAULT 1,
    preferred_tenants JSONB DEFAULT '[]'::jsonb, -- e.g. ["Family", "Working Professionals"]
    available_from DATE NOT NULL,
    status listing_status_enum DEFAULT 'ACTIVE',
    rejection_reason TEXT,
    view_count INT DEFAULT 0,
    save_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE property_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID UNIQUE NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    state VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    locality VARCHAR(150) NOT NULL,
    sub_locality VARCHAR(150),
    postal_code VARCHAR(10) NOT NULL,
    exact_address TEXT NOT NULL, -- Protected: shared only with connected/approved renters
    landmark VARCHAR(200),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE property_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    image_url VARCHAR(1000) NOT NULL,
    caption VARCHAR(255),
    is_cover BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE property_amenities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    amenity_name VARCHAR(100) NOT NULL,
    category VARCHAR(50), -- Security, Power, Parking, Lifestyle
    UNIQUE(property_id, amenity_name)
);

CREATE TABLE saved_properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, property_id)
);

-- =======================================================================
-- 5. CONNECTIONS, ENQUIRIES & REAL-TIME MESSAGING
-- =======================================================================

CREATE TABLE connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    renter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    status connection_status_enum DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(renter_id, landlord_id, property_id)
);

CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    renter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(renter_id, landlord_id, property_id)
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE property_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    renter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    proposed_date DATE NOT NULL,
    proposed_time_slot VARCHAR(50) NOT NULL,
    status visit_status_enum DEFAULT 'PROPOSED',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================================================================
-- 6. NEGOTIATIONS & RENTAL DEALS
-- =======================================================================

CREATE TABLE negotiations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    renter_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    proposed_rent_paise BIGINT NOT NULL,
    proposed_deposit_paise BIGINT NOT NULL,
    proposed_move_in DATE NOT NULL,
    current_status negotiation_status_enum DEFAULT 'PENDING',
    active_proposer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE counteroffers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    negotiation_id UUID NOT NULL REFERENCES negotiations(id) ON DELETE CASCADE,
    proposer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    proposed_rent_paise BIGINT NOT NULL,
    proposed_deposit_paise BIGINT NOT NULL,
    proposed_move_in DATE NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE rental_deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    renter_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    negotiation_id UUID REFERENCES negotiations(id),
    agreed_rent_paise BIGINT NOT NULL,
    agreed_deposit_paise BIGINT NOT NULL,
    move_in_date DATE NOT NULL,
    status deal_status_enum DEFAULT 'AGREED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE rental_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID UNIQUE NOT NULL REFERENCES rental_deals(id) ON DELETE CASCADE,
    document_url VARCHAR(1000),
    is_draft BOOLEAN DEFAULT TRUE,
    draft_generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    executed_at TIMESTAMP WITH TIME ZONE,
    stamp_duty_guidelines_acknowledged BOOLEAN DEFAULT FALSE,
    state_jurisdiction VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================================================================
-- 7. DPDP ACT 2023 COMPLIANT POLICE VERIFICATION SYSTEM
-- =======================================================================

CREATE TABLE verification_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID REFERENCES rental_deals(id) ON DELETE SET NULL,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    tenant_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    target_state VARCHAR(100) NOT NULL,
    target_police_station VARCHAR(200) NOT NULL,
    status verification_status_enum DEFAULT 'CONSENT_PENDING',
    official_reference_number VARCHAR(100),
    official_portal_url VARCHAR(500),
    submission_date DATE,
    consent_obtained BOOLEAN DEFAULT FALSE,
    consent_timestamp TIMESTAMP WITH TIME ZONE,
    consent_version VARCHAR(20),
    rejection_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE verification_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    verification_id UUID NOT NULL REFERENCES verification_requests(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL, -- e.g. AADHAAR_MASKED, VOTER_ID, PASSPORT, EMPLOYMENT_LETTER
    encrypted_file_path VARCHAR(500) NOT NULL,
    masked_identifier VARCHAR(50), -- e.g. XXXX-XXXX-1234
    encryption_iv VARCHAR(64) NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    retention_expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- =======================================================================
-- 8. NOTIFICATIONS, REPORTS & AUDIT LOGGING
-- =======================================================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    category VARCHAR(50) NOT NULL, -- DEAL, NEGOTIATION, MESSAGE, VERIFICATION, SYSTEM
    link_url VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    reported_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    reason VARCHAR(100) NOT NULL,
    details TEXT NOT NULL,
    status report_status_enum DEFAULT 'PENDING',
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255),
    actor_role VARCHAR(50),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(100),
    ip_address VARCHAR(50),
    user_agent TEXT,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================================================================
-- 9. PERFORMANCE INDEXES
-- =======================================================================

CREATE INDEX idx_properties_search ON properties(category, status, monthly_rent_paise);
CREATE INDEX idx_locations_geo ON property_locations(state, city, locality, postal_code);
CREATE INDEX idx_locations_coords ON property_locations(latitude, longitude);
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id, created_at DESC);

