/**
 * Scores Controller
 * Thin HTTP adapter — delegates to scoreService for data retrieval.
 */
const scoreService = require('../services/scoreService');

// GET /api/football/livescores
async function footballLivescores(req, res) {
  try {
    const includes = req.query.include
      ? req.query.include.split(',').map((s) => s.trim())
      : ['scores', 'participants'];
    const result = await scoreService.getFootballLiveScores(includes);
    res.json({ success: true, fromCache: result.fromCache, data: result.data });
  } catch (err) {
    console.error('[Ctrl:footballLivescores]', err.message);
    res.status(502).json({ success: false, error: 'Failed to fetch football live scores.' });
  }
}

// GET /api/football/fixtures/:id
async function footballFixture(req, res) {
  try {
    const includes = req.query.include
      ? req.query.include.split(',').map((s) => s.trim())
      : ['scores', 'participants', 'events', 'lineups'];
    const result = await scoreService.getFootballFixture(req.params.id, includes);
    res.json({ success: true, fromCache: result.fromCache, data: result.data });
  } catch (err) {
    console.error('[Ctrl:footballFixture]', err.message);
    res.status(502).json({ success: false, error: 'Failed to fetch fixture details.' });
  }
}

// GET /api/cricket/livescores
async function cricketLivescores(req, res) {
  try {
    const includes = req.query.include
      ? req.query.include.split(',').map((s) => s.trim())
      : ['scores', 'participants'];
    const result = await scoreService.getCricketLiveScores(includes);
    if (!result) {
      return res.status(403).json({ success: false, error: 'Cricket is not included in your Sportmonks plan.' });
    }
    res.json({ success: true, fromCache: result.fromCache, data: result.data });
  } catch (err) {
    if (err.response?.status === 403) {
      return res.status(403).json({ success: false, error: 'Cricket is not included in your Sportmonks plan.' });
    }
    console.error('[Ctrl:cricketLivescores]', err.message);
    res.status(502).json({ success: false, error: 'Failed to fetch cricket live scores.' });
  }
}

// GET /api/cricket/fixtures/:id
async function cricketFixture(req, res) {
  try {
    const includes = req.query.include
      ? req.query.include.split(',').map((s) => s.trim())
      : ['scores', 'participants'];
    const result = await scoreService.getCricketFixture(req.params.id, includes);
    res.json({ success: true, fromCache: result.fromCache, data: result.data });
  } catch (err) {
    console.error('[Ctrl:cricketFixture]', err.message);
    res.status(502).json({ success: false, error: 'Failed to fetch cricket fixture details.' });
  }
}

module.exports = { footballLivescores, footballFixture, cricketLivescores, cricketFixture };
