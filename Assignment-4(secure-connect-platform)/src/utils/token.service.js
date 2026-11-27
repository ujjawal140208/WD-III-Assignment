const jwt = require('jsonwebtoken');
const { loadConfig } = require('../config/env');

function createAccessToken(user) {
  const config = loadConfig();
  return jwt.sign(
    {
      email: user.email,
      username: user.username,
      role: user.role
    },
    config.jwtSecret,
    {
      subject: user._id.toString(),
      expiresIn: config.jwtExpiresIn,
      issuer: 'secure-connect-platform',
      audience: 'secure-connect-client',
      algorithm: 'HS256'
    }
  );
}

function verifyAccessToken(token) {
  const config = loadConfig();
  return jwt.verify(token, config.jwtSecret, {
    issuer: 'secure-connect-platform',
    audience: 'secure-connect-client',
    algorithms: ['HS256']
  });
}

module.exports = { createAccessToken, verifyAccessToken };
