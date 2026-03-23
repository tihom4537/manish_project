require('dotenv').config();

module.exports = {
  sportmonks: {
    baseUrl: 'https://api.sportmonks.com/v3',
    apiToken: process.env.SPORTMONKS_API_TOKEN,
  },
  cache: {
    liveScoresTTL: 120,      // seconds — 2 min for live scores
    fixtureDetailTTL: 300,   // 5 min for fixture details
    standingsTTL: 600,       // 10 min
  },
  polling: {
    basePollIntervalMs: 120_000,   // 2 minutes default
    activePollIntervalMs: 30_000,  // 30s when matches are live
    idlePollIntervalMs: 300_000,   // 5 min when no matches live (webhook fallback)
  },
  server: {
    port: process.env.PORT || 3001,
  },
  rateLimit: {
    windowMs: 60_000,  // 1 minute
    max: 60,           // max 60 requests per window per IP
  },
  redis: {
    url: process.env.REDIS_URL,
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },
  webhook: {
    secret: process.env.WEBHOOK_SECRET || '',
  },
  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:3000',
  },
};
