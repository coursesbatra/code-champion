/** One tool the server ran for the LLM, e.g. get_current_weather({ city: "Delhi" }). */
export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  /** Only on assistant messages that used a tool. */
  toolCalls?: ToolCall[];
}

/** What POST /api/chat returns. */
export interface ChatResponse {
  reply: string;
  toolCalls: ToolCall[];
}
