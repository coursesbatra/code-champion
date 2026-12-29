import { useState } from "react";
import { sendChat } from "../services/chatApi";
import type { ChatMessage } from "../types/chat";

/** The conversation and its loading / error state. */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /** Returns true when the assistant answered, false when it failed. */
  async function send(content: string): Promise<boolean> {
    const previous = messages;
    const next: ChatMessage[] = [...previous, { role: "user", content }];

    setMessages(next); // show the question right away
    setLoading(true);
    setError("");
    try {
      const { reply, toolCalls } = await sendChat(next);
      setMessages([...next, { role: "assistant", content: reply, toolCalls }]);
      return true;
    } catch (err) {
      setMessages(previous); // undo, so the user can send it again
      setError(err instanceof Error ? err.message : "Something went wrong.");
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { messages, loading, error, send };
}
