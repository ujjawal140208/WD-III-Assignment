const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/token.service');
const { findUserById, toPublicUser } = require('../models/user.model');
const asyncHandler = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Access token missing. Use Authorization: Bearer <token>.');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') throw new ApiError(401, 'Access token has expired. Please log in again.');
    throw new ApiError(401, 'Invalid access token.');
  }

  const user = await findUserById(decoded.sub);
  if (!user) throw new ApiError(401, 'The account associated with this token no longer exists.');

  // Read the role from the database, not only from the token, so role changes
  // take effect immediately without waiting for the token to expire.
  req.user = toPublicUser(user);
  next();
});

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to access this resource.'));
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
