const express = require('express');
const router = express.Router();
const scoreService = require('../services/scoreService');
const { fixtureLimiter } = require('../middleware/rateLimitMiddleware');

/**
 * GET /api/football/livescores
 * Query params:
 *   include  — comma-separated includes, e.g. scores,participants,league
 */
router.get('/livescores', async (req, res) => {
  try {
    const includes = req.query.include
      ? req.query.include.split(',').map(s => s.trim())
      : ['scores', 'participants'];

    const { data, fromCache } = await scoreService.getFootballLiveScores(includes);

    res.json({
      success: true,
      fromCache,
      data,
    });
  } catch (err) {
    console.error('[Route:Football:livescores]', err.message);
    res.status(502).json({ success: false, error: 'Failed to fetch football live scores.' });
  }
});

/**
 * GET /api/football/fixtures/:id
 * Query params:
 *   include  — comma-separated includes
 */
router.get('/fixtures/:id', fixtureLimiter, async (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(Number(id))) {
    return res.status(400).json({ success: false, error: 'Invalid fixture ID.' });
  }

  try {
    const includes = req.query.include
      ? req.query.include.split(',').map(s => s.trim())
      : ['scores', 'participants', 'events', 'statistics'];

    const { data, fromCache } = await scoreService.getFootballFixture(Number(id), includes);

    res.json({
      success: true,
      fromCache,
      data,
    });
  } catch (err) {
    console.error(`[Route:Football:fixture:${id}]`, err.message);
    const status = err.response?.status === 404 ? 404 : 502;
    const message = status === 404 ? 'Fixture not found.' : 'Failed to fetch fixture details.';
    res.status(status).json({ success: false, error: message });
  }
});

module.exports = router;
