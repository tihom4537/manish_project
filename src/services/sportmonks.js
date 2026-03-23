/**
 * Sportmonks API client.
 *
 * Makes raw HTTP requests to the Sportmonks v3 API.
 * Caching is intentionally NOT done here — it is handled by the
 * scoreService layer (Redis) that sits above this module.
 */
const axios = require('axios');
const config = require('../config/config');

const client = axios.create({
  baseURL: config.sportmonks.baseUrl,
  timeout: 10_000,
  params: {
    api_token: config.sportmonks.apiToken,
  },
});

// ─── Football ────────────────────────────────────────────────────────────────

async function getFootballLiveScores(includes = []) {
  const includeStr = includes.join(';');
  const response = await client.get('/football/livescores/latest', {
    params: includeStr ? { include: includeStr } : {},
  });
  return { data: response.data, fromCache: false };
}

async function getFootballFixture(fixtureId, includes = []) {
  const includeStr = includes.join(';');
  const response = await client.get(`/football/fixtures/${fixtureId}`, {
    params: includeStr ? { include: includeStr } : {},
  });
  return { data: response.data, fromCache: false };
}

// ─── Cricket ─────────────────────────────────────────────────────────────────

async function getCricketLiveScores(includes = []) {
  const includeStr = includes.join(';');
  const response = await client.get('/cricket/livescores/latest', {
    params: includeStr ? { include: includeStr } : {},
  });
  return { data: response.data, fromCache: false };
}

async function getCricketFixture(fixtureId, includes = []) {
  const includeStr = includes.join(';');
  const response = await client.get(`/cricket/fixtures/${fixtureId}`, {
    params: includeStr ? { include: includeStr } : {},
  });
  return { data: response.data, fromCache: false };
}

module.exports = {
  getFootballLiveScores,
  getFootballFixture,
  getCricketLiveScores,
  getCricketFixture,
};
