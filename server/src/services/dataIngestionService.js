const { addIngestion, upsertRiskScore, upsertTaxpayer } = require('./demoStore');
const { scoreBatch } = require('./riskEngine');

const ingestionSources = [
  { id: 'gst-return', name: 'GST Returns', cadence: 'monthly', status: 'connected' },
  { id: 'eway-bill', name: 'E-way Bills', cadence: 'near real-time', status: 'connected' },
  { id: 'anpr', name: 'ANPR Checkpoints', cadence: 'streaming', status: 'connected' },
  { id: 'banking', name: 'Banking Intelligence', cadence: 'on demand', status: 'sandbox' },
];

function listIngestionSources() {
  return ingestionSources;
}

function normalizeRecord(record, index) {
  const taxpayerId = record.taxpayerId || record.id || `TX-UPLOAD-${Date.now()}-${index + 1}`;
  return {
    id: taxpayerId,
    gstin: record.gstin || `DEMO${String(index + 1).padStart(11, '0')}Z`,
    name: record.name || record.taxpayerName || `Uploaded Taxpayer ${index + 1}`,
    state: record.state || 'Maharashtra',
    sector: record.sector || 'General Trade',
    status: record.status || 'watchlist',
    registrationDate: record.registrationDate || '2024-01-01',
    returnVariance: record.returnVariance ?? record.salesVariance ?? 55,
    ewayMismatchRate: record.ewayMismatchRate ?? record.ewayMismatch ?? 42,
    anprDiscrepancyRate: record.anprDiscrepancyRate ?? record.anprMismatch ?? 38,
    lateFilingCount: record.lateFilingCount ?? record.lateReturns ?? 2,
    peerDeviation: record.peerDeviation ?? 48,
    inputCreditSpike: record.inputCreditSpike ?? 51,
    networkDensity: record.networkDensity ?? 43,
  };
}

async function ingestData({ records, source, actor }) {
  const normalizedRecords = records.map(normalizeRecord);
  normalizedRecords.forEach(upsertTaxpayer);

  const riskScores = await scoreBatch(normalizedRecords);
  const storedScores = riskScores.map(upsertRiskScore);
  const highPriority = storedScores.filter((score) => ['high', 'critical'].includes(score.level)).length;

  addIngestion({
    source,
    accepted: normalizedRecords.length,
    actor: actor?.email || 'unknown',
  });

  return {
    accepted: normalizedRecords.length,
    source,
    summary: {
      highPriority,
      mediumPriority: storedScores.filter((score) => score.level === 'medium').length,
      lowPriority: storedScores.filter((score) => score.level === 'low').length,
    },
    riskScores: storedScores,
  };
}

module.exports = {
  ingestData,
  listIngestionSources,
};
