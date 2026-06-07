const jwt = require('jsonwebtoken');

const jwtSecret = () => process.env.JWT_SECRET || 'grifap-local-development-secret';

function extractBearerToken(authorizationHeader = '') {
  const [scheme, token] = authorizationHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return null;
  }
  return token;
}

function authenticateJwt(req, res, next) {
  const token = extractBearerToken(req.headers.authorization);

  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  try {
    req.user = jwt.verify(token, jwtSecret(), {
      issuer: 'grifap',
    });
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    jwtSecret(),
    {
      expiresIn: '8h',
      issuer: 'grifap',
    },
  );
}

module.exports = {
  authenticateJwt,
  extractBearerToken,
  signAccessToken,
};
