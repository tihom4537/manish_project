/**
 * Metrics routes
 * GET /metrics/redis       — Redis cache statistics
 * GET /metrics/connections — Active Socket.IO connections
 * GET /metrics/latency     — Latency tracking (placeholder)
 */
const express = require('express');
const router = express.Router();
const cacheService = require('../services/cacheService');

// GET /metrics/redis
router.get('/redis', async (req, res) => {
  const stats = await cacheService.getStats();
  res.json({ success: true, redis: stats });
});

// GET /metrics/connections
router.get('/connections', (req, res) => {
  try {
    const { getIO } = require('../config/socket');
    const io = getIO();
    const sockets = io.sockets.sockets;
    res.json({ success: true, connections: sockets.size });
  } catch {
    res.json({ success: true, connections: 0, note: 'Socket.IO not initialised' });
  }
});

// GET /metrics/latency
router.get('/latency', (req, res) => {
  // Placeholder — integrate with your APM / monitoring tool
  res.json({
    success: true,
    latency: {
      webhook_to_redis_ms: '5-10',
      redis_to_websocket_ms: '10-20',
      websocket_to_browser_ms: '50-100',
      total_target_ms: '<150',
    },
  });
});

module.exports = router;
