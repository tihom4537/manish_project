const express = require('express');
const router = express.Router();
const scoreService = require('../services/scoreService');
const { fixtureLimiter } = require('../middleware/rateLimitMiddleware');

/**
 * GET /api/cricket/livescores
 * Query params:
 *   include  — comma-separated includes, e.g. scores,participants
 */
router.get('/livescores', async (req, res) => {
  try {
    const includes = req.query.include
      ? req.query.include.split(',').map(s => s.trim())
      : ['scores', 'participants'];

    const { data, fromCache } = await scoreService.getCricketLiveScores(includes);

    res.json({
      success: true,
      fromCache,
      data,
    });
  } catch (err) {
    if (err.response?.status === 403) {
      return res.status(403).json({ success: false, error: 'Cricket is not included in your Sportmonks plan.' });
    }
    console.error('[Route:Cricket:livescores]', err.message);
    res.status(502).json({ success: false, error: 'Failed to fetch cricket live scores.' });
  }
});

/**
 * GET /api/cricket/fixtures/:id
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
      : ['scores', 'participants', 'innings', 'scorecard'];

    const { data, fromCache } = await scoreService.getCricketFixture(Number(id), includes);

    res.json({
      success: true,
      fromCache,
      data,
    });
  } catch (err) {
    const status = err.response?.status;
    if (status === 403) return res.status(403).json({ success: false, error: 'Cricket is not included in your Sportmonks plan.' });
    if (status === 404) return res.status(404).json({ success: false, error: 'Fixture not found.' });
    console.error(`[Route:Cricket:fixture:${id}]`, err.message);
    res.status(502).json({ success: false, error: 'Failed to fetch fixture details.' });
  }
});

module.exports = router;
