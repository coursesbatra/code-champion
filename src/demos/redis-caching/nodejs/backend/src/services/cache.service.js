import { env } from "../config/env.js";
import { redis } from "../config/redis.js";

// The only file that reads and writes Redis. A Redis problem is logged, never sent to the user.

/**
 * Reads one saved value from Redis.
 * @param {string} key - e.g. "tasks:all"
 * @returns the saved value, or null when the key doesn't exist or has expired
 */
async function getFromCache(key) {
  const text = await redis.get(key);
  return text === null ? null : JSON.parse(text);
}

/**
 * Saves one value in Redis. Redis deletes it by itself after CACHE_TTL_SECONDS.
 * @param {string} key - e.g. "tasks:all"
 * @param value - the data to save; Redis stores text, so it is turned into JSON
 */
async function saveToCache(key, value) {
  await redis.setEx(key, env.cacheTtlSeconds, JSON.stringify(value));
}

/**
 * Gets data from Redis. Only when it isn't there, gets it from the database and saves a copy in Redis.
 * This pattern is called cache-aside.
 * @param {string} key - the Redis key, e.g. "tasks:all"
 * @param {Function} loadFromDatabase - runs the database query; called only when Redis has no copy
 * @returns {Promise<{ data, cache: "HIT" | "MISS" | "BYPASS" }>} the data and where it came from:
 *   HIT    = from Redis
 *   MISS   = from the database, and now saved in Redis
 *   BYPASS = Redis is not available, so straight from the database
 */
export async function getFromCacheOrDatabase(key, loadFromDatabase) {
  let cache = "MISS";

  try {
    const cachedData = await getFromCache(key);
    if (cachedData !== null) return { data: cachedData, cache: "HIT" };
  } catch (err) {
    console.error(`⚠️ Could not read "${key}" from Redis:`, err.message);
    cache = "BYPASS";
  }

  const data = await loadFromDatabase(); // errors like 404 go to the error handler and are never cached

  if (cache === "MISS") {
    try {
      await saveToCache(key, data);
    } catch (err) {
      console.error(`⚠️ Could not save "${key}" in Redis:`, err.message);
    }
  }

  return { data, cache };
}

/**
 * Deletes saved copies from Redis. The database is not touched.
 * @param {string[]} cacheKeys - the exact keys to delete, e.g. ["tasks:all"]
 */
export async function deleteFromCache(cacheKeys) {
  try {
    await redis.del(cacheKeys);
  } catch (err) {
    console.error(`⚠️ Could not delete ${cacheKeys.join(", ")} from Redis:`, err.message);
  }
}
