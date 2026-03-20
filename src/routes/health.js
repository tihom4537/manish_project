const express = require('express');
const router = express.Router();
const cache = require('../services/cache');

/**
 * GET /health
 * Returns server status and cache statistics.
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    cache: cache.getStats(),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
