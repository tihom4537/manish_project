/**
 * Redis-backed cache service.
 *
 * Provides typed helpers for the key namespaces used across the app:
 *  - live_scores:{sport}          (STRING  — JSON)
 *  - match:events:{id}            (LIST    — JSON items)
 *  - match:status:{sport}         (HASH    — field→value)
 *  - fixture:{sport}:{id}         (STRING  — JSON)
 *
 * When Redis is unavailable every read returns null and every write is
 * silently ignored so the rest of the app degrades gracefully.
 */
const redis = require('../config/redis');
const ttl = require('../config/cache-ttl');

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function safeGet(key) {
  try {
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function safeSet(key, value, ttlSeconds) {
  try {
    await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch { /* ignore */ }
}

// ─── Live Scores ─────────────────────────────────────────────────────────────

async function getLiveScores(sport) {
  return safeGet(`live_scores:${sport}`);
}

async function setLiveScores(sport, data) {
  await safeSet(`live_scores:${sport}`, data, ttl.LIVE_SCORES_TTL);
}

// ─── Fixture Details ─────────────────────────────────────────────────────────

async function getFixture(sport, fixtureId) {
  return safeGet(`fixture:${sport}:${fixtureId}`);
}

async function setFixture(sport, fixtureId, data) {
  await safeSet(`fixture:${sport}:${fixtureId}`, data, ttl.FIXTURE_DETAIL_TTL);
}

// ─── Match Events (stored as a Redis List) ───────────────────────────────────

/**
 * Prepend a new event to the match events list.
 * Keeps the list trimmed to the last 50 events and sets a TTL.
 */
async function pushMatchEvent(matchId, event) {
  try {
    const key = `match:events:${matchId}`;
    const pipeline = redis.pipeline();
    pipeline.lpush(key, JSON.stringify(event));
    pipeline.ltrim(key, 0, 49);
    pipeline.expire(key, ttl.MATCH_EVENTS_TTL);
    await pipeline.exec();
  } catch { /* ignore */ }
}

async function getMatchEvents(matchId) {
  try {
    const items = await redis.lrange(`match:events:${matchId}`, 0, -1);
    return items.map((i) => JSON.parse(i));
  } catch {
    return [];
  }
}

// ─── Match Status (stored as a Redis Hash) ───────────────────────────────────

async function setMatchStatus(sport, matchId, statusObj) {
  try {
    const key = `match:status:${sport}`;
    const pipeline = redis.pipeline();
    pipeline.hset(key, matchId, JSON.stringify(statusObj));
    pipeline.expire(key, ttl.MATCH_STATUS_TTL);
    await pipeline.exec();
  } catch { /* ignore */ }
}

async function getMatchStatus(sport, matchId) {
  try {
    const raw = await redis.hget(`match:status:${sport}`, matchId);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ─── Stats ───────────────────────────────────────────────────────────────────

async function getStats() {
  try {
    const info = await redis.info('stats');
    const keyspace = await redis.info('keyspace');
    return { info: info.split('\r\n').filter(Boolean), keyspace: keyspace.split('\r\n').filter(Boolean) };
  } catch {
    return { error: 'Redis unavailable' };
  }
}

module.exports = {
  getLiveScores,
  setLiveScores,
  getFixture,
  setFixture,
  pushMatchEvent,
  getMatchEvents,
  setMatchStatus,
  getMatchStatus,
  getStats,
};
