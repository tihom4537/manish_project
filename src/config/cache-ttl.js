/**
 * Centralised TTL constants (in seconds).
 * Used by the Redis cache service.
 */
module.exports = {
  LIVE_SCORES_TTL: 120,       // 2 min — live scores refresh frequently
  FIXTURE_DETAIL_TTL: 300,    // 5 min — fixture details change less often
  MATCH_EVENTS_TTL: 120,      // 2 min — events during live match
  MATCH_STATUS_TTL: 120,      // 2 min — status flags
};
