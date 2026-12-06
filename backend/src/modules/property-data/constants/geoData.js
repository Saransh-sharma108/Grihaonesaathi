// Griha Saathi — Real Estate Data Acquisition & Intelligence Engine
// Comprehensive Indian Geographic Regions & Classification Taxonomy

export const INDIAN_STATES_AND_UTS = {
  // 28 States
  AP: { name: 'Andhra Pradesh', type: 'STATE', capital: 'Amaravati' },
  AR: { name: 'Arunachal Pradesh', type: 'STATE', capital: 'Itanagar' },
  AS: { name: 'Assam', type: 'STATE', capital: 'Dispur' },
  BR: { name: 'Bihar', type: 'STATE', capital: 'Patna' },
  CG: { name: 'Chhattisgarh', type: 'STATE', capital: 'Raipur' },
  GA: { name: 'Goa', type: 'STATE', capital: 'Panaji' },
  GJ: { name: 'Gujarat', type: 'STATE', capital: 'Gandhinagar' },
  HR: { name: 'Haryana', type: 'STATE', capital: 'Chandigarh' },
  HP: { name: 'Himachal Pradesh', type: 'STATE', capital: 'Shimla' },
  JH: { name: 'Jharkhand', type: 'STATE', capital: 'Ranchi' },
  KA: { name: 'Karnataka', type: 'STATE', capital: 'Bengaluru' },
  KL: { name: 'Kerala', type: 'STATE', capital: 'Thiruvananthapuram' },
  MP: { name: 'Madhya Pradesh', type: 'STATE', capital: 'Bhopal' },
  MH: { name: 'Maharashtra', type: 'STATE', capital: 'Mumbai' },
  MN: { name: 'Manipur', type: 'STATE', capital: 'Imphal' },
  ML: { name: 'Meghalaya', type: 'STATE', capital: 'Shillong' },
  MZ: { name: 'Mizoram', type: 'STATE', capital: 'Aizawl' },
  NL: { name: 'Nagaland', type: 'STATE', capital: 'Kohima' },
  OD: { name: 'Odisha', type: 'STATE', capital: 'Bhubaneswar' },
  PB: { name: 'Punjab', type: 'STATE', capital: 'Chandigarh' },
  RJ: { name: 'Rajasthan', type: 'STATE', capital: 'Jaipur' },
  SK: { name: 'Sikkim', type: 'STATE', capital: 'Gangtok' },
  TN: { name: 'Tamil Nadu', type: 'STATE', capital: 'Chennai' },
  TS: { name: 'Telangana', type: 'STATE', capital: 'Hyderabad' },
  TR: { name: 'Tripura', type: 'STATE', capital: 'Agartala' },
  UP: { name: 'Uttar Pradesh', type: 'STATE', capital: 'Lucknow' },
  UK: { name: 'Uttarakhand', type: 'STATE', capital: 'Dehradun' },
  WB: { name: 'West Bengal', type: 'STATE', capital: 'Kolkata' },

  // 8 Union Territories
  AN: { name: 'Andaman and Nicobar Islands', type: 'UT', capital: 'Port Blair' },
  CH: { name: 'Chandigarh', type: 'UT', capital: 'Chandigarh' },
  DH: { name: 'Dadra and Nagar Haveli and Daman and Diu', type: 'UT', capital: 'Daman' },
  DL: { name: 'Delhi', aliases: ['Delhi (NCT)', 'National Capital Territory of Delhi', 'New Delhi'], type: 'UT', capital: 'New Delhi' },
  JK: { name: 'Jammu and Kashmir', type: 'UT', capital: 'Srinagar' },
  LA: { name: 'Ladakh', type: 'UT', capital: 'Leh' },
  LD: { name: 'Lakshadweep', type: 'UT', capital: 'Kavaratti' },
  PY: { name: 'Puducherry', type: 'UT', capital: 'Puducherry' },
};

// Sovereign India Geo-Bounding Envelope (includes Lakshadweep & Andaman-Nicobar 6.0°N to Ladakh 37.6°N)
export const INDIA_GEO_BOUNDS = {
  minLat: 6.0,
  maxLat: 37.6,
  minLng: 67.5,
  maxLng: 97.8,
};

// Standard Property Categories
export const PROPERTY_CATEGORIES = [
  'APARTMENT',
  'INDEPENDENT_HOUSE',
  'PG',
  'ROOM',
  'STUDIO',
  'HOSTEL',
  'SHARED_ACCOMMODATION'
];

// Standard Furnishing Classifications
export const FURNISHING_STATUSES = [
  'UNFURNISHED',
  'SEMI_FURNISHED',
  'FULLY_FURNISHED'
];

// Standard Parking Classifications
export const PARKING_OPTIONS = [
  'NONE',
  'BIKE',
  'CAR_OPEN',
  'CAR_COVERED',
  'BOTH',
];

// Owner / Broker / Institutional Poster Categories
export const POSTER_CATEGORIES = [
  'OWNER',
  'AUTHORIZED_BROKER',
  'HOUSING_BOARD',
  'PARTNER_SYNDICATE',
  'PROPERTY_MANAGEMENT',
  'DEVELOPER',
];

// Strict 6-State Verification Taxonomy (Section 5)
// Imported records must NEVER be promoted to OWNER_VERIFIED, PROPERTY_VERIFIED, or FULLY_VERIFIED without evidence.
export const VERIFICATION_STATUSES = {
  UNVERIFIED: 'UNVERIFIED',
  SOURCE_CONFIRMED: 'SOURCE_CONFIRMED',
  OWNER_VERIFIED: 'OWNER_VERIFIED',
  PROPERTY_VERIFIED: 'PROPERTY_VERIFIED',
  AVAILABILITY_CONFIRMED: 'AVAILABILITY_CONFIRMED',
  FULLY_VERIFIED: 'FULLY_VERIFIED',
};

// Connector Permission States
export const PERMISSION_STATES = {
  PENDING_REVIEW: 'PENDING_REVIEW',
  APPROVED: 'APPROVED',
  RESTRICTED: 'RESTRICTED',
  REVOKED: 'REVOKED',
  DISABLED: 'DISABLED',
};

// Real Availability States
export const AVAILABILITY_STATES = {
  OWNER_CONFIRMED: 'OWNER_CONFIRMED',
  PARTNER_SUPPLIED: 'PARTNER_SUPPLIED',
  RECENTLY_SYNCHRONIZED: 'RECENTLY_SYNCHRONIZED',
  AVAILABILITY_UNCONFIRMED: 'AVAILABILITY_UNCONFIRMED',
  EXPIRED: 'EXPIRED',
};

