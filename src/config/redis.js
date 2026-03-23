/**
 * Redis connection (ioredis).
 *
 * Reads REDIS_URL from the environment first; falls back to
 * REDIS_HOST / REDIS_PORT / REDIS_PASSWORD for individual settings.
 *
 * When Redis is unavailable the application degrades gracefully: all
 * cache reads return null and writes are silently skipped.
 */
const Redis = require('ioredis');

const {
  REDIS_URL,
  REDIS_HOST = '127.0.0.1',
  REDIS_PORT = '6379',
  REDIS_PASSWORD,
  REDIS_DB = '0',
} = process.env;

const connectionOptions = REDIS_URL
  ? REDIS_URL
  : {
      host: REDIS_HOST,
      port: parseInt(REDIS_PORT, 10),
      password: REDIS_PASSWORD || undefined,
      db: parseInt(REDIS_DB, 10),
      lazyConnect: true,
      retryStrategy(times) {
        // Exponential backoff, cap at 30 s
        return Math.min(times * 500, 30_000);
      },
    };

const redis = new Redis(connectionOptions);

redis.on('connect', () => console.log('[Redis] Connected'));
redis.on('error', (err) => console.error('[Redis] Error:', err.message));
redis.on('reconnecting', () => console.log('[Redis] Reconnecting…'));

module.exports = redis;
