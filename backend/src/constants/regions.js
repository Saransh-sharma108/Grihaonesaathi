/**
 * Structured Regional Configuration for Griha Saathi
 * Covers all 28 States and 8 Union Territories of India (Survey of India Political Map)
 * Includes detailed locality coordinates for the 5 Northern Launch States + Pan-India cities.
 */

export const LAUNCH_REGIONS = [
  {
    code: 'DL',
    name: 'Delhi (NCT)',
    geoName: 'Delhi',
    type: 'Union Territory',
    regionZone: 'North',
    center: [28.6139, 77.209],
    zoom: 11,
    bounds: [[28.4, 76.84], [28.88, 77.35]],
    policePortalUrl: 'https://delhipolice.gov.in/tenant_verification',
    portalName: 'Delhi Police Tenant Verification Portal',
    stampDutyRate: '2% of average annual rent for leases up to 5 years',
    registrationRequiredMonths: 11,
    guidanceNotes: 'In Delhi, registration under the Registration Act 1908 is compulsory for leases of 12 months or more. E-stamping is available via Stock Holding Corporation of India (SHCIL).',
    cities: [
      {
        name: 'New Delhi',
        lat: 28.6139,
        lng: 77.209,
        localities: [
          { name: 'Connaught Place', pin: '110001', lat: 28.6315, lng: 77.2167 },
          { name: 'Chanakyapuri', pin: '110021', lat: 28.5983, lng: 77.1895 },
          { name: 'Barakhamba Road', pin: '110001', lat: 28.6297, lng: 77.2289 },
        ],
      },
      {
        name: 'South Delhi',
        lat: 28.5404,
        lng: 77.209,
        localities: [
          { name: 'Hauz Khas', pin: '110016', lat: 28.5494, lng: 77.2001 },
          { name: 'Greater Kailash (GK 1 & 2)', pin: '110048', lat: 28.5482, lng: 77.2426 },
          { name: 'Saket', pin: '110017', lat: 28.5245, lng: 77.2066 },
          { name: 'Vasant Kunj', pin: '110070', lat: 28.5284, lng: 77.1541 },
          { name: 'Lajpat Nagar', pin: '110024', lat: 28.5677, lng: 77.2433 },
        ],
      },
      {
        name: 'Dwarka',
        lat: 28.5823,
        lng: 77.05,
        localities: [
          { name: 'Dwarka Sector 6', pin: '110075', lat: 28.5921, lng: 77.0678 },
          { name: 'Dwarka Sector 10', pin: '110075', lat: 28.5815, lng: 77.0573 },
          { name: 'Dwarka Sector 21', pin: '110077', lat: 28.5524, lng: 77.0583 },
        ],
      },
      {
        name: 'North Delhi',
        lat: 28.7041,
        lng: 77.19,
        localities: [
          { name: 'Civil Lines', pin: '110054', lat: 28.6784, lng: 77.2249 },
          { name: 'Model Town', pin: '110009', lat: 28.7027, lng: 77.1932 },
          { name: 'Rohini Sector 9', pin: '110085', lat: 28.7141, lng: 77.1218 },
        ],
      },
    ],
  },
  {
    code: 'HR',
    name: 'Haryana',
    geoName: 'Haryana',
    type: 'State',
    regionZone: 'North',
    center: [29.0588, 76.0856],
    zoom: 8,
    bounds: [[27.65, 74.45], [30.92, 77.6]],
    policePortalUrl: 'https://harsamay.gov.in',
    portalName: 'Haryana HarSamay Citizen Portal',
    stampDutyRate: '1.5% to 2% depending on municipal jurisdiction',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Haryana requires tenant verification under Haryana Police Citizen Portal. Leases for 1 year or more must be registered at the Sub-Registrar office.',
    cities: [
      {
        name: 'Gurugram',
        lat: 28.4595,
        lng: 77.0266,
        localities: [
          { name: 'DLF Phase 1-5', pin: '122002', lat: 28.4789, lng: 77.0891 },
          { name: 'Golf Course Road', pin: '122002', lat: 28.4595, lng: 77.0988 },
          { name: 'Sohna Road', pin: '122018', lat: 28.4089, lng: 77.0421 },
          { name: 'Cyber City', pin: '122008', lat: 28.495, lng: 77.0895 },
          { name: 'Sector 57', pin: '122003', lat: 28.4326, lng: 77.0722 },
        ],
      },
      {
        name: 'Faridabad',
        lat: 28.4089,
        lng: 77.3178,
        localities: [
          { name: 'Sector 15', pin: '121007', lat: 28.4069, lng: 77.3248 },
          { name: 'Sector 21C', pin: '121001', lat: 28.4231, lng: 77.2945 },
          { name: 'Greenfield Colony', pin: '121010', lat: 28.4611, lng: 77.3012 },
        ],
      },
      {
        name: 'Panchkula',
        lat: 30.6942,
        lng: 76.8606,
        localities: [
          { name: 'Sector 4', pin: '134112', lat: 30.6942, lng: 76.8606 },
          { name: 'Sector 20', pin: '134116', lat: 30.6698, lng: 76.8529 },
          { name: 'MDC Sector 5', pin: '134114', lat: 30.7188, lng: 76.8488 },
        ],
      },
      { name: 'Karnal', district: 'Karnal', lat: 29.6857, lng: 76.9905, localities: [] },
      { name: 'Ambala', district: 'Ambala', lat: 30.3782, lng: 76.7767, localities: [] },
      { name: 'Panipat', district: 'Panipat', lat: 29.3909, lng: 76.9635, localities: [] },
      { name: 'Rohtak', district: 'Rohtak', lat: 28.8955, lng: 76.6066, localities: [] },
      { name: 'Hisar', district: 'Hisar', lat: 29.1492, lng: 75.7217, localities: [] },
      { name: 'Sonipat', district: 'Sonipat', lat: 28.9931, lng: 77.0151, localities: [] },
      { name: 'Kurukshetra', district: 'Kurukshetra', lat: 29.9695, lng: 76.8783, localities: [] },
      { name: 'Rewari', district: 'Rewari', lat: 28.199, lng: 76.6191, localities: [] },
    ],
  },
  {
    code: 'PB',
    name: 'Punjab',
    geoName: 'Punjab',
    type: 'State',
    regionZone: 'North',
    center: [31.1471, 75.3412],
    zoom: 8,
    bounds: [[29.54, 73.88], [32.51, 76.92]],
    policePortalUrl: 'https://saanjh.punjabpolice.gov.in',
    portalName: 'Punjab Police SAANJH Portal',
    stampDutyRate: '1.5% to 2% of total contract value',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Punjab Police SAANJH centres provide online and physical tenant verification certificates. 11-month standard rental agreements are standard practice.',
    cities: [
      {
        name: 'Mohali (SAS Nagar)',
        lat: 30.7046,
        lng: 76.7179,
        localities: [
          { name: 'Phase 7', pin: '160062', lat: 30.7134, lng: 76.7179 },
          { name: 'Sector 70', pin: '160071', lat: 30.7029, lng: 76.7083 },
          { name: 'Aerocity', pin: '140603', lat: 30.6421, lng: 76.7642 },
        ],
      },
      { name: 'Zirakpur (Chandigarh Region)', lat: 30.6425, lng: 76.8173, localities: [] },
      { name: 'Kharar (Chandigarh Region)', lat: 30.7463, lng: 76.6469, localities: [] },
      {
        name: 'Ludhiana',
        lat: 30.901,
        lng: 75.8573,
        localities: [
          { name: 'Sarabha Nagar', pin: '141001', lat: 30.8879, lng: 75.8201 },
          { name: 'BRS Nagar', pin: '141012', lat: 30.8752, lng: 75.8014 },
          { name: 'Model Town', pin: '141002', lat: 30.8942, lng: 75.8398 },
        ],
      },
      {
        name: 'Amritsar',
        lat: 31.634,
        lng: 74.8723,
        localities: [
          { name: 'Ranjit Avenue', pin: '143001', lat: 31.6548, lng: 74.8624 },
          { name: 'Mall Road', pin: '143001', lat: 31.6367, lng: 74.8732 },
        ],
      },
      { name: 'Jalandhar', district: 'Jalandhar', lat: 31.326, lng: 75.5762, localities: [] },
      { name: 'Patiala', district: 'Patiala', lat: 30.3398, lng: 76.3869, localities: [] },
      { name: 'Bathinda', district: 'Bathinda', lat: 30.211, lng: 74.9455, localities: [] },
      { name: 'Pathankot', district: 'Pathankot', lat: 32.2643, lng: 75.6421, localities: [] },
      { name: 'Hoshiarpur', district: 'Hoshiarpur', lat: 31.5143, lng: 75.9115, localities: [] },
      { name: 'Batala', district: 'Gurdaspur', lat: 31.8186, lng: 75.2027, localities: [] },
      { name: 'Moga', district: 'Moga', lat: 30.823, lng: 75.1743, localities: [] },
    ],
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    geoName: 'Himachal Pradesh',
    type: 'State',
    regionZone: 'North',
    center: [31.9292, 77.184],
    zoom: 8,
    bounds: [[30.38, 75.58], [33.24, 79.04]],
    policePortalUrl: 'https://citizenportal.hppolice.gov.in',
    portalName: 'Himachal Pradesh Police Citizen Portal',
    stampDutyRate: '2% to 3% as per HP Stamp Act',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Tenant verification is strictly enforced in tourist and municipal zones of HP. Landlords must notify the local police station within 15 days of occupancy.',
    cities: [
      {
        name: 'Shimla',
        lat: 31.1048,
        lng: 77.1734,
        localities: [
          { name: 'Mall Road & Ridge', pin: '171001', lat: 31.1048, lng: 77.1734 },
          { name: 'Chotta Shimla', pin: '171002', lat: 31.0924, lng: 77.1852 },
          { name: 'Sanjauli', pin: '171006', lat: 31.1012, lng: 77.2014 },
          { name: 'New Shimla', pin: '171009', lat: 31.0745, lng: 77.1712 },
        ],
      },
      {
        name: 'Dharamshala',
        lat: 32.219,
        lng: 76.3234,
        localities: [
          { name: 'McLeod Ganj', pin: '176219', lat: 32.2426, lng: 76.3213 },
          { name: 'Kotwali Bazar', pin: '176215', lat: 32.219, lng: 76.3234 },
          { name: 'Dharamkot', pin: '176219', lat: 32.2514, lng: 76.3268 },
        ],
      },
      {
        name: 'Solan',
        lat: 30.9045,
        lng: 77.0967,
        localities: [
          { name: 'Chambaghat', pin: '173213', lat: 30.9234, lng: 77.1124 },
          { name: 'Mall Road Solan', pin: '173212', lat: 30.9082, lng: 77.0984 },
        ],
      },
      { name: 'Mandi', district: 'Mandi', lat: 31.7087, lng: 76.932, localities: [] },
      { name: 'Kullu', district: 'Kullu', lat: 31.9579, lng: 77.1095, localities: [] },
      { name: 'Manali', district: 'Kullu', lat: 32.2432, lng: 77.1892, localities: [] },
      { name: 'Hamirpur', district: 'Hamirpur', lat: 31.6862, lng: 76.5213, localities: [] },
      { name: 'Kangra', district: 'Kangra', lat: 32.0998, lng: 76.2691, localities: [] },
      { name: 'Palampur', district: 'Kangra', lat: 32.1109, lng: 76.5363, localities: [] },
      { name: 'Baddi', district: 'Solan', lat: 30.9578, lng: 76.7914, localities: [] },
      { name: 'Una', district: 'Una', lat: 31.4685, lng: 76.2708, localities: [] },
    ],
  },
  {
    code: 'JK',
    name: 'Jammu & Kashmir',
    geoName: 'Jammu and Kashmir',
    type: 'Union Territory',
    regionZone: 'North',
    center: [33.7782, 75.0],
    zoom: 8,
    bounds: [[32.28, 73.35], [35.12, 76.78]],
    policePortalUrl: 'https://citizen.jkpolice.gov.in',
    portalName: 'J&K Police Citizen Portal (Khidmat)',
    stampDutyRate: '2.5% to 5% based on district circle rates',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Tenant verification is mandatory across all districts in J&K. Landlords must furnish tenant credentials and photographs to the local Thana / Police Post before granting possession.',
    cities: [
      {
        name: 'Srinagar',
        lat: 34.0837,
        lng: 74.7973,
        localities: [
          { name: 'Rajbagh', pin: '190008', lat: 34.0624, lng: 74.8234 },
          { name: 'Lal Chowk', pin: '190001', lat: 34.0716, lng: 74.8115 },
          { name: 'Hyderpora', pin: '190014', lat: 34.0321, lng: 74.7932 },
          { name: 'Sanat Nagar', pin: '190005', lat: 34.0256, lng: 74.8054 },
          { name: 'Hazratbal', pin: '190006', lat: 34.1287, lng: 74.8432 },
        ],
      },
      {
        name: 'Jammu',
        lat: 32.7266,
        lng: 74.857,
        localities: [
          { name: 'Gandhi Nagar', pin: '180004', lat: 32.7056, lng: 74.8624 },
          { name: 'Channi Himmat', pin: '180015', lat: 32.6845, lng: 74.8872 },
          { name: 'Trikuta Nagar', pin: '180012', lat: 32.6987, lng: 74.8765 },
          { name: 'Bahu Plaza', pin: '180012', lat: 32.7012, lng: 74.8719 },
        ],
      },
      { name: 'Samba', lat: 32.5534, lng: 75.1112, localities: [] },
      { name: 'Kathua', lat: 32.3865, lng: 75.5173, localities: [] },
      { name: 'Udhampur', lat: 32.916, lng: 75.1416, localities: [] },
      {
        name: 'Anantnag',
        lat: 33.7311,
        lng: 75.1487,
        localities: [
          { name: 'KP Road', pin: '192101', lat: 33.7312, lng: 75.1524 },
          { name: 'Khanabal', pin: '192101', lat: 33.7423, lng: 75.1412 },
        ],
      },
      { name: 'Baramulla', district: 'Baramulla', lat: 34.209, lng: 74.3429, localities: [] },
      { name: 'Budgam', district: 'Budgam', lat: 34.0185, lng: 74.7219, localities: [] },
      { name: 'Katra', district: 'Reasi', lat: 32.9916, lng: 74.9318, localities: [] },
      { name: 'Sopore', district: 'Baramulla', lat: 34.3007, lng: 74.4701, localities: [] },
      { name: 'Pahalgam', district: 'Anantnag', lat: 34.0161, lng: 75.315, localities: [] },
    ],
  },
];

