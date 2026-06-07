const bcrypt = require('bcryptjs');

const { signAccessToken } = require('../middleware/auth');

const demoPasswordHash =
  process.env.DEMO_PASSWORD_HASH || bcrypt.hashSync(process.env.DEMO_PASSWORD || 'demo123', 10);

const demoUser = {
  id: 'usr-grifap-demo-admin',
  email: 'admin@grifap.gov.in',
  name: 'Aarav Mehta',
  role: 'risk-analyst',
  passwordHash: demoPasswordHash,
};

async function loginUser(email, password) {
  const normalizedEmail = String(email).trim().toLowerCase();
  if (normalizedEmail !== demoUser.email) {
    return null;
  }

  const isValid = await bcrypt.compare(password, demoUser.passwordHash);
  if (!isValid) {
    return null;
  }

  const user = {
    id: demoUser.id,
    email: demoUser.email,
    name: demoUser.name,
    role: demoUser.role,
  };

  return {
    token: signAccessToken(user),
    user,
  };
}

module.exports = {
  demoUser,
  loginUser,
};
