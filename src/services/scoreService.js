/**
 * Score Service — business logic for retrieving & comparing scores.
 *
 * Uses the Redis cache service as the primary store.
 * Falls back to the Sportmonks API on cache miss.
 * Broadcasts changes via Socket.IO when scores change.
 */
const sportmonks = require('./sportmonks');
const cacheService = require('./cacheService');

let _getIO = null; // lazy reference to avoid circular deps

function setIOGetter(fn) {
  _getIO = fn;
}

function broadcast(event, room, payload) {
  try {
    const io = _getIO ? _getIO() : null;
    if (io) io.to(room).emit(event, payload);
  } catch { /* Socket.IO not yet initialised */ }
}

// ─── Delta detection ─────────────────────────────────────────────────────────

/**
 * Returns the matches whose score changed between two data snapshots.
 * Both snapshots are arrays of match objects from the Sportmonks API.
 */
function detectChanges(oldData, newData) {
  if (!Array.isArray(oldData) || !Array.isArray(newData)) return newData ?? [];

  const oldMap = new Map(oldData.map((m) => [m.id, m]));
  return newData.filter((match) => {
    const prev = oldMap.get(match.id);
    if (!prev) return true; // new match
    const oldScore = JSON.stringify(prev.scores ?? prev.score ?? prev.state);
    const newScore = JSON.stringify(match.scores ?? match.score ?? match.state);
    return oldScore !== newScore;
  });
}

// ─── Football ────────────────────────────────────────────────────────────────

async function getFootballLiveScores(includes = ['scores', 'participants']) {
  const cached = await cacheService.getLiveScores('football');
  if (cached) return { data: cached, fromCache: true };

  const { data } = await sportmonks.getFootballLiveScores(includes);
  const matches = data?.data ?? data ?? [];
  await cacheService.setLiveScores('football', matches);
  return { data: matches, fromCache: false };
}

async function refreshFootballAndBroadcast(includes = ['scores', 'participants']) {
  const old = (await cacheService.getLiveScores('football')) ?? [];
  const { data } = await sportmonks.getFootballLiveScores(includes);
  const matches = data?.data ?? data ?? [];
  await cacheService.setLiveScores('football', matches);

  const changed = detectChanges(old, matches);
  if (changed.length > 0) {
    broadcast('score_update', 'sport:football', { sport: 'football', matches: changed, ts: Date.now() });
    changed.forEach((m) => broadcast('score_update', `match:${m.id}`, { sport: 'football', match: m, ts: Date.now() }));
  }
  return { data: matches, changed };
}

async function getFootballFixture(fixtureId, includes = ['scores', 'participants', 'events', 'lineups']) {
  const cached = await cacheService.getFixture('football', fixtureId);
  if (cached) return { data: cached, fromCache: true };

  const { data } = await sportmonks.getFootballFixture(fixtureId, includes);
  await cacheService.setFixture('football', fixtureId, data);
  return { data, fromCache: false };
}

// ─── Cricket ─────────────────────────────────────────────────────────────────

async function getCricketLiveScores(includes = ['scores', 'participants']) {
  const cached = await cacheService.getLiveScores('cricket');
  if (cached) return { data: cached, fromCache: true };

  const { data } = await sportmonks.getCricketLiveScores(includes);
  const matches = data?.data ?? data ?? [];
  await cacheService.setLiveScores('cricket', matches);
  return { data: matches, fromCache: false };
}

async function refreshCricketAndBroadcast(includes = ['scores', 'participants']) {
  const old = (await cacheService.getLiveScores('cricket')) ?? [];
  const { data } = await sportmonks.getCricketLiveScores(includes);
  const matches = data?.data ?? data ?? [];
  await cacheService.setLiveScores('cricket', matches);

  const changed = detectChanges(old, matches);
  if (changed.length > 0) {
    broadcast('score_update', 'sport:cricket', { sport: 'cricket', matches: changed, ts: Date.now() });
    changed.forEach((m) => broadcast('score_update', `match:${m.id}`, { sport: 'cricket', match: m, ts: Date.now() }));
  }
  return { data: matches, changed };
}

async function getCricketFixture(fixtureId, includes = ['scores', 'participants']) {
  const cached = await cacheService.getFixture('cricket', fixtureId);
  if (cached) return { data: cached, fromCache: true };

  const { data } = await sportmonks.getCricketFixture(fixtureId, includes);
  await cacheService.setFixture('cricket', fixtureId, data);
  return { data, fromCache: false };
}

module.exports = {
  setIOGetter,
  getFootballLiveScores,
  refreshFootballAndBroadcast,
  getFootballFixture,
  getCricketLiveScores,
  refreshCricketAndBroadcast,
  getCricketFixture,
  detectChanges,
};
