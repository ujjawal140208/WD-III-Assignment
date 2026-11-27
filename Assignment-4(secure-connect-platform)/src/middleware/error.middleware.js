const { loadConfig } = require('../config/env');

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const isProduction = loadConfig().nodeEnv === 'production';
  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : (Number.isInteger(error.status) ? error.status : 500);
  const response = {
    success: false,
    message: statusCode === 500 && isProduction ? 'Internal server error.' : error.message || 'Internal server error.'
  };

  if (error.details) response.details = error.details;
  if (!isProduction && statusCode === 500) response.debug = error.message;

  if (statusCode >= 500) console.error('[error]', error);
  res.status(statusCode).json(response);
}

module.exports = errorHandler;
