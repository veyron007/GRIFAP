# grifap

`grifap` is a professional analytics demo for GST risk intelligence. It pairs an Express API with JWT security, Sequelize/PostgreSQL models, deterministic demo scoring, Socket.IO updates, and a Vite + React + Material-UI analyst console.

![Risk dashboard preview](docs/screenshots/dashboard-preview.svg)

## Highlights

- Express API with JWT-protected routes, bcrypt login, Socket.IO risk updates at `/ws/risk`, and Jest/Supertest coverage.
- Sequelize models for `Taxpayer`, `Return`, `EWayBill`, `AnprEntry`, and `RiskScore`, ready for PostgreSQL.
- Risk engine service with clear placeholder comments for a Python ML scoring microservice.
- React dashboard with MUI v5, Recharts, MUI DataGrid, Formik/Yup login validation, and `react-force-graph-2d` network details.
- Source-backed public GST baselines with anonymized case records, so the demo avoids pretending private enforcement data is public.
- Root `npm-run-all` scripts for running client and server together.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Demo credentials:

```text
Email: admin@grifap.gov.in
Password: demo123
```

## Environment

Copy the examples if you want local overrides:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Server variables:

```text
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
DATABASE_URL=postgres://grifap:grifap@localhost:5432/grifap
DB_SYNC=false
ML_SERVICE_URL=http://localhost:8000
```

The demo runs from seeded in-memory analytics data by default. Set `DB_SYNC=true` only after PostgreSQL is available and `DATABASE_URL` is configured.

## Data Provenance

The dashboard uses genuine public aggregate baselines and anonymized case records:

- Public GST revenue: [PIB October 2025 GST revenue release](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2185839).
- FY26 GST and e-way context: [PIB Economic Survey revenue release](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2220005).
- GSTN system scale: [GSTN system statistics](https://www.gstn.org.in/).
- GSTN-reported e-way volumes: [Business Standard March 2026 report](https://www.business-standard.com/amp/economy/news/e-way-bills-hit-record-140-6-million-in-march-up-13-shows-gstn-data-126041000656_1.html?isa=yes) and [Mint April 2026 report](https://www.livemint.com/economy/india-economy-eway-bill-april-data-growth-resilience-business-activity-11778236292400.html).

Taxpayer-level risk records are intentionally anonymized. Real GSTIN-level enforcement labels, return mismatches, ANPR trails, supplier graphs, and fraud-risk scores are confidential and should be loaded only through authorized government data pipelines.

Primary seed files:

- `server/src/services/publicData.js` stores public source metadata and aggregate baselines.
- `server/src/services/demoStore.js` stores anonymized case records calibrated against those baselines.

## Scripts

```bash
npm run dev          # start server and client concurrently
npm run test         # run server Jest tests
npm run build        # build the Vite client
npm run lint         # lint both workspaces
npm run format       # format source files
```

Workspace-specific scripts are also available:

```bash
npm --workspace server run dev
npm --workspace client run dev
```

## API

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/data/sources`
- `POST /api/data/ingest`
- `GET /api/analytics/summary`
- `GET /api/analytics/risk-scores`
- `GET /api/analytics/forecast`
- `GET /api/analytics/network/:taxpayerId`

All routes except login and health require `Authorization: Bearer <token>`.

## ML Integration Notes

`server/src/services/riskEngine.js` contains the production handoff point:

```text
POST ${ML_SERVICE_URL}/predict
```

Expected response:

```json
{
  "score": 87,
  "confidence": 0.91,
  "drivers": [],
  "modelVersion": "python-risk-model"
}
```

Until that service is enabled, grifap uses deterministic heuristic scoring so the demo stays reliable and testable.
