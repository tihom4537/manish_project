/**
 * Global error-handler middleware.
 * Must be registered last (after all routes).
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[UnhandledError]', err);
  res.status(err.status ?? 500).json({
    success: false,
    error: err.message || 'Internal server error.',
  });
}

module.exports = errorHandler;
