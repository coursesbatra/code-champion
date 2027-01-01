/** Read settings from .env (loaded by `node --env-file=.env`) and fail fast if one is missing. */
function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}. Did you create the .env file?`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 8000),
  mongodbUri: required("MONGODB_URI"),
  redisUrl: required("REDIS_URL"),
  cacheTtlSeconds: Number(process.env.CACHE_TTL_SECONDS ?? 60),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
};
