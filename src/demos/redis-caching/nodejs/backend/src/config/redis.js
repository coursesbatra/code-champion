import { createClient } from "redis";
import { env } from "./env.js";

/** One Redis client, shared by the whole app. */
export const redis = createClient({
  url: env.redisUrl,
  disableOfflineQueue: true, // Redis is down? Fail at once instead of making the user wait.
});

// The client needs an "error" listener: without one, a lost connection would crash Node.js.
redis.on("error", (err) => console.error("⚠️ Redis error:", err.message || err.code));
redis.on("ready", () => console.log("✅ Connected to Redis"));

/**
 * Starts connecting, but doesn't wait. The cache is optional: the API also works without it,
 * and the client keeps trying to reconnect in the background.
 */
export function connectRedis() {
  redis.connect().catch((err) => console.error("⚠️ Redis connection stopped:", err.message));
}
