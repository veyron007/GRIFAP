const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { EventEmitter } = require('events');

const analyticsRoutes = require('./routes/analytics');
const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');
const { authenticateJwt } = require('./middleware/auth');

function createApp({ riskEvents = new EventEmitter() } = {}) {
  const app = express();
  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

  app.set('riskEvents', riskEvents);
  app.use(helmet());
  app.use(
    cors({
      origin: clientOrigin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '5mb' }));
  app.use(morgan(process.env.NODE_ENV === 'test' ? 'tiny' : 'dev'));

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'grifap-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/data', authenticateJwt, dataRoutes);
  app.use('/api/analytics', authenticateJwt, analyticsRoutes);

  app.use((req, res) => {
    res.status(404).json({
      error: 'Not found',
      path: req.originalUrl,
    });
  });

  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      error: err.publicMessage || 'Unexpected server error',
      details: process.env.NODE_ENV === 'production' ? undefined : err.message,
    });
  });

  return app;
}

module.exports = { createApp };
