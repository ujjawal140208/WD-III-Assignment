// Express 5 forwards rejected async route handlers automatically. This helper
// keeps the controller signatures explicit and also works with Express 4.
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

module.exports = asyncHandler;
