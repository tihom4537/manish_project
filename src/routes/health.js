const express = require('express');
const router = express.Router();
const cacheService = require('../services/cacheService');
const redis = require('../config/redis');

/**
 * GET /health
 * Returns server status and cache statistics.
 */
router.get('/', async (req, res) => {
  let redisStatus = 'unknown';
  try {
    await redis.ping();
    redisStatus = 'ok';
  } catch {
    redisStatus = 'unavailable';
  }

  res.json({
    success: true,
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    redis: redisStatus,
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /health/detailed
 * Returns detailed system health including Redis stats.
 */
router.get('/detailed', async (req, res) => {
  let redisStatus = 'unknown';
  let redisStats = null;
  try {
    await redis.ping();
    redisStatus = 'ok';
    redisStats = await cacheService.getStats();
  } catch (err) {
    redisStatus = 'unavailable';
    redisStats = { error: err.message };
  }

  let socketConnections = 0;
  try {
    const { getIO } = require('../config/socket');
    socketConnections = getIO().sockets.sockets.size;
  } catch { /* not initialised */ }

  res.json({
    success: true,
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    redis: { status: redisStatus, stats: redisStats },
    websocket: { connections: socketConnections },
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
