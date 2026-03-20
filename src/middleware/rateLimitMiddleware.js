const rateLimit = require('express-rate-limit');
const config = require('../config/config');

/**
 * Global IP-based rate limiter.
 * For entity-based limiting (per league, per fixture) add separate limiters below.
 */
const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests. Please slow down.',
  },
});

/**
 * Stricter limiter for fixture detail endpoints — these bypass cache more often.
 */
const fixtureLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many fixture requests. Please slow down.',
  },
});

module.exports = { globalLimiter, fixtureLimiter };
