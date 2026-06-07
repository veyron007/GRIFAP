const {
  findTaxpayer,
  listAnprEntries,
  listEWayBills,
  listIngestions,
  listRiskScores,
  listTaxpayers,
} = require('./demoStore');
const {
  getComplianceTypologies,
  getPublicBenchmarks,
  getSourceNotes,
  getStateRiskBaselines,
} = require('./publicData');

function enrichRiskScore(score) {
  const taxpayer = findTaxpayer(score.taxpayerId) || {};
  return {
    id: score.id,
    taxpayerId: score.taxpayerId,
    gstin: taxpayer.gstin,
    taxpayerName: taxpayer.name,
    state: taxpayer.state,
    sector: taxpayer.sector,
    status: taxpayer.status,
    dataClass: taxpayer.dataClass,
    sourceIds: taxpayer.sourceIds || [],
    typology: taxpayer.typology,
    riskScore: score.score,
    riskLevel: score.level,
    drivers: score.drivers,
    recommendations: score.recommendations,
    modelVersion: score.modelVersion,
    scoredAt: score.scoredAt,
    features: score.features,
  };
}

function getRiskScores(filters = {}) {
  return listRiskScores()
    .map(enrichRiskScore)
    .filter((row) => !filters.level || row.riskLevel === filters.level)
    .filter((row) => !filters.state || row.state === filters.state)
    .filter((row) => !filters.sector || row.sector === filters.sector)
    .sort((a, b) => b.riskScore - a.riskScore);
}

function getRiskSummary() {
  const rows = getRiskScores();
  const publicBenchmarks = getPublicBenchmarks();
  const byLevel = rows.reduce(
    (acc, row) => {
      acc[row.riskLevel] += 1;
      return acc;
    },
    { low: 0, medium: 0, high: 0, critical: 0 },
  );

  const averageRisk = Math.round(
    rows.reduce((sum, row) => sum + row.riskScore, 0) / Math.max(rows.length, 1),
  );
  const highRiskValue = rows
    .filter((row) => ['high', 'critical'].includes(row.riskLevel))
    .reduce((sum, row) => sum + (row.features?.inputCreditSpike || 0) * 125000, 0);

  return {
    totals: {
      taxpayers: listTaxpayers().length,
      highPriority: byLevel.high + byLevel.critical,
      averageRisk,
      estimatedExposure: Math.round(highRiskValue),
    },
    dataIntegrityNote: publicBenchmarks.dataIntegrityNote,
    publicBenchmarks,
    sourceNotes: getSourceNotes(),
    stateRiskBaselines: getStateRiskBaselines(),
    complianceTypologies: getComplianceTypologies(),
    byLevel,
    bySector: buildGroupedSeries(rows, 'sector'),
    byState: buildGroupedSeries(rows, 'state'),
    latestIngestion: listIngestions()[0],
  };
}

function buildGroupedSeries(rows, key) {
  const grouped = rows.reduce((acc, row) => {
    const groupKey = row[key] || 'Unknown';
    if (!acc[groupKey]) {
      acc[groupKey] = { name: groupKey, count: 0, averageRisk: 0, critical: 0, high: 0 };
    }
    acc[groupKey].count += 1;
    acc[groupKey].averageRisk += row.riskScore;
    if (row.riskLevel === 'critical') {
      acc[groupKey].critical += 1;
    }
    if (row.riskLevel === 'high') {
      acc[groupKey].high += 1;
    }
    return acc;
  }, {});

  return Object.values(grouped)
    .map((group) => ({
      ...group,
      averageRisk: Math.round(group.averageRisk / group.count),
    }))
    .sort((a, b) => b.averageRisk - a.averageRisk);
}

