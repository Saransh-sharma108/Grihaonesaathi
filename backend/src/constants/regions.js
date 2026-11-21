/**
 * Structured Regional Configuration for Griha Saathi Launch States
 * Initial States: Delhi (NCT), Haryana, Punjab, Himachal Pradesh, Jammu & Kashmir
 */
export const LAUNCH_REGIONS = [
  {
    code: 'DL',
    name: 'Delhi (NCT)',
    policePortalUrl: 'https://delhipolice.gov.in/tenant_verification',
    portalName: 'Delhi Police Tenant Verification Portal',
    stampDutyRate: '2% of average annual rent for leases up to 5 years',
    registrationRequiredMonths: 11, // Registration mandatory if lease exceeds 11 months
    guidanceNotes: 'In Delhi, registration under the Registration Act 1908 is compulsory for leases of 12 months or more. E-stamping is available via Stock Holding Corporation of India (SHCIL).',
    cities: [
      {
        name: 'New Delhi',
        localities: [
          { name: 'Connaught Place', pin: '110001', lat: 28.6315, lng: 77.2167 },
          { name: 'Chanakyapuri', pin: '110021', lat: 28.5983, lng: 77.1895 },
          { name: 'Barakhamba Road', pin: '110001', lat: 28.6297, lng: 77.2289 },
        ],
      },
      {
        name: 'South Delhi',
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
        localities: [
          { name: 'Dwarka Sector 6', pin: '110075', lat: 28.5921, lng: 77.0678 },
          { name: 'Dwarka Sector 10', pin: '110075', lat: 28.5815, lng: 77.0573 },
          { name: 'Dwarka Sector 21', pin: '110077', lat: 28.5524, lng: 77.0583 },
        ],
      },
      {
        name: 'North Delhi',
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
    policePortalUrl: 'https://harsamay.gov.in',
    portalName: 'Haryana HarSamay Citizen Portal',
    stampDutyRate: '1.5% to 2% depending on municipal jurisdiction',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Haryana requires tenant verification under Haryana Police Citizen Portal. Leases for 1 year or more must be registered at the Sub-Registrar office.',
    cities: [
      {
        name: 'Gurugram',
        localities: [
          { name: 'DLF Phase 1-5', pin: '122002', lat: 28.4789, lng: 77.0891 },
          { name: 'Golf Course Road', pin: '122002', lat: 28.4595, lng: 77.0988 },
          { name: 'Sohna Road', pin: '122018', lat: 28.4089, lng: 77.0421 },
          { name: 'Cyber City', pin: '122008', lat: 28.4950, lng: 77.0895 },
          { name: 'Sector 57', pin: '122003', lat: 28.4326, lng: 77.0722 },
        ],
      },
      {
        name: 'Faridabad',
        localities: [
          { name: 'Sector 15', pin: '121007', lat: 28.4069, lng: 77.3248 },
          { name: 'Sector 21C', pin: '121001', lat: 28.4231, lng: 77.2945 },
          { name: 'Greenfield Colony', pin: '121010', lat: 28.4611, lng: 77.3012 },
        ],
      },
      {
        name: 'Panchkula',
        localities: [
          { name: 'Sector 4', pin: '134112', lat: 30.6942, lng: 76.8606 },
          { name: 'Sector 20', pin: '134116', lat: 30.6698, lng: 76.8529 },
          { name: 'MDC Sector 5', pin: '134114', lat: 30.7188, lng: 76.8488 },
        ],
      },
    ],
  },
  {
    code: 'PB',
    name: 'Punjab',
    policePortalUrl: 'https://saanjh.punjabpolice.gov.in',
    portalName: 'Punjab Police SAANJH Portal',
    stampDutyRate: '1.5% to 2% of total contract value',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Punjab Police SAANJH centres provide online and physical tenant verification certificates. 11-month standard rental agreements are standard practice.',
    cities: [
      {
        name: 'Mohali (SAS Nagar)',
        localities: [
          { name: 'Phase 7', pin: '160062', lat: 30.7134, lng: 76.7179 },
          { name: 'Sector 70', pin: '160071', lat: 30.7029, lng: 76.7083 },
          { name: 'Aerocity', pin: '140603', lat: 30.6421, lng: 76.7642 },
        ],
      },
      {
        name: 'Ludhiana',
        localities: [
          { name: 'Sarabha Nagar', pin: '141001', lat: 30.8879, lng: 75.8201 },
          { name: 'BRS Nagar', pin: '141012', lat: 30.8752, lng: 75.8014 },
          { name: 'Model Town', pin: '141002', lat: 30.8942, lng: 75.8398 },
        ],
      },
      {
        name: 'Amritsar',
        localities: [
          { name: 'Ranjit Avenue', pin: '143001', lat: 31.6548, lng: 74.8624 },
          { name: 'Mall Road', pin: '143001', lat: 31.6367, lng: 74.8732 },
        ],
      },
    ],
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    policePortalUrl: 'https://citizenportal.hppolice.gov.in',
    portalName: 'Himachal Pradesh Police Citizen Portal',
    stampDutyRate: '2% to 3% as per HP Stamp Act',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Tenant verification is strictly enforced in tourist and municipal zones of HP. Landlords must notify the local police station within 15 days of occupancy.',
    cities: [
      {
        name: 'Shimla',
        localities: [
          { name: 'Mall Road & Ridge', pin: '171001', lat: 31.1048, lng: 77.1734 },
          { name: 'Chotta Shimla', pin: '171002', lat: 31.0924, lng: 77.1852 },
          { name: 'Sanjauli', pin: '171006', lat: 31.1012, lng: 77.2014 },
          { name: 'New Shimla', pin: '171009', lat: 31.0745, lng: 77.1712 },
        ],
      },
      {
        name: 'Dharamshala',
        localities: [
          { name: 'McLeod Ganj', pin: '176219', lat: 32.2426, lng: 76.3213 },
          { name: 'Kotwali Bazar', pin: '176215', lat: 32.2190, lng: 76.3234 },
          { name: 'Dharamkot', pin: '176219', lat: 32.2514, lng: 76.3268 },
        ],
      },
      {
        name: 'Solan',
        localities: [
          { name: 'Chambaghat', pin: '173213', lat: 30.9234, lng: 77.1124 },
          { name: 'Mall Road Solan', pin: '173212', lat: 30.9082, lng: 77.0984 },
        ],
      },
    ],
  },
  {
    code: 'JK',
    name: 'Jammu & Kashmir',
    policePortalUrl: 'https://citizen.jkpolice.gov.in',
    portalName: 'J&K Police Citizen Portal (Khidmat)',
    stampDutyRate: '2.5% to 5% based on district circle rates',
    registrationRequiredMonths: 11,
    guidanceNotes: 'Tenant verification is mandatory across all districts in J&K. Landlords must furnish tenant credentials and photographs to the local Thana / Police Post before granting possession.',
    cities: [
      {
        name: 'Srinagar',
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
        localities: [
          { name: 'Gandhi Nagar', pin: '180004', lat: 32.7056, lng: 74.8624 },
          { name: 'Channi Himmat', pin: '180015', lat: 32.6845, lng: 74.8872 },
          { name: 'Trikuta Nagar', pin: '180012', lat: 32.6987, lng: 74.8765 },
          { name: 'Bahu Plaza', pin: '180012', lat: 32.7012, lng: 74.8719 },
        ],
      },
      {
        name: 'Anantnag',
        localities: [
          { name: 'KP Road', pin: '192101', lat: 33.7312, lng: 75.1524 },
          { name: 'Khanabal', pin: '192101', lat: 33.7423, lng: 75.1412 },
        ],
      },
    ],
  },
];

