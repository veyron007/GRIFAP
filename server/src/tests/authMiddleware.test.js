const jwt = require('jsonwebtoken');

const { authenticateJwt, extractBearerToken, signAccessToken } = require('../middleware/auth');

describe('auth middleware', () => {
  test('extracts bearer token from authorization header', () => {
    expect(extractBearerToken('Bearer abc.def.ghi')).toBe('abc.def.ghi');
    expect(extractBearerToken('Basic abc')).toBeNull();
    expect(extractBearerToken()).toBeNull();
  });

  test('rejects requests without a bearer token', () => {
    const req = { headers: {} };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    authenticateJwt(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('accepts a valid JWT and attaches user claims', () => {
    const token = signAccessToken({
      id: 'usr-1',
      email: 'analyst@example.gov',
      name: 'Analyst',
      role: 'risk-analyst',
    });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {};
    const next = jest.fn();

    authenticateJwt(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user.email).toBe('analyst@example.gov');
  });

  test('rejects token with wrong issuer', () => {
    const token = jwt.sign({ sub: 'usr-1' }, process.env.JWT_SECRET || 'grifap-local-development-secret', {
      issuer: 'other-app',
    });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    authenticateJwt(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
