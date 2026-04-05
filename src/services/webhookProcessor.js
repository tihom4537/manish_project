/**
 * Webhook Processor
 *
 * Handles incoming webhook payloads from Sportmonks:
 *   - livescore-update  → update Redis + broadcast via WebSocket
 *   - match-event       → append to events list + broadcast
 *   - match-status      → update status hash + broadcast
 *
 * Signature verification is done in the controller/route before
 * calling these functions.
 */
const cacheService = require('./cacheService');
const scoreService = require('./scoreService');

let _getIO = null;

function setIOGetter(fn) {
  _getIO = fn;
}

function broadcast(event, room, payload) {
  try {
    const io = _getIO ? _getIO() : null;
    if (io) io.to(room).emit(event, payload);
  } catch { /* Socket.IO not yet ready */ }
}

// ─── Handlers ────────────────────────────────────────────────────────────────

/**
 * Process a livescore-update webhook.
 * Payload shape (Sportmonks):
 *   { data: { sport: 'football'|'cricket', fixtures: [...] } }
 */
async function processLivescoreUpdate(payload) {
  const sport = payload?.data?.sport ?? payload?.sport;
  const fixtures = payload?.data?.fixtures ?? payload?.fixtures ?? (Array.isArray(payload?.data) ? payload.data : []);

  if (!sport || !fixtures.length) return;

  const existing = (await cacheService.getLiveScores(sport)) ?? [];
  const existingMap = new Map(existing.map((m) => [m.id, m]));

  const changed = [];
  fixtures.forEach((f) => {
    const old = existingMap.get(f.id);
    const oldScore = JSON.stringify(old?.scores ?? old?.score);
    const newScore = JSON.stringify(f.scores ?? f.score);
    if (!old || oldScore !== newScore) changed.push(f);
    existingMap.set(f.id, f);
  });

  const updated = Array.from(existingMap.values());
  await cacheService.setLiveScores(sport, updated);

  if (changed.length > 0) {
    broadcast('score_update', `sport:${sport}`, { sport, matches: changed, ts: Date.now(), via: 'webhook' });
    changed.forEach((m) => broadcast('score_update', `match:${m.id}`, { sport, match: m, ts: Date.now(), via: 'webhook' }));
    console.log(`[Webhook] Broadcast ${changed.length} changed ${sport} fixtures`);
  }
}

/**
 * Process a match-event webhook (goal, card, substitution …).
 */
async function processMatchEvent(payload) {
  const event = payload?.data ?? payload;
  const matchId = event?.fixture_id ?? event?.match_id ?? event?.id;
  const sport = event?.sport ?? 'football';

  if (!matchId) return;

  await cacheService.pushMatchEvent(matchId, event);
  broadcast('match_event', `match:${matchId}`, { matchId, event, ts: Date.now(), via: 'webhook' });
  broadcast('match_event', `sport:${sport}`, { matchId, event, ts: Date.now(), via: 'webhook' });
  console.log(`[Webhook] Match event for ${matchId}:`, event?.type ?? 'unknown');
}

/**
 * Process a match-status webhook (halftime, fulltime …).
 */
async function processMatchStatus(payload) {
  const statusData = payload?.data ?? payload;
  const matchId = statusData?.fixture_id ?? statusData?.match_id ?? statusData?.id;
  const sport = statusData?.sport ?? 'football';
  const status = statusData?.status ?? statusData?.state;

  if (!matchId || !status) return;

  await cacheService.setMatchStatus(sport, matchId, statusData);
  broadcast('match_status', `match:${matchId}`, { matchId, status, ts: Date.now(), via: 'webhook' });
  broadcast('match_status', `sport:${sport}`, { matchId, status, ts: Date.now(), via: 'webhook' });
  console.log(`[Webhook] Status update for ${matchId}: ${status}`);
}

module.exports = {
  setIOGetter,
  processLivescoreUpdate,
  processMatchEvent,
  processMatchStatus,
};
