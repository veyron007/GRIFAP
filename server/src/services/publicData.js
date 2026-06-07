const sourceNotes = [
  {
    id: 'pib-oct-2025-gst',
    label: 'PIB GST revenue, October 2025',
    publisher: 'Press Information Bureau, Government of India',
    publishedOn: '2025-11-03',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2185839',
    usage: 'Official monthly GST collection benchmark for revenue mix and YoY growth.',
  },
  {
    id: 'pib-economic-survey-fy26',
    label: 'Economic Survey FY26 GST and e-way indicators',
    publisher: 'Press Information Bureau, Government of India',
    publishedOn: '2026-01-29',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2220005',
    usage: 'Official aggregate FY26 revenue and e-way bill transaction-volume baseline.',
  },
  {
    id: 'gstn-system-statistics',
    label: 'GSTN system statistics',
    publisher: 'Goods and Services Tax Network',
    publishedOn: '2025-12-31',
    url: 'https://www.gstn.org.in/',
    usage: 'Registered taxpayer, return filing, e-way bill, invoice, and payment scale.',
  },
  {
    id: 'gstn-eway-march-2026',
    label: 'GSTN e-way bill volumes reported for March 2026',
    publisher: 'Business Standard, citing GSTN data',
    publishedOn: '2026-04-10',
    url: 'https://www.business-standard.com/amp/economy/news/e-way-bills-hit-record-140-6-million-in-march-up-13-shows-gstn-data-126041000656_1.html?isa=yes',
    usage: 'Latest logistics-volume benchmark used to calibrate route and e-way anomaly scenarios.',
  },
  {
    id: 'gstn-eway-april-2026',
    label: 'GSTN e-way bill volumes reported for April 2026',
    publisher: 'Mint, citing GSTN data',
    publishedOn: '2026-05-08',
    url: 'https://www.livemint.com/economy/india-economy-eway-bill-april-data-growth-resilience-business-activity-11778236292400.html',
    usage: 'Latest available April e-way movement context and seasonal correction note.',
  },
];

const publicBenchmarks = {
  dataIntegrityNote:
    'Public values are official or GSTN-reported aggregates. Taxpayer rows are anonymized demonstration cases because taxpayer-level risk labels and transaction trails are confidential enforcement data.',
  gstCollections: [
    {
      period: 'Oct 2025',
      grossRevenueCrore: 195936,
      domesticRevenueCrore: 145052,
      importRevenueCrore: 50884,
      yoyGrowthPercent: 4.6,
      sourceId: 'pib-oct-2025-gst',
    },
    {
      period: 'Apr-Dec FY26',
      grossRevenueCrore: 1740000,
      yoyGrowthPercent: 6.7,
      sourceId: 'pib-economic-survey-fy26',
    },
    {
      period: 'Apr 2026',
      grossRevenueCrore: 243000,
      sourceId: 'gstn-eway-april-2026',
      note: 'Press report cites record gross GST revenue before refunds.',
    },
  ],
  ewayBills: [
    {
      period: 'Apr-Dec FY26',
      yoyGrowthPercent: 21,
      sourceId: 'pib-economic-survey-fy26',
    },
    {
      period: 'Dec 2025',
      generatedMillion: 138.39,
      yoyGrowthPercent: 23.6,
      sourceId: 'gstn-eway-march-2026',
    },
    {
      period: 'Feb 2026',
      generatedMillion: 132.59,
      sourceId: 'gstn-eway-march-2026',
    },
    {
      period: 'Mar 2026',
      generatedMillion: 140.6,
      yoyGrowthPercent: 13,
      sourceId: 'gstn-eway-march-2026',
    },
    {
      period: 'Apr 2026',
      generatedMillion: 133.3,
      yoyGrowthPercent: 12,
      sourceId: 'gstn-eway-april-2026',
    },
  ],
  systemScale: [
    {
      metric: 'Registered taxpayers',
      value: 1.59,
      unit: 'crore',
      asOf: '2025-12-31',
      sourceId: 'gstn-system-statistics',
    },
    {
      metric: 'Total returns filed',
      value: 177.63,
      unit: 'crore',
      asOf: '2025-12-31',
      sourceId: 'gstn-system-statistics',
    },
    {
      metric: 'E-way bills generated',
      value: 710.15,
      unit: 'crore',
      asOf: '2025-12-31',
      sourceId: 'gstn-system-statistics',
    },
    {
      metric: 'Invoices uploaded',
      value: 2689,
      unit: 'crore',
      asOf: '2025-12-31',
      sourceId: 'gstn-system-statistics',
    },
    {
      metric: 'Payments through portal',
      value: 101.44,
      unit: 'lakh crore',
      asOf: '2025-12-31',
      sourceId: 'gstn-system-statistics',
    },
  ],
};

const stateRiskBaselines = [
  { state: 'Maharashtra', tradeSignal: 94, logisticsSignal: 88, dominantSectors: ['Manufacturing', 'Automotive', 'Gems and Jewellery'] },
  { state: 'Gujarat', tradeSignal: 91, logisticsSignal: 86, dominantSectors: ['Petrochemicals', 'Metals', 'Textiles'] },
  { state: 'Karnataka', tradeSignal: 84, logisticsSignal: 82, dominantSectors: ['Electronics', 'Logistics', 'Services'] },
  { state: 'Tamil Nadu', tradeSignal: 83, logisticsSignal: 79, dominantSectors: ['Automotive', 'Pharmaceuticals', 'Textiles'] },
  { state: 'Uttar Pradesh', tradeSignal: 78, logisticsSignal: 81, dominantSectors: ['Metals', 'FMCG', 'Construction Materials'] },
  { state: 'Delhi', tradeSignal: 76, logisticsSignal: 74, dominantSectors: ['Electronics', 'Wholesale Trade', 'E-commerce'] },
  { state: 'Telangana', tradeSignal: 72, logisticsSignal: 70, dominantSectors: ['Pharmaceuticals', 'Food Services', 'Electronics'] },
  { state: 'West Bengal', tradeSignal: 70, logisticsSignal: 73, dominantSectors: ['Textiles', 'Logistics', 'Mining Inputs'] },
  { state: 'Haryana', tradeSignal: 77, logisticsSignal: 83, dominantSectors: ['Automotive', 'Logistics', 'FMCG'] },
  { state: 'Rajasthan', tradeSignal: 66, logisticsSignal: 68, dominantSectors: ['Mining', 'Cement', 'Handicrafts'] },
  { state: 'Andhra Pradesh', tradeSignal: 69, logisticsSignal: 67, dominantSectors: ['Seafood', 'Agriculture Inputs', 'Logistics'] },
  { state: 'Odisha', tradeSignal: 64, logisticsSignal: 66, dominantSectors: ['Mining', 'Metals', 'Power'] },
];

const complianceTypologies = [
  'ITC spike against peer median',
  'E-way bill and return turnover mismatch',
  'Circular supplier network density',
  'ANPR route variance from declared movement',
  'Late filing and refund velocity outlier',
  'Bill-to ship-to route integrity check',
  'High-value invoice fragmentation pattern',
];

function getSourceNotes() {
  return sourceNotes;
}

function getPublicBenchmarks() {
  return publicBenchmarks;
}

function getStateRiskBaselines() {
  return stateRiskBaselines;
}

function getComplianceTypologies() {
  return complianceTypologies;
}

module.exports = {
  getComplianceTypologies,
  getPublicBenchmarks,
  getSourceNotes,
  getStateRiskBaselines,
};
