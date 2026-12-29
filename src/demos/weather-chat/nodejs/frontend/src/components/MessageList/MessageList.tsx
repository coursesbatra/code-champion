import { useEffect, useRef } from "react";
import type { ChatMessage } from "../../types/chat";
import styles from "./MessageList.module.css";

interface MessageListProps {
  messages: ChatMessage[];
  loading: boolean;
}

export function MessageList({ messages, loading }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading]);

  return (
    <div className={styles.list} aria-live="polite">
      {messages.map((message, index) => (
        <div key={index} className={`${styles.message} ${styles[message.role]}`}>
          {message.toolCalls?.map((call, callIndex) => (
            <details key={callIndex} className={styles.tool}>
              <summary>
                🔧 {call.name}({JSON.stringify(call.args)})
              </summary>
              <pre>{JSON.stringify(call.result, null, 2)}</pre>
            </details>
          ))}
          <p>{message.content}</p>
        </div>
      ))}
      {loading && <p className={styles.thinking}>Thinking…</p>}
      <div ref={endRef} />
    </div>
  );
}
