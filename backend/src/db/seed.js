import { v4 as uuidv4 } from 'uuid';
import db, { initDatabase } from './database.js';
import AssistantKnowledgeService from '../services/assistantKnowledgeService.js';
import config from '../config/env.js';

export async function seedDatabase() {
  initDatabase();
  AssistantKnowledgeService.seedProductSources();

  if (config.nodeEnv === 'production') {
    seedPropertyDataSources();
    return;
  }

  // Check if already seeded
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) {
    console.log('Core users already populated. Checking property data sources...');
    seedPropertyDataSources();
    return;
  }

  console.log('Seeding Griha Saathi database with launch regions and realistic entities...');

  const now = new Date().toISOString();

  // 1. Seed Users (Admin, Landlords, Renters)
  const users = [
    {
      id: 'usr-admin-001',
      email: 'admin@grihasaathi.in',
      fullName: 'Aarav Malhotra (Platform Administrator)',
      role: 'ADMIN',
      phone: '+91 98110 00001',
    },
    {
      id: 'usr-landlord-delhi',
      email: 'landlord.sharma@grihasaathi.in',
      fullName: 'Vikram Sharma',
      role: 'LANDLORD',
      phone: '+91 98101 23456',
    },
    {
      id: 'usr-landlord-punjab',
      email: 'landlord.kaur@grihasaathi.in',
      fullName: 'Harpreet Kaur',
      role: 'LANDLORD',
      phone: '+91 98140 87654',
    },
    {
      id: 'usr-landlord-jk',
      email: 'landlord.bhat@grihasaathi.in',
      fullName: 'Tariq Ahmad Bhat',
      role: 'LANDLORD',
      phone: '+91 94190 55443',
    },
    {
      id: 'usr-renter-delhi',
      email: 'renter.verma@grihasaathi.in',
      fullName: 'Ananya Verma',
      role: 'RENTER',
      phone: '+91 99580 11223',
    },
    {
      id: 'usr-renter-chandigarh',
      email: 'renter.singh@grihasaathi.in',
      fullName: 'Gurpreet Singh',
      role: 'RENTER',
      phone: '+91 98765 43210',
    },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, phone_number, is_phone_verified, is_email_verified, active_role, is_active, terms_accepted_at, created_at, updated_at)
    VALUES (?, ?, NULL, ?, ?, 0, 0, ?, 0, ?, ?, ?)
  `);

  const insertUserRole = db.prepare(`
    INSERT INTO user_roles (id, user_id, role, assigned_at)
    VALUES (?, ?, ?, ?)
  `);

  const insertLandlordProfile = db.prepare(`
    INSERT INTO landlord_profiles (id, user_id, id_verified, police_verified, verification_badge_level, response_time_minutes, created_at, updated_at)
    VALUES (?, ?, 1, ?, ?, 30, ?, ?)
  `);

  const insertRenterProfile = db.prepare(`
    INSERT INTO renter_profiles (id, user_id, occupation, preferred_locations, budget_min_paise, budget_max_paise, family_type, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const u of users) {
    insertUser.run(u.id, u.email, u.fullName, u.phone, u.role, now, now, now);
    insertUserRole.run(uuidv4(), u.id, u.role, now);

    if (u.role === 'LANDLORD') {
      insertLandlordProfile.run(uuidv4(), u.id, 1, 'VERIFIED_GOLD', now, now);
      // Also grant RENTER role so they can switch roles smoothly
      insertUserRole.run(uuidv4(), u.id, 'RENTER', now);
    } else if (u.role === 'RENTER') {
      insertRenterProfile.run(
        uuidv4(),
        u.id,
        'Senior Software Engineer',
        JSON.stringify(['South Delhi', 'Gurugram', 'Mohali']),
        2500000,
        5000000,
        'Family',
        now,
        now
      );
      // Also grant LANDLORD role to allow role switching demonstration
      insertUserRole.run(uuidv4(), u.id, 'LANDLORD', now);
    }
  }

  // 2. Seed Properties across the 5 Launch Regions
  const propertiesData = [
    {
      id: 'prop-delhi-001',
      landlordId: 'usr-landlord-delhi',
      title: 'Sunlit 3 BHK Heritage Floor with Private Terrace in Hauz Khas',
      description: 'Expansive 3-bedroom floor situated in peaceful green surroundings of Hauz Khas. Features Italian marble flooring, bespoke wooden cabinetry, 100% power backup, and modern modular kitchen.',
      category: 'APARTMENT',
      rentPaise: 4800000, // ₹48,000 / month
      depositPaise: 9600000, // ₹96,000 (2 months)
      maintenancePaise: 300000,
      furnishing: 'SEMI_FURNISHED',
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      carpetAreaSqft: 1850,
      floorNumber: 2,
      totalFloors: 3,
      preferredTenants: JSON.stringify(['Family', 'Working Professionals']),
      availableFrom: '2026-12-01',
      location: {
        state: 'Delhi (NCT)',
        city: 'South Delhi',
        locality: 'Hauz Khas',
        postalCode: '110016',
        exactAddress: 'E-42, Hauz Khas Enclave, New Delhi',
        landmark: 'Near Hauz Khas Metro Station Gate 2',
        lat: 28.5494,
        lng: 77.2001,
      },
      amenities: ['Power Backup', '24x7 Security', 'Covered Car Parking', 'Terrace Garden', 'Piped Gas', 'Air Conditioning'],
      images: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80',
      ],
    },
    {
      id: 'prop-gurugram-002',
      landlordId: 'usr-landlord-delhi',
      title: 'Luxury 4 BHK Penthouse overlooking Golf Course Road',
      description: 'Ultra-modern 4 BHK residence in gated condominium with panoramic Aravalli views, club membership, heated pool, 2 reserved basement parking slots, and round-the-clock concierge.',
      category: 'APARTMENT',
      rentPaise: 8500000, // ₹85,000 / month
      depositPaise: 17000000, // ₹1,70,000
      maintenancePaise: 800000,
      furnishing: 'FULLY_FURNISHED',
      bedrooms: 4,
      bathrooms: 4,
      balconies: 3,
      carpetAreaSqft: 2800,
      floorNumber: 14,
      totalFloors: 16,
      preferredTenants: JSON.stringify(['Corporate Executives', 'Family']),
      availableFrom: '2026-11-25',
      location: {
        state: 'Haryana',
        city: 'Gurugram',
        locality: 'Golf Course Road',
        postalCode: '122002',
        exactAddress: 'Tower 3, The Magnolias Precinct, DLF Phase 5, Gurugram',
        landmark: 'Sector 42-43 Rapid Metro',
        lat: 28.4595,
        lng: 77.0988,
      },
      amenities: ['Swimming Pool', 'Gymnasium', 'EV Charging Station', 'Clubhouse', 'Intercom', 'High Speed Elevators', 'CCTV Surveillance'],
      images: [
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
      ],
    },
    {
      id: 'prop-mohali-003',
      landlordId: 'usr-landlord-punjab',
      title: 'Independent 2 BHK Kothi Floor in Sector 70, Mohali',
      description: 'Well-ventilated north-facing ground floor with front garden, separate electricity meter, park-facing view, and peaceful residential neighborhood near Fortis Hospital.',
      category: 'INDEPENDENT_HOUSE',
      rentPaise: 2400000, // ₹24,000 / month
      depositPaise: 4800000, // ₹48,000
      maintenancePaise: 100000,
      furnishing: 'SEMI_FURNISHED',
      bedrooms: 2,
      bathrooms: 2,
      balconies: 1,
      carpetAreaSqft: 1400,
      floorNumber: 0,
      totalFloors: 2,
      preferredTenants: JSON.stringify(['Family', 'Working Professionals']),
      availableFrom: '2026-12-05',
      location: {
        state: 'Punjab',
        city: 'Mohali (SAS Nagar)',
        locality: 'Sector 70',
        postalCode: '160071',
        exactAddress: 'House 1420, Sector 70, SAS Nagar, Mohali',
        landmark: 'Near Yadvindra Public School',
        lat: 30.7029,
        lng: 76.7083,
      },
      amenities: ['Front Lawn', 'Car Parking', 'Submersible Water', 'Wide Tree-Lined Road', 'Security Guard'],
      images: [
        'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=1200&q=80',
      ],
    },
    {
      id: 'prop-shimla-004',
      landlordId: 'usr-landlord-delhi',
      title: 'Cedar Wood 2 BHK Valley View Cottage in Chotta Shimla',
      description: 'Serene hillside cottage featuring natural deodar wood paneling, dual fireplaces, floor-to-ceiling double-glazed windows looking over snow-dusted Himalayan ridges.',
      category: 'INDEPENDENT_HOUSE',
      rentPaise: 3200000, // ₹32,000 / month
      depositPaise: 6400000,
      maintenancePaise: 150000,
      furnishing: 'FULLY_FURNISHED',
      bedrooms: 2,
      bathrooms: 2,
      balconies: 2,
      carpetAreaSqft: 1250,
      floorNumber: 1,
      totalFloors: 2,
      preferredTenants: JSON.stringify(['Families', 'Writers / Remote Tech Professionals']),
      availableFrom: '2026-11-28',
      location: {
        state: 'Himachal Pradesh',
        city: 'Shimla',
        locality: 'Chotta Shimla',
        postalCode: '171002',
        exactAddress: 'Pine Retreat, Below Governor House Road, Chotta Shimla',
        landmark: 'Near HP Secretariat',
        lat: 31.0924,
        lng: 77.1852,
      },
      amenities: ['Central Heating', 'High Speed Fiber WiFi', 'Balcony Mountain View', 'Fireplace', 'Water Heaters in all baths'],
      images: [
        'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
      ],
    },
    {
      id: 'prop-srinagar-005',
      landlordId: 'usr-landlord-jk',
      title: 'Traditional Khatamband 3 BHK Villa in Rajbagh, Srinagar',
      description: 'Exquisite Kashmiri residential villa featuring artisanal Khatamband cedar ceilings, hamam heating for winter comfort, private walnut lawn, and proximity to Jhelum river promenade.',
      category: 'INDEPENDENT_HOUSE',
      rentPaise: 3800000, // ₹38,000 / month
      depositPaise: 7600000,
      maintenancePaise: 200000,
      furnishing: 'FULLY_FURNISHED',
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      carpetAreaSqft: 2200,
      floorNumber: 1,
      totalFloors: 2,
      preferredTenants: JSON.stringify(['Family', 'Corporate / Banking Executives']),
      availableFrom: '2026-12-01',
      location: {
        state: 'Jammu & Kashmir',
        city: 'Srinagar',
        locality: 'Rajbagh',
        postalCode: '190008',
        exactAddress: 'House 88, Near Hurriyat Chowk, Rajbagh Extension, Srinagar',
        landmark: 'Opposite Jhelum Riverside Walk',
        lat: 34.0624,
        lng: 74.8234,
      },
      amenities: ['Hamam Heating', 'Khatamband Craftwork', 'Gated Lawn', 'Solar Inverter Backup', 'Automated Gate'],
      images: [
        'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
      ],
    },
    {
      id: 'prop-delhi-dwarka-006',
      landlordId: 'usr-landlord-delhi',
      title: 'Spacious 2 BHK High-Rise Apartment in Dwarka Sector 10',
      description: 'Freshly painted apartment in cooperative society with round-the-clock water, PNG gas line, dedicated covered parking, and direct walking distance to metro station.',
      category: 'FLAT',
      rentPaise: 2600000, // ₹26,000 / month
      depositPaise: 5200000,
      maintenancePaise: 250000,
      furnishing: 'SEMI_FURNISHED',
      bedrooms: 2,
      bathrooms: 2,
      balconies: 2,
      carpetAreaSqft: 1100,
      floorNumber: 5,
      totalFloors: 8,
      preferredTenants: JSON.stringify(['Family', 'Working Couples']),
      availableFrom: '2026-11-20',
      location: {
        state: 'Delhi (NCT)',
        city: 'Dwarka',
        locality: 'Dwarka Sector 10',
        postalCode: '110075',
        exactAddress: 'Flat 502, Ashirwad Apartments, Sector 10, Dwarka, New Delhi',
        landmark: 'Opposite Dwarka Sector 10 Metro Station',
        lat: 28.5815,
        lng: 77.0573,
      },
      amenities: ['Metro Walkable', 'Gated Society', 'PNG Connection', 'Children Play Area', 'Elevator with Backup'],
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      ],
    },
    {
      id: 'prop-chandigarh-pg-007',
      landlordId: 'usr-landlord-punjab',
      title: 'Premium Single Occupancy PG for Techies in Phase 7 Mohali',
      description: 'Fully serviced air-conditioned single room for working professionals. Includes hygienic 3-time meals, daily housekeeping, 300 Mbps WiFi, RO drinking water, and washing machine facility.',
      category: 'PG',
      rentPaise: 1150000, // ₹11,500 / month
      depositPaise: 1150000, // 1 month deposit
      maintenancePaise: 0,
      furnishing: 'FULLY_FURNISHED',
      bedrooms: 1,
      bathrooms: 1,
      balconies: 0,
      carpetAreaSqft: 220,
      floorNumber: 1,
      totalFloors: 3,
      preferredTenants: JSON.stringify(['Working Professionals', 'Students']),
      availableFrom: '2026-11-15',
      location: {
        state: 'Punjab',
        city: 'Mohali (SAS Nagar)',
        locality: 'Phase 7',
        postalCode: '160062',
        exactAddress: 'SCF 45, Phase 7, SAS Nagar, Mohali',
        landmark: 'Near Phase 7 Market & IT Park Connector',
        lat: 30.7134,
        lng: 76.7179,
      },
      amenities: ['3 Meals Included', '300 Mbps Fiber WiFi', 'Air Conditioned', 'Daily Housekeeping', 'RO Purifier', 'Laundry Machine'],
      images: [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
      ],
    },
  ];

  const insertProp = db.prepare(`
    INSERT INTO properties (
      id, landlord_id, title, description, category, monthly_rent_paise, security_deposit_paise,
      maintenance_paise, furnishing, bedrooms, bathrooms, balconies, carpet_area_sqft, floor_number,
      total_floors, preferred_tenants, available_from, status, view_count, save_count, is_demo, source_type, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', 45, 12, 1, 'DEMO_SEED', ?, ?)
  `);

  const insertLoc = db.prepare(`
    INSERT INTO property_locations (
      id, property_id, state, city, locality, postal_code, exact_address, landmark, latitude, longitude, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertImg = db.prepare(`
    INSERT INTO property_images (id, property_id, image_url, caption, is_cover, display_order, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAmenity = db.prepare(`
    INSERT INTO property_amenities (id, property_id, amenity_name, category)
    VALUES (?, ?, ?, 'Feature')
  `);

  for (const p of propertiesData) {
    insertProp.run(
      p.id,
      p.landlordId,
      p.title,
      p.description,
      p.category,
      p.rentPaise,
      p.depositPaise,
      p.maintenancePaise,
      p.furnishing,
      p.bedrooms,
      p.bathrooms,
      p.balconies,
      p.carpetAreaSqft,
      p.floorNumber,
      p.totalFloors,
      p.preferredTenants,
      p.availableFrom,
      now,
      now
    );

    insertLoc.run(
      uuidv4(),
      p.id,
      p.location.state,
      p.location.city,
      p.location.locality,
      p.location.postalCode,
      p.location.exactAddress,
      p.location.landmark,
      p.location.lat,
      p.location.lng,
      now
    );

    p.images.forEach((imgUrl, idx) => {
      insertImg.run(uuidv4(), p.id, imgUrl, `Photo ${idx + 1}`, idx === 0 ? 1 : 0, idx, now);
    });

    p.amenities.forEach((amenity) => {
      insertAmenity.run(uuidv4(), p.id, amenity);
    });
  }

  // 3. Seed Saved Property
  db.prepare(`
    INSERT INTO saved_properties (id, user_id, property_id, created_at)
    VALUES (?, ?, ?, ?)
  `).run(uuidv4(), 'usr-renter-delhi', 'prop-delhi-001', now);

  // 4. Seed Active Conversation & Connection
  const convId = 'conv-001';
  db.prepare(`
    INSERT INTO connections (id, renter_id, landlord_id, property_id, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'ACCEPTED', ?, ?)
  `).run(uuidv4(), 'usr-renter-delhi', 'usr-landlord-delhi', 'prop-delhi-001', now, now);

  db.prepare(`
    INSERT INTO conversations (id, property_id, renter_id, landlord_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(convId, 'prop-delhi-001', 'usr-renter-delhi', 'usr-landlord-delhi', now, now);

  const sampleMessages = [
    { sender: 'usr-renter-delhi', text: 'Namaste Vikram ji, I reviewed your 3 BHK listing in Hauz Khas. The floor plan looks ideal for my family. Is it available for a physical walkthrough this Saturday?' },
    { sender: 'usr-landlord-delhi', text: 'Namaste Ananya ji. Yes, Saturday morning around 11:30 AM works well. Please feel free to confirm the visit slot on the portal.' },
    { sender: 'usr-renter-delhi', text: 'Wonderful. Also, we are planning a 2-year lease. Would you be open to ₹45,000 / month with a 2-month security deposit?' },
  ];

  const insertMsg = db.prepare(`
    INSERT INTO messages (id, conversation_id, sender_id, content, is_read, created_at)
    VALUES (?, ?, ?, ?, 1, ?)
  `);
  for (const m of sampleMessages) {
    insertMsg.run(uuidv4(), convId, m.sender, m.text, now);
  }

  // 5. Seed Recorded Negotiation
  const negId = 'neg-001';
  db.prepare(`
    INSERT INTO negotiations (
      id, property_id, renter_id, landlord_id, proposed_rent_paise, proposed_deposit_paise,
      proposed_move_in, current_status, active_proposer_id, expires_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'COUNTEROFFER_RECEIVED', ?, ?, ?, ?)
  `).run(
    negId,
    'prop-delhi-001',
    'usr-renter-delhi',
    'usr-landlord-delhi',
    4600000, // ₹46,000 / month counteroffer
    9200000,
    '2026-12-01',
    'usr-landlord-delhi',
    new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    now,
    now
  );

  db.prepare(`
    INSERT INTO counteroffers (id, negotiation_id, proposer_id, proposed_rent_paise, proposed_deposit_paise, proposed_move_in, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uuidv4(),
    negId,
    'usr-landlord-delhi',
    4600000,
    9200000,
    '2026-12-01',
    'We can settle at ₹46,000/month including reserved car parking and maintenance charges.',
    now
  );

  // 6. Seed DPDP-Compliant Police Verification Workflow Dossier
  const verifId = 'verif-001';
  db.prepare(`
    INSERT INTO verification_requests (
      id, property_id, landlord_id, tenant_id, target_state, target_police_station,
      status, official_reference_number, official_portal_url, submission_date,
      consent_obtained, consent_timestamp, consent_version, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'SUBMITTED', 'DL-POL-VER-2026-88941', 'https://delhipolice.gov.in/tenant_verification', ?, 1, ?, 'DPDP-2023-V1.2', ?, ?)
  `).run(
    verifId,
    'prop-delhi-001',
    'usr-landlord-delhi',
    'usr-renter-delhi',
    'Delhi (NCT)',
    'Hauz Khas Police Station, New Delhi - 110016',
    '2026-11-18',
    now,
    now,
    now
  );

  db.prepare(`
    INSERT INTO verification_documents (id, verification_id, document_type, encrypted_file_path, masked_identifier, encryption_iv, uploaded_at, retention_expires_at)
    VALUES (?, ?, 'AADHAAR_MASKED', 'encrypted/docs/doc_delhi_aadhaar_masked.enc', 'XXXX-XXXX-4921', 'd8e4f1a293c04817d6e5a3c9b2f1e098', ?, ?)
  `).run(
    uuidv4(),
    verifId,
    now,
    new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString()
  );

  // 7. Seed System Notifications
  db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    uuidv4(),
    'usr-renter-delhi',
    'Counteroffer Received',
    'Landlord Vikram Sharma sent a counteroffer of ₹46,000 / month for Hauz Khas Floor.',
    'NEGOTIATION',
    '/renter/negotiations',
    now
  );

  // 8. Seed Property Data Acquisition & Intelligence Sources
  seedPropertyDataSources();

  console.log('Database seeded successfully with users, regional properties, negotiations, and DPDP verification records.');
}

export function seedPropertyDataSources() {
  const now = new Date().toISOString();

  const sources = [
    {
      id: 'src-direct-landlord',
      name: 'direct_landlord',
      displayName: 'Direct Landlord Listings',
      sourceType: 'DIRECT',
      status: 'APPROVED',
      baseUrl: 'https://grihasaathi.in',
      rateLimit: 60,
      syncFrequency: 60,
      isActive: 1,
      permission: {
        permissionStatus: 'APPROVED',
        agreementRef: 'DIRECT-TERMS-OF-SERVICE-2026',
        permittedFields: JSON.stringify([
          'title', 'description', 'category', 'rent', 'deposit', 'maintenance',
          'bedrooms', 'bathrooms', 'balconies', 'carpetArea', 'furnishing',
          'location', 'amenities', 'images', 'contact'
        ]),
        usageRights: JSON.stringify(['SEARCH_INDEX', 'FULL_DISPLAY', 'TENANCY_DEAL']),
        imageRights: 'FULL_DISPLAY',
        contactRights: 'DIRECT',
        notes: 'Direct landlord first-party verified submissions under Griha Saathi landlord agreement.',
      }
    },
    {
      id: 'src-partner-feed',
      name: 'partner_feed',
      displayName: 'Authorized Real Estate Partner Feed',
      sourceType: 'PARTNER_FEED',
      status: 'APPROVED',
      baseUrl: 'https://partners.grihasaathi.in/feeds/v1',
      rateLimit: 120,
      syncFrequency: 720,
      isActive: 1,
      permission: {
        permissionStatus: 'APPROVED',
        agreementRef: 'AGR-2026-GS-PF01',
        permittedFields: JSON.stringify([
          'title', 'description', 'category', 'rent', 'deposit', 'maintenance',
          'bedrooms', 'bathrooms', 'carpetArea', 'furnishing',
          'location', 'amenities', 'images', 'contact'
        ]),
        usageRights: JSON.stringify(['SEARCH_INDEX', 'VERIFIED_DISCOVERY']),
        imageRights: 'FULL_DISPLAY',
        contactRights: 'MASKED_ONLY',
        notes: 'Authorized real estate agency syndication agreement with verified inventory guarantee.',
      }
    },
    {
      id: 'src-99acres',
      name: '99acres',
      displayName: '99acres Property Portal',
      sourceType: 'PUBLIC_SCRAPE',
      status: 'DISABLED',
      baseUrl: 'https://www.99acres.com',
      rateLimit: 10,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: JSON.stringify([]),
        usageRights: JSON.stringify([]),
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'STRICTLY DISABLED: No extraction permitted pending formal written API data license. Bypassing CAPTCHA/login strictly forbidden.',
      }
    },
    {
      id: 'src-magicbricks',
      name: 'magicbricks',
      displayName: 'Magicbricks Portal',
      sourceType: 'PUBLIC_SCRAPE',
      status: 'DISABLED',
      baseUrl: 'https://www.magicbricks.com',
      rateLimit: 10,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: JSON.stringify([]),
        usageRights: JSON.stringify([]),
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'STRICTLY DISABLED: No extraction permitted pending formal written API data license. Bypassing CAPTCHA/login strictly forbidden.',
      }
    },
    {
      id: 'src-housing',
      name: 'housing',
      displayName: 'Housing.com Portal',
      sourceType: 'PUBLIC_SCRAPE',
      status: 'DISABLED',
      baseUrl: 'https://housing.com',
      rateLimit: 10,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: JSON.stringify([]),
        usageRights: JSON.stringify([]),
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'STRICTLY DISABLED: No extraction permitted pending formal written API data license. Bypassing CAPTCHA/login strictly forbidden.',
      }
    },
    {
      id: 'src-nobroker',
      name: 'nobroker',
      displayName: 'NoBroker Portal',
      sourceType: 'PUBLIC_SCRAPE',
      status: 'DISABLED',
      baseUrl: 'https://www.nobroker.in',
      rateLimit: 10,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: JSON.stringify([]),
        usageRights: JSON.stringify([]),
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'STRICTLY DISABLED: No extraction permitted pending formal written API data license. Bypassing CAPTCHA/login strictly forbidden.',
      }
    },
    {
      id: 'src-housing-board',
      name: 'housing_board',
      displayName: 'Northern India Housing Board Registry',
      sourceType: 'HOUSING_BOARD',
      status: 'APPROVED',
      baseUrl: 'https://dda.gov.in',
      rateLimit: 60,
      syncFrequency: 1440,
      isActive: 1,
      permission: {
        permissionStatus: 'APPROVED',
        agreementRef: 'GOI-RERA-PUBLIC-GAZETTE-2026',
        permittedFields: JSON.stringify([
          'title', 'property_type', 'bhk', 'monthly_rent', 'carpet_area_sqft',
          'locality', 'city', 'state', 'pin_code', 'latitude', 'longitude'
        ]),
        usageRights: JSON.stringify(['PUBLIC_GAZETTE_REPRODUCTION', 'NON_COMMERCIAL_DISPLAY']),
        imageRights: 'ORIGINAL_HOST_ONLY',
        contactRights: 'MASKED_ONLY',
        notes: 'Approved public registry for government-allotted rental housing across Delhi, Punjab, Haryana, HP, and J&K.',
      }
    },
    {
      id: 'src-authorized-broker',
      name: 'authorized_broker',
      displayName: 'Authorized Broker Listings',
      sourceType: 'BROKER_FEED',
      status: 'APPROVED',
      baseUrl: 'https://grihasaathi.in/brokers/authorized',
      rateLimit: 60,
      syncFrequency: 720,
      isActive: 1,
      permission: {
        permissionStatus: 'APPROVED',
        agreementRef: 'GS-BROKER-AUTH-2026',
        permittedFields: JSON.stringify([
          'title', 'description', 'category', 'rent', 'deposit', 'maintenance',
          'bedrooms', 'bathrooms', 'carpetArea', 'carpetAreaSqft', 'furnishing',
          'parking', 'floorNumber', 'totalFloors', 'availableFrom',
          'location', 'amenities', 'images', 'contact', 'landlord'
        ]),
        usageRights: JSON.stringify(['SEARCH_INDEX', 'FULL_DISPLAY', 'VERIFIED_DISCOVERY']),
        imageRights: 'FULL_DISPLAY',
        contactRights: 'MASKED_ONLY',
        notes: 'Approved channel for RERA-registered brokers and owner-authorized representatives with signed authorization reference.',
      }
    },
    {
      id: 'src-squareyards',
      name: 'squareyards',
      displayName: 'Square Yards Partner API',
      sourceType: 'PARTNER_PORTAL',
      status: 'DISABLED',
      baseUrl: 'https://www.squareyards.com',
      rateLimit: 20,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: '[]',
        usageRights: '[]',
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'Blocked by default: requires commercial API/developer feed agreement (connect@squareyards.com) and API credentials. Akamai WAF bypass prohibited.',
      }
    },
    {
      id: 'src-property-management',
      name: 'property_management',
      displayName: 'Authorized Property Management Companies',
      sourceType: 'PARTNER_FEED',
      status: 'APPROVED',
      baseUrl: 'https://grihasaathi.in/partners/pms',
      rateLimit: 60,
      syncFrequency: 720,
      isActive: 1,
      permission: {
        permissionStatus: 'APPROVED',
        agreementRef: 'GS-PMS-MSA-2026',
        permittedFields: JSON.stringify([
          'title', 'description', 'category', 'rent', 'deposit', 'maintenance',
          'bedrooms', 'bathrooms', 'carpetArea', 'carpetAreaSqft', 'furnishing',
          'parking', 'floorNumber', 'totalFloors', 'availableFrom',
          'location', 'amenities', 'images', 'contact', 'landlord'
        ]),
        usageRights: JSON.stringify(['SEARCH_INDEX', 'FULL_DISPLAY', 'VERIFIED_DISCOVERY']),
        imageRights: 'FULL_DISPLAY',
        contactRights: 'DIRECT',
        notes: 'Authorized feed for residential property management firms with verified management agreements.',
      }
    },
    {
      id: 'src-developer-inventory',
      name: 'developer_inventory',
      displayName: 'Authorized Builder & Developer Inventories',
      sourceType: 'PARTNER_FEED',
      status: 'APPROVED',
      baseUrl: 'https://grihasaathi.in/partners/developers',
      rateLimit: 60,
      syncFrequency: 720,
      isActive: 1,
      permission: {
        permissionStatus: 'APPROVED',
        agreementRef: 'GS-DEV-RERA-2026',
        permittedFields: JSON.stringify([
          'title', 'description', 'category', 'rent', 'deposit', 'maintenance',
          'bedrooms', 'bathrooms', 'carpetArea', 'carpetAreaSqft', 'furnishing',
          'parking', 'floorNumber', 'totalFloors', 'availableFrom',
          'location', 'amenities', 'images', 'contact', 'landlord'
        ]),
        usageRights: JSON.stringify(['SEARCH_INDEX', 'FULL_DISPLAY', 'VERIFIED_DISCOVERY']),
        imageRights: 'FULL_DISPLAY',
        contactRights: 'DIRECT',
        notes: 'Authorized feed for RERA-registered builders/developers leasing ready residential units.',
      }
    },
    {
      id: 'src-nestaway',
      name: 'nestaway',
      displayName: 'NestAway Partner API',
      sourceType: 'PARTNER_PORTAL',
      status: 'DISABLED',
      baseUrl: 'https://www.nestaway.com',
      rateLimit: 20,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: '[]',
        usageRights: '[]',
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'Blocked pending commercial PMS / partner feed agreement and NESTAWAY_API_KEY.',
      }
    },
    {
      id: 'src-makaan',
      name: 'makaan',
      displayName: 'Makaan Partner API',
      sourceType: 'PARTNER_PORTAL',
      status: 'DISABLED',
      baseUrl: 'https://www.makaan.com',
      rateLimit: 20,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: '[]',
        usageRights: '[]',
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'Blocked pending Elara/REA commercial partner syndication agreement and MAKAAN_PARTNER_TOKEN.',
      }
    },
    {
      id: 'src-realestateindia',
      name: 'realestateindia',
      displayName: 'RealEstateIndia Partner API',
      sourceType: 'PARTNER_PORTAL',
      status: 'DISABLED',
      baseUrl: 'https://www.realestateindia.com',
      rateLimit: 20,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: '[]',
        usageRights: '[]',
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'Blocked pending B2B syndication agreement and REALESTATEINDIA_API_KEY.',
      }
    },
    {
      id: 'src-commonfloor',
      name: 'commonfloor',
      displayName: 'CommonFloor Partner API',
      sourceType: 'PARTNER_PORTAL',
      status: 'DISABLED',
      baseUrl: 'https://www.commonfloor.com',
      rateLimit: 20,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: '[]',
        usageRights: '[]',
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'Blocked pending Quikr/CommonFloor commercial feed agreement and COMMONFLOOR_API_KEY.',
      }
    },
    {
      id: 'src-proptiger',
      name: 'proptiger',
      displayName: 'PropTiger Partner API',
      sourceType: 'PARTNER_PORTAL',
      status: 'DISABLED',
      baseUrl: 'https://www.proptiger.com',
      rateLimit: 20,
      syncFrequency: 1440,
      isActive: 0,
      permission: {
        permissionStatus: 'DISABLED',
        agreementRef: null,
        permittedFields: '[]',
        usageRights: '[]',
        imageRights: 'NONE',
        contactRights: 'PROHIBITED',
        notes: 'Blocked pending Elara/REA commercial partner feed agreement and PROPTIGER_PARTNER_TOKEN.',
      }
    }
  ];

  const insertSource = db.prepare(`
    INSERT OR IGNORE INTO property_sources (
      id, name, display_name, source_type, status, base_url, rate_limit_per_minute, sync_frequency_minutes, is_active, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPermission = db.prepare(`
    INSERT OR IGNORE INTO data_source_permissions (
      id, source_id, permission_status, agreement_reference, permitted_fields, usage_rights,
      image_usage_rights, contact_usage_rights, allowed_update_frequency_minutes, data_retention_days,
      notes, last_permission_review_at, reviewed_by, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const s of sources) {
    insertSource.run(
      s.id, s.name, s.displayName, s.sourceType, s.status, s.baseUrl, s.rateLimit, s.syncFrequency, s.isActive, now, now
    );
    insertPermission.run(
      uuidv4(), s.id, s.permission.permissionStatus, s.permission.agreementRef,
      s.permission.permittedFields, s.permission.usageRights, s.permission.imageRights,
      s.permission.contactRights, s.syncFrequency, 365, s.permission.notes, now,
      'usr-admin-001', now, now
    );
  }

  // Link existing seeded properties to direct landlord source and create availability records
  const existingProps = db.prepare('SELECT id, available_from FROM properties').all();
  const updatePropSource = db.prepare(`
    UPDATE properties 
    SET source_id = 'src-direct-landlord',
        availability_status = 'OWNER_CONFIRMED',
        data_freshness_score = 1.0,
        last_synced_at = ?
    WHERE id = ? AND (source_id IS NULL OR source_id = '')
  `);

  const insertAvailability = db.prepare(`
    INSERT OR REPLACE INTO property_availability (
      id, property_id, status, confidence_score, last_confirmed_at, last_checked_at, confirmation_method, expires_at, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of existingProps) {
    updatePropSource.run(now, p.id);
    insertAvailability.run(
      uuidv4(),
      p.id,
      'OWNER_CONFIRMED',
      1.0,
      now,
      now,
      'DIRECT_LANDLORD',
      null,
      'First-party verified listing',
      now,
      now
    );
  }

  // Reconcile source_id & honest 5-state verification_status without overwriting admin/owner verification
  db.prepare(`
    UPDATE properties SET source_id = 'src-housing-board', poster_category = 'HOUSING_BOARD'
    WHERE source_type = 'GOVT_HOUSING_BOARD' AND (source_id IS NULL OR source_id = 'src-direct-landlord')
  `).run();

  db.prepare(`
    UPDATE properties SET source_id = 'src-partner-feed', poster_category = 'PARTNER_SYNDICATE'
    WHERE source_type = 'VERIFIED_PARTNER' AND (source_id IS NULL OR source_id = 'src-direct-landlord')
  `).run();

  db.prepare(`
    UPDATE properties SET verification_status = 'OWNER_VERIFIED'
    WHERE is_demo = 0 AND source_type = 'DIRECT_LANDLORD' AND verification_evidence IS NOT NULL
      AND (verification_status IS NULL OR verification_status = 'UNVERIFIED')
  `).run();

  db.prepare(`
    UPDATE properties SET verification_status = 'SOURCE_CONFIRMED'
    WHERE is_demo = 0 AND source_type IN ('GOVT_HOUSING_BOARD', 'VERIFIED_PARTNER', 'AUTHORIZED_BROKER')
      AND (verification_status IS NULL OR verification_status = 'UNVERIFIED')
  `).run();

  // Backfill honest initial verification history rows ONLY for listings that have none
  const propsWithoutHist = db.prepare(`
    SELECT p.id, p.verification_status, p.verification_evidence, p.source_type, p.availability_status, p.created_at, p.updated_at
    FROM properties p
    LEFT JOIN property_verification_history vh ON p.id = vh.property_id
    WHERE vh.id IS NULL AND p.deleted_at IS NULL
  `).all();

  const insertHist = db.prepare(`
    INSERT INTO property_verification_history (
      id, property_id, verification_status, owner_identity_verified, property_existence_verified,
      ownership_authority_verified, availability_confirmed, verification_method, verified_by, notes, verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const row of propsWithoutHist) {
    const vStat = row.verification_status || 'UNVERIFIED';
    const hasEvidence = Boolean(row.verification_evidence);
    insertHist.run(
      uuidv4(),
      row.id,
      vStat,
      vStat === 'OWNER_VERIFIED' || vStat === 'FULLY_VERIFIED' ? 1 : 0,
      vStat === 'PROPERTY_VERIFIED' || vStat === 'FULLY_VERIFIED' ? 1 : 0,
      hasEvidence ? 1 : 0,
      row.availability_status === 'OWNER_CONFIRMED' || vStat === 'AVAILABILITY_CONFIRMED' || vStat === 'FULLY_VERIFIED' ? 1 : 0,
      hasEvidence ? 'EVIDENCE_BACKFILL' : 'SOURCE_AUDIT_RECORD',
      'SYSTEM_AUDIT',
      hasEvidence ? 'Initial verification evidence recorded on file.' : 'Listed with source audit trail; awaiting owner verification evidence.',
      row.updated_at || row.created_at || now
    );
  }

  console.log(`Initialized ${sources.length} property data sources with strict permission controls, and linked ${existingProps.length} existing properties.`);
}

// Allow direct CLI execution: node src/db/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}