function getForecastSeries() {
  return [
    {
      month: 'Oct 2025',
      grossGstCrore: 195936,
      ewayBillsMillion: null,
      expectedCases: 31,
      projectedRecovery: 18.6,
      confidence: 82,
      sourceId: 'pib-oct-2025-gst',
    },
    {
      month: 'Dec 2025',
      grossGstCrore: 193333,
      ewayBillsMillion: 138.39,
      expectedCases: 37,
      projectedRecovery: 22.4,
      confidence: 80,
      sourceId: 'gstn-eway-march-2026',
    },
    {
      month: 'Feb 2026',
      grossGstCrore: 193333,
      ewayBillsMillion: 132.59,
      expectedCases: 34,
      projectedRecovery: 21.3,
      confidence: 78,
      sourceId: 'gstn-eway-march-2026',
    },
    {
      month: 'Mar 2026',
      grossGstCrore: 193333,
      ewayBillsMillion: 140.6,
      expectedCases: 43,
      projectedRecovery: 27.2,
      confidence: 76,
      sourceId: 'gstn-eway-march-2026',
    },
    {
      month: 'Apr 2026',
      grossGstCrore: 243000,
      ewayBillsMillion: 133.3,
      expectedCases: 39,
      projectedRecovery: 25.8,
      confidence: 74,
      sourceId: 'gstn-eway-april-2026',
    },
    {
      month: 'May 2026',
      grossGstCrore: 205000,
      ewayBillsMillion: 135.1,
      expectedCases: 41,
      projectedRecovery: 26.7,
      confidence: 69,
      sourceId: 'public-baseline-model',
      projected: true,
    },
  ];
}

function getTaxpayerNetwork(taxpayerId) {
  const taxpayer = findTaxpayer(taxpayerId) || findTaxpayer('ANON-MH-AUTO-001');
  const relatedTaxpayers = getRiskScores()
    .filter((row) => row.taxpayerId !== taxpayer.id)
    .slice(0, 5);
  const ewaySignals = listEWayBills().filter((bill) => bill.taxpayerId === taxpayer.id);
  const anprSignals = listAnprEntries().slice(0, 3);

  const nodes = [
    {
      id: taxpayer.id,
      name: taxpayer.name,
      group: 'taxpayer',
      risk: enrichRiskScore(listRiskScores().find((score) => score.taxpayerId === taxpayer.id)).riskScore,
    },
    ...relatedTaxpayers.map((row) => ({
      id: row.taxpayerId,
      name: row.taxpayerName,
      group: row.riskLevel,
      risk: row.riskScore,
    })),
    ...ewaySignals.map((bill) => ({
      id: bill.vehicleNo,
      name: bill.vehicleNo,
      group: 'vehicle',
      risk: 54,
    })),
    ...anprSignals.map((entry) => ({
      id: entry.checkpoint,
      name: entry.checkpoint,
      group: 'checkpoint',
      risk: Math.round(entry.confidence * 100),
    })),
  ];

  const links = [
    ...relatedTaxpayers.map((row, index) => ({
      source: taxpayer.id,
      target: row.taxpayerId,
      value: Math.max(1, 6 - index),
      label: index % 2 === 0 ? 'shared supplier' : 'invoice loop',
    })),
    ...ewaySignals.map((bill) => ({
      source: taxpayer.id,
      target: bill.vehicleNo,
      value: 3,
      label: bill.status,
    })),
    ...anprSignals.map((entry, index) => ({
      source: ewaySignals[index % Math.max(ewaySignals.length, 1)]?.vehicleNo || taxpayer.id,
      target: entry.checkpoint,
      value: 2,
      label: 'route sighting',
    })),
  ];

  return {
    taxpayer: {
      id: taxpayer.id,
      name: taxpayer.name,
      gstin: taxpayer.gstin,
      state: taxpayer.state,
      sector: taxpayer.sector,
      typology: taxpayer.typology,
      dataClass: taxpayer.dataClass,
      sourceIds: taxpayer.sourceIds || [],
    },
    graph: { nodes, links },
    indicators: [
      taxpayer.typology,
      'Calibrated against public GST/e-way aggregate movement baselines',
      'Anonymized case record: not a real taxpayer enforcement label',
    ],
    sourceNotes: getSourceNotes().filter((source) => (taxpayer.sourceIds || []).includes(source.id)),
  };
}

module.exports = {
  getForecastSeries,
  getRiskScores,
  getRiskSummary,
  getTaxpayerNetwork,
};
