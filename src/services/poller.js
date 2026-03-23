/**
 * Adaptive Poller
 *
 * Strategy:
 *  - Primary:  Webhooks for instant updates (0ms delay)
 *  - Fallback: Polling every 30s when live / 5min when idle
 *
 * Uses scoreService which reads/writes Redis and broadcasts via Socket.IO.
 */
const config = require('../config/config');
const scoreService = require('./scoreService');

const { activePollIntervalMs, idlePollIntervalMs } = config.polling;

let footballTimer = null;
let cricketTimer = null;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function hasLiveMatches(matches) {
  return Array.isArray(matches) && matches.length > 0;
}

// ─── Football Poller ─────────────────────────────────────────────────────────

async function pollFootball() {
  try {
    const { data, changed } = await scoreService.refreshFootballAndBroadcast(['scores', 'participants']);
    const live = hasLiveMatches(data);
    const nextInterval = live ? activePollIntervalMs : idlePollIntervalMs;

    console.log(`[Poller:Football] live=${live} changed=${changed?.length ?? 0} next=${nextInterval / 1000}s`);

    footballTimer = setTimeout(pollFootball, nextInterval);
  } catch (err) {
    console.error('[Poller:Football] Error:', err.message);
    footballTimer = setTimeout(pollFootball, 60_000);
  }
}

// ─── Cricket Poller ──────────────────────────────────────────────────────────

async function pollCricket() {
  try {
    const { data, changed } = await scoreService.refreshCricketAndBroadcast(['scores', 'participants']);
    const live = hasLiveMatches(data);
    const nextInterval = live ? activePollIntervalMs : idlePollIntervalMs;

    console.log(`[Poller:Cricket] live=${live} changed=${changed?.length ?? 0} next=${nextInterval / 1000}s`);

    cricketTimer = setTimeout(pollCricket, nextInterval);
  } catch (err) {
    if (err.response?.status === 403) {
      console.warn('[Poller:Cricket] Access forbidden (403) — cricket not included in your plan. Polling disabled.');
      return;
    }
    console.error('[Poller:Cricket] Error:', err.message);
    cricketTimer = setTimeout(pollCricket, 60_000);
  }
}

// ─── Lifecycle ───────────────────────────────────────────────────────────────

function start() {
  console.log('[Poller] Starting adaptive polling (webhook-first, polling fallback)…');
  pollFootball();
  // Stagger cricket poll by 15s to spread API calls
  setTimeout(pollCricket, 15_000);
}

function stop() {
  if (footballTimer) clearTimeout(footballTimer);
  if (cricketTimer) clearTimeout(cricketTimer);
  console.log('[Poller] Stopped.');
}

module.exports = { start, stop };
