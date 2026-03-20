const NodeCache = require('node-cache');
const config = require('../config/config');

// Separate caches per domain for independent TTL control
const liveCache = new NodeCache({ stdTTL: config.cache.liveScoresTTL, checkperiod: 30 });
const fixtureCache = new NodeCache({ stdTTL: config.cache.fixtureDetailTTL, checkperiod: 60 });

function getLive(key) {
  return liveCache.get(key);
}

function setLive(key, value) {
  liveCache.set(key, value);
}

function getFixture(id) {
  return fixtureCache.get(`fixture_${id}`);
}

function setFixture(id, value) {
  fixtureCache.set(`fixture_${id}`, value);
}

function getStats() {
  return {
    live: liveCache.getStats(),
    fixture: fixtureCache.getStats(),
  };
}

module.exports = { getLive, setLive, getFixture, setFixture, getStats };
