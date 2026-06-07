const express = require('express');

const { ingestData, listIngestionSources } = require('../services/dataIngestionService');

const router = express.Router();

router.get('/sources', (req, res) => {
  res.json({ sources: listIngestionSources() });
});

router.post('/ingest', async (req, res, next) => {
  try {
    const { records, source = 'manual-upload' } = req.body || {};

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'records must be a non-empty array' });
    }

    const result = await ingestData({
      records,
      source,
      actor: req.user,
    });

    req.app.get('riskEvents').emit('risk:update', {
      type: 'ingestion-complete',
      source,
      timestamp: new Date().toISOString(),
      riskScores: result.riskScores,
      summary: result.summary,
    });

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
