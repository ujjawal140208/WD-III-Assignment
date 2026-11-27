const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function loadConfig() {
  const jwtSecret = process.env.JWT_SECRET;
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and configure it.');
  }
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be configured and contain at least 32 characters.');
  }

  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port number.');
  }

  return Object.freeze({
    port,
    nodeEnv: process.env.NODE_ENV || 'development',
    mongoUri,
    mongoDbName: process.env.MONGODB_DB_NAME || 'secure_connect_db',
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
    adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  });
}

module.exports = { loadConfig };
