import Groq from "groq-sdk";
import { env } from "./env.js";

/** One Groq client for the whole app. It lives on the server, so the API key never reaches the browser. */
export const groq = new Groq({ apiKey: env.groqApiKey, timeout: 30_000 });
