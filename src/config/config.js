require('dotenv').config();

module.exports = {
  sportmonks: {
    baseUrl: 'https://api.sportmonks.com/v3',
    apiToken: process.env.SPORTMONKS_API_TOKEN,
  },
  cache: {
    liveScoresTTL: 60,       // seconds — livescores refreshed frequently
    fixtureDetailTTL: 300,   // 5 min for fixture details
    standingsTTL: 600,       // 10 min
  },
  polling: {
    basePollIntervalMs: 120_000,   // 2 minutes default
    activePollIntervalMs: 30_000,  // 30s when matches are live
    idlePollIntervalMs: 300_000,   // 5 min when no matches live
  },
  server: {
    port: process.env.PORT || 3000,
  },
  rateLimit: {
    windowMs: 60_000,  // 1 minute
    max: 60,           // max 60 requests per window per IP
  },
};
