const ML_MODEL_VERSION = 'demo-heuristic-v1';

const WEIGHTS = {
  returnVariance: 0.2,
  ewayMismatchRate: 0.18,
  anprDiscrepancyRate: 0.16,
  lateFilingCount: 0.13,
  peerDeviation: 0.12,
  inputCreditSpike: 0.11,
  networkDensity: 0.1,
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function levelFromScore(score) {
  if (score >= 85) {
    return 'critical';
  }
  if (score >= 70) {
    return 'high';
  }
  if (score >= 45) {
    return 'medium';
  }
  return 'low';
}

function normalizeFeatures(record = {}) {
  return {
    returnVariance: clamp(toNumber(record.returnVariance ?? record.salesVariance, 18)),
    ewayMismatchRate: clamp(toNumber(record.ewayMismatchRate ?? record.ewayMismatch, 8)),
    anprDiscrepancyRate: clamp(toNumber(record.anprDiscrepancyRate ?? record.anprMismatch, 7)),
    lateFilingCount: clamp(toNumber(record.lateFilingCount ?? record.lateReturns, 1) * 12, 0, 100),
    peerDeviation: clamp(toNumber(record.peerDeviation, 20)),
    inputCreditSpike: clamp(toNumber(record.inputCreditSpike, 14)),
    networkDensity: clamp(toNumber(record.networkDensity, 10)),
  };
}

function driverLabel(key) {
  const labels = {
    returnVariance: 'Return turnover variance',
    ewayMismatchRate: 'E-way bill mismatch rate',
    anprDiscrepancyRate: 'ANPR route discrepancy',
    lateFilingCount: 'Late filing pattern',
    peerDeviation: 'Peer group deviation',
    inputCreditSpike: 'Input tax credit spike',
    networkDensity: 'Supplier network density',
  };
  return labels[key] || key;
}

function buildDrivers(features) {
  return Object.entries(features)
    .map(([key, value]) => ({
      key,
      label: driverLabel(key),
      value,
      severity: value >= 75 ? 'critical' : value >= 55 ? 'high' : value >= 35 ? 'medium' : 'low',
    }))
    .filter((driver) => driver.value >= 35)
    .sort((a, b) => b.value - a.value)
    .slice(0, 4);
}

function recommendationsFor(level) {
  const recommendations = {
    critical: [
      'Open coordinated audit case',
      'Freeze high-value refund release pending validation',
      'Run supplier cluster verification',
    ],
    high: [
      'Queue for analyst review',
      'Request supporting invoices for flagged periods',
      'Compare vehicle movement against e-way bill timeline',
    ],
    medium: [
      'Monitor next two filing periods',
      'Notify jurisdictional officer of variance pattern',
    ],
    low: ['Continue routine monitoring'],
  };

  return recommendations[level];
}

function calculateRiskScore(record = {}) {
  const features = normalizeFeatures(record);
  const weightedScore = Object.entries(WEIGHTS).reduce(
    (sum, [key, weight]) => sum + features[key] * weight,
    0,
  );
  const score = Math.round(clamp(weightedScore));
  const level = levelFromScore(score);

  return {
    taxpayerId: record.taxpayerId || record.id,
    score,
    level,
    features,
    drivers: buildDrivers(features),
    recommendations: recommendationsFor(level),
    modelVersion: ML_MODEL_VERSION,
    scoredAt: new Date().toISOString(),
  };
}

async function requestMlPrediction(features) {
  const mlServiceUrl = process.env.ML_SERVICE_URL;
  if (!mlServiceUrl) {
    return null;
  }

  try {
    /*
     * Production integration point:
     * Replace the demo heuristic with a Python microservice that hosts the
     * trained fraud/risk model, feature store lookups, explainability output,
     * and model version metadata. The expected REST contract is:
     * POST /predict { features } -> { score, confidence, drivers, modelVersion }
     */
    const response = await fetch(`${mlServiceUrl.replace(/\/$/, '')}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ features }),
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    return null;
  }
}

async function assessTaxpayer(record = {}) {
  const heuristic = calculateRiskScore(record);
  const mlPrediction = await requestMlPrediction(heuristic.features);

  if (mlPrediction && Number.isFinite(Number(mlPrediction.score))) {
    const blendedScore = Math.round(clamp(mlPrediction.score * 0.75 + heuristic.score * 0.25));
    const level = levelFromScore(blendedScore);

    return {
      ...heuristic,
      score: blendedScore,
      level,
      drivers: mlPrediction.drivers || heuristic.drivers,
      recommendations: recommendationsFor(level),
      modelVersion: mlPrediction.modelVersion || 'python-risk-model',
      confidence: mlPrediction.confidence,
    };
  }

  return heuristic;
}

async function scoreBatch(records = []) {
  return Promise.all(records.map((record) => assessTaxpayer(record)));
}

module.exports = {
  calculateRiskScore,
  levelFromScore,
  normalizeFeatures,
  requestMlPrediction,
  scoreBatch,
};
