import type { ChatMessage, ChatResponse } from "../types/chat";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

/** The LLM has no memory, so every request sends the recent messages. */
const HISTORY_LIMIT = 10;

/** The only file that talks to our backend. It never talks to Groq directly: the API key stays on the server. */
export async function sendChat(messages: ChatMessage[]): Promise<ChatResponse> {
  const history = messages.slice(-HISTORY_LIMIT).map(({ role, content }) => ({ role, content }));

  let response: Response;
  try {
    response = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  if (!response.ok) {
    // Our API always sends errors as { message: "..." }
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed with status ${response.status}.`);
  }
  return (await response.json()) as ChatResponse;
}
