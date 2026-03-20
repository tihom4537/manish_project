const axios = require('axios');
const config = require('../config/config');
const cache = require('./cache');

const client = axios.create({
  baseURL: config.sportmonks.baseUrl,
  timeout: 10_000,
  params: {
    api_token: config.sportmonks.apiToken,
  },
});

// Generic fetch with cache fallback
async function fetchWithCache(cacheGetter, cacheSetter, cacheKey, url, params = {}) {
  const cached = cacheGetter(cacheKey);
  if (cached) return { data: cached, fromCache: true };

  const response = await client.get(url, { params });
  const payload = response.data;
  cacheSetter(cacheKey, payload);
  return { data: payload, fromCache: false };
}

// ─── Football ────────────────────────────────────────────────────────────────

async function getFootballLiveScores(includes = []) {
  const includeStr = includes.join(';');
  return fetchWithCache(
    cache.getLive.bind(cache),
    cache.setLive.bind(cache),
    `football_live_${includeStr}`,
    '/football/livescores/latest',
    includeStr ? { include: includeStr } : {}
  );
}

async function getFootballFixture(fixtureId, includes = []) {
  const includeStr = includes.join(';');
  const cached = cache.getFixture(`football_${fixtureId}_${includeStr}`);
  if (cached) return { data: cached, fromCache: true };

  const response = await client.get(`/football/fixtures/${fixtureId}`, {
    params: includeStr ? { include: includeStr } : {},
  });
  cache.setFixture(`football_${fixtureId}_${includeStr}`, response.data);
  return { data: response.data, fromCache: false };
}

// ─── Cricket ─────────────────────────────────────────────────────────────────

async function getCricketLiveScores(includes = []) {
  const includeStr = includes.join(';');
  return fetchWithCache(
    cache.getLive.bind(cache),
    cache.setLive.bind(cache),
    `cricket_live_${includeStr}`,
    '/cricket/livescores/latest',
    includeStr ? { include: includeStr } : {}
  );
}

async function getCricketFixture(fixtureId, includes = []) {
  const includeStr = includes.join(';');
  const cached = cache.getFixture(`cricket_${fixtureId}_${includeStr}`);
  if (cached) return { data: cached, fromCache: true };

  const response = await client.get(`/cricket/fixtures/${fixtureId}`, {
    params: includeStr ? { include: includeStr } : {},
  });
  cache.setFixture(`cricket_${fixtureId}_${includeStr}`, response.data);
  return { data: response.data, fromCache: false };
}

module.exports = {
  getFootballLiveScores,
  getFootballFixture,
  getCricketLiveScores,
  getCricketFixture,
};
