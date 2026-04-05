/**
 * Webhook Controller
 *
 * Verifies incoming Sportmonks webhook signatures and delegates to the
 * webhook processor.
 *
 * Signature format:  HMAC-SHA256(secret, rawBody) → hex
 * Header:            x-sportmonks-signature
 */
const crypto = require('crypto');
const webhookProcessor = require('../services/webhookProcessor');

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || '';

/**
 * Verify the request signature sent by Sportmonks.
 * Returns true when the secret is not configured (dev mode).
 */
function verifySignature(rawBody, signatureHeader) {
  if (!WEBHOOK_SECRET) return true; // not enforced in dev
  if (!signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');
  // Constant-time comparison — buffers must be the same length to avoid throws
  try {
    const a = Buffer.from(expected, 'hex');
    const b = Buffer.from(signatureHeader.replace(/^sha256=/, ''), 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

// POST /webhooks/sportmonks/livescore-update
async function handleLivescoreUpdate(req, res) {
  const sig = req.headers['x-sportmonks-signature'];
  if (!verifySignature(req.rawBody ?? JSON.stringify(req.body), sig)) {
    return res.status(401).json({ success: false, error: 'Invalid webhook signature.' });
  }
  try {
    await webhookProcessor.processLivescoreUpdate(req.body);
    res.json({ success: true });
  } catch (err) {
    console.error('[WebhookCtrl:livescore-update]', err.message);
    res.status(500).json({ success: false, error: 'Processing failed.' });
  }
}

// POST /webhooks/sportmonks/match-event
async function handleMatchEvent(req, res) {
  const sig = req.headers['x-sportmonks-signature'];
  if (!verifySignature(req.rawBody ?? JSON.stringify(req.body), sig)) {
    return res.status(401).json({ success: false, error: 'Invalid webhook signature.' });
  }
  try {
    await webhookProcessor.processMatchEvent(req.body);
    res.json({ success: true });
  } catch (err) {
    console.error('[WebhookCtrl:match-event]', err.message);
    res.status(500).json({ success: false, error: 'Processing failed.' });
  }
}

// POST /webhooks/sportmonks/match-status
async function handleMatchStatus(req, res) {
  const sig = req.headers['x-sportmonks-signature'];
  if (!verifySignature(req.rawBody ?? JSON.stringify(req.body), sig)) {
    return res.status(401).json({ success: false, error: 'Invalid webhook signature.' });
  }
  try {
    await webhookProcessor.processMatchStatus(req.body);
    res.json({ success: true });
  } catch (err) {
    console.error('[WebhookCtrl:match-status]', err.message);
    res.status(500).json({ success: false, error: 'Processing failed.' });
  }
}

module.exports = { handleLivescoreUpdate, handleMatchEvent, handleMatchStatus };
