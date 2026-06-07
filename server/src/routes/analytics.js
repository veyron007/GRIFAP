const express = require('express');

const {
  getForecastSeries,
  getRiskScores,
  getRiskSummary,
  getTaxpayerNetwork,
} = require('../services/analyticsService');

const router = express.Router();

router.get('/summary', (req, res) => {
  res.json(getRiskSummary());
});

router.get('/risk-scores', (req, res) => {
  const { level, state, sector } = req.query;
  res.json({ riskScores: getRiskScores({ level, state, sector }) });
});

router.get('/forecast', (req, res) => {
  res.json({ forecast: getForecastSeries() });
});

router.get('/network/:taxpayerId', (req, res) => {
  res.json(getTaxpayerNetwork(req.params.taxpayerId));
});

module.exports = router;
