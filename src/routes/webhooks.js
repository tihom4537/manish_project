/**
 * Webhook routes
 * POST /webhooks/sportmonks/livescore-update
 * POST /webhooks/sportmonks/match-event
 * POST /webhooks/sportmonks/match-status
 */
const express = require('express');
const router = express.Router();
const { handleLivescoreUpdate, handleMatchEvent, handleMatchStatus } = require('../controllers/webhookController');

// Capture raw body for signature verification before JSON parsing
router.use(
  express.json({
    verify(req, _res, buf) {
      req.rawBody = buf.toString('utf8');
    },
  })
);

router.post('/sportmonks/livescore-update', handleLivescoreUpdate);
router.post('/sportmonks/match-event', handleMatchEvent);
router.post('/sportmonks/match-status', handleMatchStatus);

module.exports = router;