const ADDITIONAL_INDIA_REGIONS = [
  {
    code: 'LA',
    name: 'Ladakh',
    geoName: 'Ladakh',
    type: 'Union Territory',
    regionZone: 'North',
    center: [34.4, 77.6],
    zoom: 7,
    bounds: [[32.3, 72.5], [37.12, 80.35]],
    cities: [
      { name: 'Leh', lat: 34.1526, lng: 77.5771, localities: [] },
      { name: 'Kargil', lat: 34.5539, lng: 76.1349, localities: [] },
      { name: 'Nubra', lat: 34.55, lng: 77.56, localities: [] },
    ],
  },
  {
    code: 'CH',
    name: 'Chandigarh',
    geoName: 'Chandigarh',
    type: 'Union Territory',
    regionZone: 'North',
    center: [30.7333, 76.7794],
    zoom: 12,
    bounds: [[30.67, 76.7], [30.8, 76.86]],
    cities: [{ name: 'Chandigarh', lat: 30.7333, lng: 76.7794, localities: [] }],
  },
  {
    code: 'UK',
    name: 'Uttarakhand',
    geoName: 'Uttarakhand',
    type: 'State',
    regionZone: 'North',
    center: [30.0668, 79.0193],
    zoom: 8,
    bounds: [[28.72, 77.57], [31.46, 81.03]],
    cities: [
      { name: 'Dehradun', lat: 30.3165, lng: 78.0322, localities: [] },
      { name: 'Haridwar', lat: 29.9457, lng: 78.1642, localities: [] },
      { name: 'Rishikesh', lat: 30.0869, lng: 78.2676, localities: [] },
      { name: 'Nainital', lat: 29.3919, lng: 79.4542, localities: [] },
    ],
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    geoName: 'Uttar Pradesh',
    type: 'State',
    regionZone: 'North',
    center: [26.8467, 80.9462],
    zoom: 7,
    bounds: [[23.87, 77.08], [30.41, 84.64]],
    cities: [
      { name: 'Noida', lat: 28.5355, lng: 77.391, localities: [] },
      { name: 'Greater Noida', lat: 28.4744, lng: 77.504, localities: [] },
      { name: 'Ghaziabad', lat: 28.6692, lng: 77.4538, localities: [] },
      { name: 'Lucknow', lat: 26.8467, lng: 80.9462, localities: [] },
      { name: 'Kanpur', lat: 26.4499, lng: 80.3319, localities: [] },
      { name: 'Varanasi', lat: 25.3176, lng: 82.9739, localities: [] },
      { name: 'Agra', lat: 27.1767, lng: 78.0081, localities: [] },
      { name: 'Prayagraj', lat: 25.4358, lng: 81.8463, localities: [] },
    ],
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    geoName: 'Rajasthan',
    type: 'State',
    regionZone: 'West',
    center: [27.0238, 74.2179],
    zoom: 7,
    bounds: [[23.06, 69.49], [30.2, 78.27]],
    cities: [
      { name: 'Jaipur', lat: 26.9124, lng: 75.7873, localities: [] },
      { name: 'Udaipur', lat: 24.5854, lng: 73.7125, localities: [] },
      { name: 'Jodhpur', lat: 26.2389, lng: 73.0243, localities: [] },
      { name: 'Kota', lat: 25.2138, lng: 75.8648, localities: [] },
    ],
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    geoName: 'Gujarat',
    type: 'State',
    regionZone: 'West',
    center: [22.2587, 71.1924],
    zoom: 7,
    bounds: [[20.11, 68.1], [24.71, 74.47]],
    cities: [
      { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714, localities: [] },
      { name: 'Surat', lat: 21.1702, lng: 72.8311, localities: [] },
      { name: 'Vadodara', lat: 22.3072, lng: 73.1812, localities: [] },
      { name: 'Gandhinagar', lat: 23.2156, lng: 72.6369, localities: [] },
      { name: 'Rajkot', lat: 22.3039, lng: 70.8022, localities: [] },
    ],
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    geoName: 'Maharashtra',
    type: 'State',
    regionZone: 'West',
    center: [19.7515, 75.7139],
    zoom: 7,
    bounds: [[15.6, 72.65], [22.03, 80.9]],
    cities: [
      { name: 'Mumbai', lat: 19.076, lng: 72.8777, localities: [] },
      { name: 'Pune', lat: 18.5204, lng: 73.8567, localities: [] },
      { name: 'Thane', lat: 19.2183, lng: 72.9781, localities: [] },
      { name: 'Navi Mumbai', lat: 19.033, lng: 73.0297, localities: [] },
      { name: 'Nagpur', lat: 21.1458, lng: 79.0882, localities: [] },
      { name: 'Nashik', lat: 19.9975, lng: 73.7898, localities: [] },
    ],
  },
  {
    code: 'GA',
    name: 'Goa',
    geoName: 'Goa',
    type: 'State',
    regionZone: 'West',
    center: [15.2993, 74.124],
    zoom: 10,
    bounds: [[14.9, 73.68], [15.8, 74.34]],
    cities: [
      { name: 'Panaji', lat: 15.4909, lng: 73.8278, localities: [] },
      { name: 'Margao', lat: 15.2832, lng: 73.9862, localities: [] },
      { name: 'Vasco da Gama', lat: 15.3982, lng: 73.8113, localities: [] },
    ],
  },
  {
    code: 'DD',
    name: 'Dadra & Nagar Haveli and Daman & Diu',
    geoName: 'Dadra and Nagar Haveli and Daman and Diu',
    type: 'Union Territory',
    regionZone: 'West',
    center: [20.4, 72.85],
    zoom: 9,
    bounds: [[20.04, 70.85], [20.76, 73.22]],
    cities: [
      { name: 'Daman', lat: 20.3974, lng: 72.8328, localities: [] },
      { name: 'Silvassa', lat: 20.2763, lng: 73.0083, localities: [] },
      { name: 'Diu', lat: 20.7144, lng: 70.9874, localities: [] },
    ],
  },
  {
    code: 'MP',
    name: 'Madhya Pradesh',
    geoName: 'Madhya Pradesh',
    type: 'State',
    regionZone: 'Central',
    center: [22.9734, 78.6569],
    zoom: 7,
    bounds: [[21.07, 74.03], [26.87, 82.81]],
    cities: [
      { name: 'Indore', lat: 22.7196, lng: 75.8577, localities: [] },
      { name: 'Bhopal', lat: 23.2599, lng: 77.4126, localities: [] },
      { name: 'Jabalpur', lat: 23.1815, lng: 79.9864, localities: [] },
      { name: 'Gwalior', lat: 26.2183, lng: 78.1828, localities: [] },
    ],
  },
  {
    code: 'CG',
    name: 'Chhattisgarh',
    geoName: 'Chhattisgarh',
    type: 'State',
    regionZone: 'Central',
    center: [21.2787, 81.8661],
    zoom: 7,
    bounds: [[17.78, 80.24], [24.11, 84.39]],
    cities: [
      { name: 'Raipur', lat: 21.2514, lng: 81.6296, localities: [] },
      { name: 'Bhilai', lat: 21.1938, lng: 81.3509, localities: [] },
      { name: 'Bilaspur', lat: 22.0797, lng: 82.1409, localities: [] },
    ],
  },
  {
    code: 'KA',
    name: 'Karnataka',
    geoName: 'Karnataka',
    type: 'State',
    regionZone: 'South',
    center: [15.3173, 75.7139],
    zoom: 7,
    bounds: [[11.59, 74.05], [18.47, 78.59]],
    cities: [
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946, localities: [] },
      { name: 'Mysuru', lat: 12.2958, lng: 76.6394, localities: [] },
      { name: 'Mangaluru', lat: 12.9141, lng: 74.856, localities: [] },
      { name: 'Hubballi', lat: 15.3647, lng: 75.124, localities: [] },
    ],
  },
  {
    code: 'TS',
    name: 'Telangana',
    geoName: 'Telangana',
    type: 'State',
    regionZone: 'South',
    center: [18.1124, 79.0193],
    zoom: 7,
    bounds: [[15.84, 77.24], [19.92, 81.32]],
    cities: [
      { name: 'Hyderabad', lat: 17.385, lng: 78.4867, localities: [] },
      { name: 'Warangal', lat: 17.9689, lng: 79.5941, localities: [] },
      { name: 'Nizamabad', lat: 18.6725, lng: 78.0941, localities: [] },
    ],
  },
  {
    code: 'AP',
    name: 'Andhra Pradesh',
    geoName: 'Andhra Pradesh',
    type: 'State',
    regionZone: 'South',
    center: [15.9129, 79.74],
    zoom: 7,
    bounds: [[12.62, 76.76], [19.16, 84.76]],
    cities: [
      { name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185, localities: [] },
      { name: 'Vijayawada', lat: 16.5062, lng: 80.648, localities: [] },
      { name: 'Amaravati', lat: 16.5131, lng: 80.5165, localities: [] },
      { name: 'Tirupati', lat: 13.6288, lng: 79.4192, localities: [] },
    ],
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    geoName: 'Tamil Nadu',
    type: 'State',
    regionZone: 'South',
    center: [11.1271, 78.6569],
    zoom: 7,
    bounds: [[8.08, 76.23], [13.56, 80.34]],
    cities: [
      { name: 'Chennai', lat: 13.0827, lng: 80.2707, localities: [] },
      { name: 'Coimbatore', lat: 11.0168, lng: 76.9558, localities: [] },
      { name: 'Madurai', lat: 9.9252, lng: 78.1198, localities: [] },
      { name: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047, localities: [] },
    ],
  },
  {
    code: 'KL',
    name: 'Kerala',
    geoName: 'Kerala',
    type: 'State',
    regionZone: 'South',
    center: [10.8505, 76.2711],
    zoom: 8,
    bounds: [[8.29, 74.86], [12.79, 77.41]],
    cities: [
      { name: 'Kochi', lat: 9.9312, lng: 76.2673, localities: [] },
      { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366, localities: [] },
      { name: 'Kozhikode', lat: 11.2588, lng: 75.7804, localities: [] },
      { name: 'Thrissur', lat: 10.5276, lng: 76.2144, localities: [] },
    ],
  },
  {
    code: 'PY',
    name: 'Puducherry',
    geoName: 'Puducherry',
    type: 'Union Territory',
    regionZone: 'South',
    center: [11.9416, 79.8083],
    zoom: 10,
    bounds: [[10.9, 75.49], [16.75, 82.25]],
    cities: [
      { name: 'Puducherry', lat: 11.9416, lng: 79.8083, localities: [] },
      { name: 'Karaikal', lat: 10.9254, lng: 79.838, localities: [] },
    ],
  },
  {
    code: 'LD',
    name: 'Lakshadweep',
    geoName: 'Lakshadweep',
    type: 'Union Territory',
    regionZone: 'Islands',
    center: [10.57, 72.64],
    zoom: 9,
    bounds: [[8.2, 71.8], [11.8, 74.0]],
    cities: [
      { name: 'Kavaratti', lat: 10.5669, lng: 72.642, localities: [] },
      { name: 'Agatti', lat: 10.854, lng: 72.192, localities: [] },
    ],
  },
  {
    code: 'AN',
    name: 'Andaman & Nicobar Islands',
    geoName: 'Andaman and Nicobar Islands',
    type: 'Union Territory',
    regionZone: 'Islands',
    center: [11.6234, 92.7265],
    zoom: 7,
    bounds: [[6.74, 92.2], [13.68, 93.95]],
    cities: [
      { name: 'Sri Vijaya Puram (Port Blair)', lat: 11.6234, lng: 92.7265, localities: [] },
      { name: 'Swaraj Dweep', lat: 12.0124, lng: 92.9876, localities: [] },
    ],
  },
  {
    code: 'BR',
    name: 'Bihar',
    geoName: 'Bihar',
    type: 'State',
    regionZone: 'East',
    center: [25.5941, 85.1376],
    zoom: 7,
    bounds: [[24.29, 83.33], [27.52, 88.29]],
    cities: [
      { name: 'Patna', lat: 25.5941, lng: 85.1376, localities: [] },
      { name: 'Gaya', lat: 24.7914, lng: 85.0002, localities: [] },
      { name: 'Muzaffarpur', lat: 26.1209, lng: 85.3647, localities: [] },
    ],
  },
  {
    code: 'JH',
    name: 'Jharkhand',
    geoName: 'Jharkhand',
    type: 'State',
    regionZone: 'East',
    center: [23.6102, 85.2799],
    zoom: 8,
    bounds: [[21.97, 83.33], [25.35, 87.95]],
    cities: [
      { name: 'Ranchi', lat: 23.3441, lng: 85.3096, localities: [] },
      { name: 'Jamshedpur', lat: 22.8046, lng: 86.2029, localities: [] },
      { name: 'Dhanbad', lat: 23.7957, lng: 86.4304, localities: [] },
    ],
  },
  {
    code: 'OD',
    name: 'Odisha',
    geoName: 'Odisha',
    type: 'State',
    regionZone: 'East',
    center: [20.9517, 85.0985],
    zoom: 7,
    bounds: [[17.78, 81.38], [22.57, 87.48]],
    cities: [
      { name: 'Bhubaneswar', lat: 20.2961, lng: 85.8245, localities: [] },
      { name: 'Cuttack', lat: 20.4625, lng: 85.883, localities: [] },
      { name: 'Rourkela', lat: 22.2604, lng: 84.8536, localities: [] },
      { name: 'Puri', lat: 19.8135, lng: 85.8312, localities: [] },
    ],
  },
  {
    code: 'WB',
    name: 'West Bengal',
    geoName: 'West Bengal',
    type: 'State',
    regionZone: 'East',
    center: [22.9868, 87.855],
    zoom: 7,
    bounds: [[21.52, 85.82], [27.22, 89.88]],
    cities: [
      { name: 'Kolkata', lat: 22.5726, lng: 88.3639, localities: [] },
      { name: 'Siliguri', lat: 26.7271, lng: 88.3953, localities: [] },
      { name: 'Durgapur', lat: 23.5204, lng: 87.3119, localities: [] },
      { name: 'Howrah', lat: 22.5958, lng: 88.2636, localities: [] },
    ],
  },
  {
    code: 'SK',
    name: 'Sikkim',
    geoName: 'Sikkim',
    type: 'State',
    regionZone: 'Northeast',
    center: [27.533, 88.5122],
    zoom: 9,
    bounds: [[27.08, 88.01], [28.13, 88.92]],
    cities: [
      { name: 'Gangtok', lat: 27.3389, lng: 88.6065, localities: [] },
      { name: 'Namchi', lat: 27.1669, lng: 88.3639, localities: [] },
    ],
  },
  {
    code: 'AS',
    name: 'Assam',
    geoName: 'Assam',
    type: 'State',
    regionZone: 'Northeast',
    center: [26.2006, 92.9376],
    zoom: 7,
    bounds: [[24.13, 89.69], [27.97, 96.02]],
    cities: [
      { name: 'Guwahati', lat: 26.1445, lng: 91.7362, localities: [] },
      { name: 'Dibrugarh', lat: 27.4728, lng: 94.912, localities: [] },
      { name: 'Silchar', lat: 24.8333, lng: 92.7789, localities: [] },
      { name: 'Jorhat', lat: 26.7509, lng: 94.2037, localities: [] },
    ],
  },
  {
    code: 'AR',
    name: 'Arunachal Pradesh',
    geoName: 'Arunachal Pradesh',
    type: 'State',
    regionZone: 'Northeast',
    center: [28.218, 94.7278],
    zoom: 8,
    bounds: [[26.65, 91.55], [29.48, 97.41]],
    cities: [
      { name: 'Itanagar', lat: 27.0844, lng: 93.6053, localities: [] },
      { name: 'Tawang', lat: 27.5861, lng: 91.8594, localities: [] },
      { name: 'Pasighat', lat: 28.066, lng: 95.326, localities: [] },
    ],
  },
  {
    code: 'ML',
    name: 'Meghalaya',
    geoName: 'Meghalaya',
    type: 'State',
    regionZone: 'Northeast',
    center: [25.467, 91.3662],
    zoom: 8,
    bounds: [[25.03, 89.82], [26.12, 92.8]],
    cities: [
      { name: 'Shillong', lat: 25.5788, lng: 91.8933, localities: [] },
      { name: 'Tura', lat: 25.5141, lng: 90.2032, localities: [] },
    ],
  },
  {
    code: 'NL',
    name: 'Nagaland',
    geoName: 'Nagaland',
    type: 'State',
    regionZone: 'Northeast',
    center: [26.1584, 94.5624],
    zoom: 8,
    bounds: [[25.2, 93.32], [27.04, 95.24]],
    cities: [
      { name: 'Kohima', lat: 25.6751, lng: 94.1086, localities: [] },
      { name: 'Dimapur', lat: 25.9091, lng: 93.7266, localities: [] },
    ],
  },
  {
    code: 'MN',
    name: 'Manipur',
    geoName: 'Manipur',
    type: 'State',
    regionZone: 'Northeast',
    center: [24.6637, 93.9063],
    zoom: 8,
    bounds: [[23.83, 92.97], [25.69, 94.79]],
    cities: [
      { name: 'Imphal', lat: 24.817, lng: 93.9368, localities: [] },
      { name: 'Thoubal', lat: 24.6333, lng: 94.0005, localities: [] },
    ],
  },
  {
    code: 'MZ',
    name: 'Mizoram',
    geoName: 'Mizoram',
    type: 'State',
    regionZone: 'Northeast',
    center: [23.1645, 92.9376],
    zoom: 8,
    bounds: [[21.94, 92.26], [24.52, 93.44]],
    cities: [
      { name: 'Aizawl', lat: 23.7271, lng: 92.7176, localities: [] },
      { name: 'Lunglei', lat: 22.8886, lng: 92.7351, localities: [] },
    ],
  },
  {
    code: 'TR',
    name: 'Tripura',
    geoName: 'Tripura',
    type: 'State',
    regionZone: 'Northeast',
    center: [23.9408, 91.9882],
    zoom: 9,
    bounds: [[22.94, 91.15], [24.53, 92.34]],
    cities: [
      { name: 'Agartala', lat: 23.8315, lng: 91.2868, localities: [] },
      { name: 'Udaipur', lat: 23.5333, lng: 91.4833, localities: [] },
    ],
  },
];

