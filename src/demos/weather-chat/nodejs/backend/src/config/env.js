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
  groqApiKey: required("GROQ_API_KEY"),
  groqModel: process.env.GROQ_MODEL ?? "openai/gpt-oss-120b",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
};
