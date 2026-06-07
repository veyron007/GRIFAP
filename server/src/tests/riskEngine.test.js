const {
  calculateRiskScore,
  levelFromScore,
  normalizeFeatures,
  scoreBatch,
} = require('../services/riskEngine');

describe('riskEngine', () => {
  test('normalizes risk features and clamps outliers', () => {
    const features = normalizeFeatures({
      returnVariance: 130,
      ewayMismatchRate: -10,
      lateFilingCount: 20,
    });

    expect(features.returnVariance).toBe(100);
    expect(features.ewayMismatchRate).toBe(0);
    expect(features.lateFilingCount).toBe(100);
  });

  test('maps scores to risk levels', () => {
    expect(levelFromScore(90)).toBe('critical');
    expect(levelFromScore(75)).toBe('high');
    expect(levelFromScore(55)).toBe('medium');
    expect(levelFromScore(20)).toBe('low');
  });

  test('calculates deterministic demo risk score with drivers', () => {
    const result = calculateRiskScore({
      id: 'TX-TEST',
      returnVariance: 98,
      ewayMismatchRate: 95,
      anprDiscrepancyRate: 92,
      lateFilingCount: 8,
      peerDeviation: 96,
      inputCreditSpike: 94,
      networkDensity: 93,
    });

    expect(result.taxpayerId).toBe('TX-TEST');
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.level).toBe('critical');
    expect(result.drivers.length).toBeGreaterThan(0);
    expect(result.modelVersion).toBe('demo-heuristic-v1');
  });

  test('scores a batch of taxpayer records', async () => {
    const scores = await scoreBatch([
      { id: 'TX-1', returnVariance: 10 },
      { id: 'TX-2', returnVariance: 80, ewayMismatchRate: 70 },
    ]);

    expect(scores).toHaveLength(2);
    expect(scores[0].taxpayerId).toBe('TX-1');
    expect(scores[1].taxpayerId).toBe('TX-2');
  });
});