export const APPROVED_FIVE_REGIONS = [...LAUNCH_REGIONS];

export const APPROVED_STATE_SQL_NAMES = [
  'delhi (nct)',
  'delhi',
  'haryana',
  'punjab',
  'himachal pradesh',
  'jammu & kashmir',
  'jammu and kashmir',
];

export const ALL_INDIA_REGIONS = [...APPROVED_FIVE_REGIONS].sort((a, b) =>
  a.name.localeCompare(b.name)
);

/**
 * Validates whether stateInput & cityInput belong to the 5 approved Griha Saathi regions
 * (Jammu & Kashmir, Delhi, Punjab, Himachal Pradesh, Haryana) and an approved city/town within that region.
 */
export function validateApprovedRegionAndCity(stateInput, cityInput) {
  if (!stateInput || typeof stateInput !== 'string') {
    return { valid: false, region: null, normalizedCity: null, reason: 'State / Union Territory is required.' };
  }

  const s = stateInput.trim().toLowerCase();
  const region =
    APPROVED_FIVE_REGIONS.find(
      (r) =>
        r.name.toLowerCase() === s ||
        r.geoName.toLowerCase() === s ||
        r.code.toLowerCase() === s ||
        (r.code === 'JK' && (s === 'jammu & kashmir' || s === 'jammu and kashmir')) ||
        (r.code === 'DL' && (s === 'delhi' || s === 'delhi (nct)' || s === 'new delhi' || s === 'nct of delhi'))
    ) || null;

  if (!region) {
    return {
      valid: false,
      region: null,
      normalizedCity: null,
      reason: `Region '${stateInput}' is not permitted. Griha Saathi currently accepts properties ONLY in Jammu & Kashmir, Delhi, Punjab, Himachal Pradesh, and Haryana.`,
    };
  }

  if (!cityInput || typeof cityInput !== 'string' || cityInput.trim().length < 2) {
    return { valid: false, region, normalizedCity: null, reason: `City is required for ${region.name}.` };
  }

  const c = cityInput.trim().toLowerCase();
  const matchedCity = region.cities.find((ct) => {
    const cname = ct.name.toLowerCase();
    const baseName = cname.split('(')[0].trim();
    return cname === c || baseName === c || (ct.district && ct.district.toLowerCase() === c);
  });

  if (!matchedCity) {
    return {
      valid: false,
      region,
      normalizedCity: null,
      reason: `City '${cityInput}' is not recognized within approved cities for ${region.name}.`,
    };
  }

  return {
    valid: true,
    region,
    normalizedCity: matchedCity.name,
    reason: null,
  };
}
