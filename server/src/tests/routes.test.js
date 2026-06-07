const { EventEmitter } = require('events');
const request = require('supertest');

const { createApp } = require('../app');

function buildApp() {
  const riskEvents = new EventEmitter();
  const app = createApp({ riskEvents });
  return { app, riskEvents };
}

async function login(app) {
  const response = await request(app).post('/api/auth/login').send({
    email: 'admin@grifap.gov.in',
    password: 'demo123',
  });
  return response.body.token;
}

describe('API routes', () => {
  test('logs in a demo analyst and returns JWT session', async () => {
    const { app } = buildApp();

    const response = await request(app).post('/api/auth/login').send({
      email: 'admin@grifap.gov.in',
      password: 'demo123',
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.role).toBe('risk-analyst');
  });

  test('protects analytics routes', async () => {
    const { app } = buildApp();

    const response = await request(app).get('/api/analytics/risk-scores');

    expect(response.status).toBe(401);
  });

  test('returns risk scored analytics for authenticated users', async () => {
    const { app } = buildApp();
    const token = await login(app);

    const response = await request(app)
      .get('/api/analytics/risk-scores')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.riskScores.length).toBeGreaterThan(0);
    expect(response.body.riskScores[0]).toHaveProperty('taxpayerName');
  });

  test('emits a risk update after data ingestion', async () => {
    const { app, riskEvents } = buildApp();
    const token = await login(app);
    const emitted = new Promise((resolve) => riskEvents.once('risk:update', resolve));

    const response = await request(app)
      .post('/api/data/ingest')
      .set('Authorization', `Bearer ${token}`)
      .send({
        source: 'jest-upload',
        records: [
          {
            taxpayerId: 'TX-JEST-1',
            gstin: '27AAACT0000A1Z5',
            name: 'Jest Metals',
            state: 'Maharashtra',
            sector: 'Metals',
            returnVariance: 88,
            ewayMismatchRate: 81,
            anprDiscrepancyRate: 77,
            lateFilingCount: 5,
            peerDeviation: 80,
            inputCreditSpike: 76,
            networkDensity: 72,
          },
        ],
      });
    const eventPayload = await emitted;

    expect(response.status).toBe(201);
    expect(response.body.accepted).toBe(1);
    expect(eventPayload.type).toBe('ingestion-complete');
    expect(eventPayload.riskScores[0].taxpayerId).toBe('TX-JEST-1');
  });
});
