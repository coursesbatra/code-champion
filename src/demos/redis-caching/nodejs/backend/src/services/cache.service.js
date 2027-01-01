import { env } from "../config/env.js";
import { redis } from "../config/redis.js";

// The only file that reads and writes Redis. A Redis problem is logged, never sent to the user.

/** Reads a value. Returns null when the key doesn't exist or has expired. */
async function read(key) {
  const text = await redis.get(key);
  return text === null ? null : JSON.parse(text);
}

/**
 * Cache-aside: look in Redis first, and call load() (the database) only when the key isn't there.
 * `cache` tells where the data came from:
 *   HIT    = from Redis
 *   MISS   = from the database, and now saved in Redis
 *   BYPASS = Redis is not available, so straight from the database
 */
export async function getOrLoad(key, load) {
  let cache = "MISS";

  try {
    const cached = await read(key);
    if (cached !== null) return { data: cached, cache: "HIT" };
  } catch (err) {
    console.error(`⚠️ Cache read failed for "${key}":`, err.message);
    cache = "BYPASS";
  }

  const data = await load(); // errors like 404 go to the error handler and are never cached

  if (cache === "MISS") {
    try {
      // Redis stores text, so save JSON. The key deletes itself after the TTL.
      await redis.setEx(key, env.cacheTtlSeconds, JSON.stringify(data));
    } catch (err) {
      console.error(`⚠️ Cache write failed for "${key}":`, err.message);
    }
  }

  return { data, cache };
}

/** Invalidation: delete keys whose data has changed. The next read loads fresh data. */
export async function invalidate(...keys) {
  try {
    await redis.del(keys);
  } catch (err) {
    console.error(`⚠️ Could not clear ${keys.join(", ")}:`, err.message);
  }
}
