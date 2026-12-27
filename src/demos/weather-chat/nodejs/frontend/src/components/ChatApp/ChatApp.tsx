import { useChat } from "../../hooks/useChat";
import { Button } from "../Button/Button";
import { ChatForm } from "../ChatForm/ChatForm";
import { MessageList } from "../MessageList/MessageList";
import styles from "./ChatApp.module.css";

const EXAMPLES = ["What's the weather in Delhi?", "Is it colder in London or Paris?", "Do I need an umbrella in Mumbai?"];

/** Connects the chat logic (useChat) to the UI. */
export function ChatApp() {
  const { messages, loading, error, send } = useChat();

  return (
    <main className={styles.app}>
      <header>
        <h1 className={styles.title}>🌦️ Weather Chat</h1>
        <p className={styles.subtitle}>Ask about the weather in any city, right now.</p>
      </header>

      {messages.length === 0 ? (
        <div className={styles.examples}>
          <p>Try one of these:</p>
          {EXAMPLES.map((example) => (
            <Button key={example} type="button" variant="secondary" onClick={() => send(example)}>
              {example}
            </Button>
          ))}
        </div>
      ) : (
        <MessageList messages={messages} loading={loading} />
      )}

      {error && (
        <p className={styles.error} role="alert">
          ⚠️ {error}
        </p>
      )}

      <ChatForm disabled={loading} onSend={send} />
    </main>
  );
}
