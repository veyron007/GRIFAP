const express = require('express');

const { authenticateJwt } = require('../middleware/auth');
const { loginUser } = require('../services/authService');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const session = await loginUser(email, password);
    if (!session) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    return res.json(session);
  } catch (error) {
    return next(error);
  }
});

router.get('/me', authenticateJwt, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
