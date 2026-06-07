const { calculateRiskScore } = require('./riskEngine');

const taxpayers = [
  {
    id: 'ANON-MH-AUTO-001',
    gstin: '27-ANON-AUTO-001',
    name: 'Anonymized Mumbai Auto Components Cluster',
    state: 'Maharashtra',
    sector: 'Automotive Components',
    status: 'watchlist',
    registrationDate: '2018-04-13',
    typology: 'E-way bill and return turnover mismatch',
    sourceIds: ['pib-economic-survey-fy26', 'gstn-eway-april-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 74,
    ewayMismatchRate: 66,
    anprDiscrepancyRate: 58,
    lateFilingCount: 4,
    peerDeviation: 72,
    inputCreditSpike: 68,
    networkDensity: 76,
  },
  {
    id: 'ANON-GJ-PETRO-002',
    gstin: '24-ANON-PETR-002',
    name: 'Anonymized Kandla Petrochem Trading Cluster',
    state: 'Gujarat',
    sector: 'Petrochemicals',
    status: 'watchlist',
    registrationDate: '2020-10-15',
    typology: 'ITC spike against peer median',
    sourceIds: ['pib-oct-2025-gst', 'pib-economic-survey-fy26'],
    dataClass: 'anonymized-demo',
    returnVariance: 92,
    ewayMismatchRate: 87,
    anprDiscrepancyRate: 76,
    lateFilingCount: 6,
    peerDeviation: 94,
    inputCreditSpike: 97,
    networkDensity: 86,
  },
  {
    id: 'ANON-UP-METAL-003',
    gstin: '09-ANON-METL-003',
    name: 'Anonymized NCR Metals Supplier Web',
    state: 'Uttar Pradesh',
    sector: 'Metals',
    status: 'watchlist',
    registrationDate: '2021-11-27',
    typology: 'Circular supplier network density',
    sourceIds: ['pib-economic-survey-fy26', 'gstn-eway-march-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 86,
    ewayMismatchRate: 82,
    anprDiscrepancyRate: 90,
    lateFilingCount: 7,
    peerDeviation: 80,
    inputCreditSpike: 84,
    networkDensity: 96,
  },
  {
    id: 'ANON-KA-LOGI-004',
    gstin: '29-ANON-LOGI-004',
    name: 'Anonymized Bengaluru Freight Corridor',
    state: 'Karnataka',
    sector: 'Logistics',
    status: 'watchlist',
    registrationDate: '2019-08-02',
    typology: 'ANPR route variance from declared movement',
    sourceIds: ['gstn-eway-march-2026', 'gstn-eway-april-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 51,
    ewayMismatchRate: 78,
    anprDiscrepancyRate: 86,
    lateFilingCount: 2,
    peerDeviation: 56,
    inputCreditSpike: 37,
    networkDensity: 64,
  },
  {
    id: 'ANON-DL-ELEC-005',
    gstin: '07-ANON-ELEC-005',
    name: 'Anonymized Delhi Electronics Wholesale Ring',
    state: 'Delhi',
    sector: 'Electronics',
    status: 'active',
    registrationDate: '2016-01-21',
    typology: 'High-value invoice fragmentation pattern',
    sourceIds: ['pib-oct-2025-gst'],
    dataClass: 'anonymized-demo',
    returnVariance: 45,
    ewayMismatchRate: 39,
    anprDiscrepancyRate: 31,
    lateFilingCount: 1,
    peerDeviation: 49,
    inputCreditSpike: 56,
    networkDensity: 42,
  },
  {
    id: 'ANON-TN-PHAR-006',
    gstin: '33-ANON-PHAR-006',
    name: 'Anonymized Chennai Pharma Distributor',
    state: 'Tamil Nadu',
    sector: 'Pharmaceuticals',
    status: 'active',
    registrationDate: '2015-03-30',
    typology: 'Routine compliance baseline',
    sourceIds: ['gstn-system-statistics'],
    dataClass: 'anonymized-demo',
    returnVariance: 20,
    ewayMismatchRate: 17,
    anprDiscrepancyRate: 12,
    lateFilingCount: 0,
    peerDeviation: 18,
    inputCreditSpike: 24,
    networkDensity: 19,
  },
  {
    id: 'ANON-WB-TEXT-007',
    gstin: '19-ANON-TEXT-007',
    name: 'Anonymized Kolkata Textile Export Chain',
    state: 'West Bengal',
    sector: 'Textiles',
    status: 'active',
    registrationDate: '2017-06-12',
    typology: 'Late filing and refund velocity outlier',
    sourceIds: ['pib-oct-2025-gst', 'pib-economic-survey-fy26'],
    dataClass: 'anonymized-demo',
    returnVariance: 57,
    ewayMismatchRate: 46,
    anprDiscrepancyRate: 34,
    lateFilingCount: 4,
    peerDeviation: 63,
    inputCreditSpike: 74,
    networkDensity: 49,
  },
  {
    id: 'ANON-TS-FOOD-008',
    gstin: '36-ANON-FOOD-008',
    name: 'Anonymized Hyderabad Food Services Group',
    state: 'Telangana',
    sector: 'Food Services',
    status: 'active',
    registrationDate: '2022-02-04',
    typology: 'ITC spike against peer median',
    sourceIds: ['gstn-system-statistics'],
    dataClass: 'anonymized-demo',
    returnVariance: 41,
    ewayMismatchRate: 19,
    anprDiscrepancyRate: 17,
    lateFilingCount: 1,
    peerDeviation: 29,
    inputCreditSpike: 51,
    networkDensity: 24,
  },
  {
    id: 'ANON-HR-FMCG-009',
    gstin: '06-ANON-FMCG-009',
    name: 'Anonymized Gurugram FMCG Redistribution Hub',
    state: 'Haryana',
    sector: 'FMCG',
    status: 'watchlist',
    registrationDate: '2019-02-18',
    typology: 'Bill-to ship-to route integrity check',
    sourceIds: ['gstn-eway-march-2026', 'gstn-eway-april-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 69,
    ewayMismatchRate: 84,
    anprDiscrepancyRate: 79,
    lateFilingCount: 3,
    peerDeviation: 61,
    inputCreditSpike: 62,
    networkDensity: 71,
  },
  {
    id: 'ANON-RJ-MINE-010',
    gstin: '08-ANON-MINE-010',
    name: 'Anonymized Udaipur Mineral Movement Cluster',
    state: 'Rajasthan',
    sector: 'Mining',
    status: 'active',
    registrationDate: '2014-09-09',
    typology: 'E-way bill and return turnover mismatch',
    sourceIds: ['gstn-eway-march-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 64,
    ewayMismatchRate: 59,
    anprDiscrepancyRate: 66,
    lateFilingCount: 2,
    peerDeviation: 54,
    inputCreditSpike: 47,
    networkDensity: 55,
  },
  {
    id: 'ANON-AP-AGRI-011',
    gstin: '37-ANON-AGRI-011',
    name: 'Anonymized Vijayawada Agri Inputs Network',
    state: 'Andhra Pradesh',
    sector: 'Agriculture Inputs',
    status: 'active',
    registrationDate: '2018-12-02',
    typology: 'Routine compliance baseline',
    sourceIds: ['gstn-system-statistics'],
    dataClass: 'anonymized-demo',
    returnVariance: 28,
    ewayMismatchRate: 26,
    anprDiscrepancyRate: 22,
    lateFilingCount: 1,
    peerDeviation: 31,
    inputCreditSpike: 33,
    networkDensity: 27,
  },
  {
    id: 'ANON-OD-METAL-012',
    gstin: '21-ANON-METL-012',
    name: 'Anonymized Odisha Sponge Iron Chain',
    state: 'Odisha',
    sector: 'Metals',
    status: 'watchlist',
    registrationDate: '2017-05-25',
    typology: 'Circular supplier network density',
    sourceIds: ['pib-economic-survey-fy26', 'gstn-eway-march-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 79,
    ewayMismatchRate: 73,
    anprDiscrepancyRate: 70,
    lateFilingCount: 4,
    peerDeviation: 77,
    inputCreditSpike: 82,
    networkDensity: 88,
  },
  {
    id: 'ANON-MH-GEMS-013',
    gstin: '27-ANON-GEMS-013',
    name: 'Anonymized Mumbai Gems and Jewellery Desk',
    state: 'Maharashtra',
    sector: 'Gems and Jewellery',
    status: 'watchlist',
    registrationDate: '2016-06-18',
    typology: 'High-value invoice fragmentation pattern',
    sourceIds: ['pib-oct-2025-gst'],
    dataClass: 'anonymized-demo',
    returnVariance: 88,
    ewayMismatchRate: 52,
    anprDiscrepancyRate: 44,
    lateFilingCount: 3,
    peerDeviation: 91,
    inputCreditSpike: 93,
    networkDensity: 67,
  },
  {
    id: 'ANON-TN-AUTO-014',
    gstin: '33-ANON-AUTO-014',
    name: 'Anonymized Sriperumbudur Auto Ancillary Unit',
    state: 'Tamil Nadu',
    sector: 'Automotive Components',
    status: 'active',
    registrationDate: '2013-03-14',
    typology: 'E-way bill and return turnover mismatch',
    sourceIds: ['gstn-eway-april-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 53,
    ewayMismatchRate: 48,
    anprDiscrepancyRate: 42,
    lateFilingCount: 1,
    peerDeviation: 45,
    inputCreditSpike: 39,
    networkDensity: 40,
  },
  {
    id: 'ANON-KA-ECOM-015',
    gstin: '29-ANON-ECOM-015',
    name: 'Anonymized Bengaluru E-commerce Seller Mesh',
    state: 'Karnataka',
    sector: 'E-commerce',
    status: 'watchlist',
    registrationDate: '2021-07-19',
    typology: 'High-value invoice fragmentation pattern',
    sourceIds: ['gstn-system-statistics', 'pib-economic-survey-fy26'],
    dataClass: 'anonymized-demo',
    returnVariance: 76,
    ewayMismatchRate: 61,
    anprDiscrepancyRate: 46,
    lateFilingCount: 5,
    peerDeviation: 83,
    inputCreditSpike: 77,
    networkDensity: 74,
  },
  {
    id: 'ANON-PB-AGRI-016',
    gstin: '03-ANON-AGRI-016',
    name: 'Anonymized Ludhiana Farm Equipment Dealer',
    state: 'Punjab',
    sector: 'Agriculture Equipment',
    status: 'active',
    registrationDate: '2015-11-21',
    typology: 'Routine compliance baseline',
    sourceIds: ['gstn-system-statistics'],
    dataClass: 'anonymized-demo',
    returnVariance: 24,
    ewayMismatchRate: 21,
    anprDiscrepancyRate: 18,
    lateFilingCount: 0,
    peerDeviation: 25,
    inputCreditSpike: 27,
    networkDensity: 20,
  },
  {
    id: 'ANON-KL-RETL-017',
    gstin: '32-ANON-RETL-017',
    name: 'Anonymized Kochi Retail Importer',
    state: 'Kerala',
    sector: 'Retail Imports',
    status: 'active',
    registrationDate: '2020-01-06',
    typology: 'Import-linked GST reconciliation variance',
    sourceIds: ['pib-oct-2025-gst'],
    dataClass: 'anonymized-demo',
    returnVariance: 49,
    ewayMismatchRate: 44,
    anprDiscrepancyRate: 25,
    lateFilingCount: 2,
    peerDeviation: 58,
    inputCreditSpike: 63,
    networkDensity: 36,
  },
  {
    id: 'ANON-GJ-TEXT-018',
    gstin: '24-ANON-TEXT-018',
    name: 'Anonymized Surat Textile Processing Chain',
    state: 'Gujarat',
    sector: 'Textiles',
    status: 'watchlist',
    registrationDate: '2014-02-28',
    typology: 'Late filing and refund velocity outlier',
    sourceIds: ['pib-oct-2025-gst', 'gstn-eway-march-2026'],
    dataClass: 'anonymized-demo',
    returnVariance: 67,
    ewayMismatchRate: 56,
    anprDiscrepancyRate: 50,
    lateFilingCount: 5,
    peerDeviation: 71,
    inputCreditSpike: 86,
    networkDensity: 62,
  },
];

const returns = taxpayers.flatMap((taxpayer, index) => {
  const monthlyBase = 9000000 + index * 1150000;
  const riskMultiplier = 1 + taxpayer.returnVariance / 180;
  return [
    {
      taxpayerId: taxpayer.id,
      period: '2026-01',
      taxableValue: Math.round(monthlyBase * riskMultiplier),
      inputTaxCredit: Math.round(monthlyBase * (taxpayer.inputCreditSpike / 100) * 0.28),
      outputTax: Math.round(monthlyBase * 0.18),
      filedLate: taxpayer.lateFilingCount > 2,
    },
    {
      taxpayerId: taxpayer.id,
      period: '2026-02',
      taxableValue: Math.round(monthlyBase * (riskMultiplier - 0.08)),
      inputTaxCredit: Math.round(monthlyBase * (taxpayer.inputCreditSpike / 100) * 0.31),
      outputTax: Math.round(monthlyBase * 0.18),
      filedLate: taxpayer.lateFilingCount > 3,
    },
  ];
});

const ewayBills = [
  {
    taxpayerId: 'ANON-MH-AUTO-001',
    vehicleNo: 'MH12AX1942',
    invoiceValue: 2400000,
    status: 'turnover-mismatch',
  },
  {
    taxpayerId: 'ANON-GJ-PETRO-002',
    vehicleNo: 'GJ01PX5521',
    invoiceValue: 6200000,
    status: 'itc-spike',
  },
  {
    taxpayerId: 'ANON-UP-METAL-003',
    vehicleNo: 'UP16MX8891',
    invoiceValue: 5100000,
    status: 'supplier-loop',
  },
  {
    taxpayerId: 'ANON-KA-LOGI-004',
    vehicleNo: 'KA05LX4320',
    invoiceValue: 1800000,
    status: 'route-alert',
  },
  {
    taxpayerId: 'ANON-HR-FMCG-009',
    vehicleNo: 'HR55FX1801',
    invoiceValue: 2700000,
    status: 'bill-to-ship-to-review',
  },
  {
    taxpayerId: 'ANON-OD-METAL-012',
    vehicleNo: 'OD02MX3328',
    invoiceValue: 4200000,
    status: 'supplier-loop',
  },
  {
    taxpayerId: 'ANON-GJ-TEXT-018',
    vehicleNo: 'GJ05TX2218',
    invoiceValue: 1900000,
    status: 'refund-velocity-review',
  },
];

const anprEntries = [
  { vehicleNo: 'MH12AX1942', checkpoint: 'Mumbai-Pune Industrial Corridor', confidence: 0.98 },
  { vehicleNo: 'GJ01PX5521', checkpoint: 'Kandla-Ahmedabad Freight Route', confidence: 0.96 },
  { vehicleNo: 'UP16MX8891', checkpoint: 'Yamuna Expressway', confidence: 0.95 },
  { vehicleNo: 'KA05LX4320', checkpoint: 'Bengaluru Peripheral Logistics Ring', confidence: 0.94 },
  { vehicleNo: 'HR55FX1801', checkpoint: 'Gurugram-Manesar Toll Cluster', confidence: 0.93 },
  { vehicleNo: 'OD02MX3328', checkpoint: 'Jharsuguda Mineral Corridor', confidence: 0.92 },
  { vehicleNo: 'GJ05TX2218', checkpoint: 'Surat Textile Movement Node', confidence: 0.91 },
];

let riskScores = taxpayers.map((taxpayer) => ({
  id: `RS-${taxpayer.id}`,
  ...calculateRiskScore(taxpayer),
}));

const ingestionLog = [
  {
    id: 'ING-001',
    source: 'public-baseline-seed',
    accepted: taxpayers.length,
    actor: 'system',
    createdAt: new Date('2026-06-07T05:30:00.000Z').toISOString(),
  },
];

function listTaxpayers() {
  return taxpayers;
}

function listRiskScores() {
  return riskScores;
}

function listReturns() {
  return returns;
}

function listEWayBills() {
  return ewayBills;
}

function listAnprEntries() {
  return anprEntries;
}

function listIngestions() {
  return ingestionLog;
}

function findTaxpayer(taxpayerId) {
  return taxpayers.find((taxpayer) => taxpayer.id === taxpayerId);
}

function upsertTaxpayer(record) {
  const existingIndex = taxpayers.findIndex((taxpayer) => taxpayer.id === record.id);
  if (existingIndex >= 0) {
    taxpayers[existingIndex] = {
      ...taxpayers[existingIndex],
      ...record,
    };
    return taxpayers[existingIndex];
  }

  taxpayers.push({
    dataClass: 'uploaded-demo',
    sourceIds: ['manual-upload'],
    typology: 'Uploaded analyst scenario',
    ...record,
  });
  return record;
}

function upsertRiskScore(score) {
  const existingIndex = riskScores.findIndex((riskScore) => riskScore.taxpayerId === score.taxpayerId);
  const nextScore = {
    id: existingIndex >= 0 ? riskScores[existingIndex].id : `RS-${score.taxpayerId}`,
    ...score,
  };

  if (existingIndex >= 0) {
    riskScores[existingIndex] = nextScore;
  } else {
    riskScores.push(nextScore);
  }

  return nextScore;
}

function addIngestion(entry) {
  ingestionLog.unshift({
    id: `ING-${String(ingestionLog.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
}

module.exports = {
  addIngestion,
  findTaxpayer,
  listAnprEntries,
  listEWayBills,
  listIngestions,
  listReturns,
  listRiskScores,
  listTaxpayers,
  upsertRiskScore,
  upsertTaxpayer,
};
