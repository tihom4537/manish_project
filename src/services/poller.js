/**
 * Adaptive Poller
 *
 * Strategy:
 *  - If live matches exist  → poll every 30s  (activePollIntervalMs)
 *  - If no live matches     → poll every 5min (idlePollIntervalMs)
 *  - Default baseline       → 2min            (basePollIntervalMs)
 */
const config = require('../config/config');
const sportmonks = require('./sportmonks');

const { activePollIntervalMs, idlePollIntervalMs } = config.polling;

let footballTimer = null;
let cricketTimer = null;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function hasLiveMatches(apiResponse) {
  const data = apiResponse?.data?.data ?? apiResponse?.data ?? [];
  return Array.isArray(data) && data.length > 0;
}

// ─── Football Poller ─────────────────────────────────────────────────────────

async function pollFootball() {
  try {
    const result = await sportmonks.getFootballLiveScores(['scores', 'participants']);
    const live = hasLiveMatches(result.data);
    const nextInterval = live ? activePollIntervalMs : idlePollIntervalMs;

    console.log(`[Poller:Football] live=${live} next=${nextInterval / 1000}s fromCache=${result.fromCache}`);

    footballTimer = setTimeout(pollFootball, nextInterval);
  } catch (err) {
    console.error('[Poller:Football] Error:', err.message);
    // Back off on error — retry in 60s
    footballTimer = setTimeout(pollFootball, 60_000);
  }
}

// ─── Cricket Poller ──────────────────────────────────────────────────────────

async function pollCricket() {
  try {
    const result = await sportmonks.getCricketLiveScores(['scores', 'participants']);
    const live = hasLiveMatches(result.data);
    const nextInterval = live ? activePollIntervalMs : idlePollIntervalMs;

    console.log(`[Poller:Cricket] live=${live} next=${nextInterval / 1000}s fromCache=${result.fromCache}`);

    cricketTimer = setTimeout(pollCricket, nextInterval);
  } catch (err) {
    if (err.response?.status === 403) {
      console.warn('[Poller:Cricket] Access forbidden (403) — cricket not included in your plan. Polling disabled.');
      return; // stop retrying
    }
    console.error('[Poller:Cricket] Error:', err.message);
    cricketTimer = setTimeout(pollCricket, 60_000);
  }
}

// ─── Lifecycle ───────────────────────────────────────────────────────────────

function start() {
  console.log('[Poller] Starting adaptive polling...');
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
