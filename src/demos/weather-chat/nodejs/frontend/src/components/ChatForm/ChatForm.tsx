import { useState, type FormEvent } from "react";
import { Button } from "../Button/Button";
import styles from "./ChatForm.module.css";

interface ChatFormProps {
  disabled: boolean;
  /** Resolves to false when sending failed. */
  onSend: (text: string) => Promise<boolean>;
}

export function ChatForm({ disabled, onSend }: ChatFormProps) {
  const [text, setText] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    const question = text.trim();
    if (!question || disabled) return;

    setText("");
    const sent = await onSend(question);
    if (!sent) setText((current) => current || question); // give the question back, unless a new one was typed
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Ask about the weather…"
        aria-label="Your question"
        maxLength={500}
      />
      <Button type="submit" disabled={disabled || !text.trim()}>
        Send
      </Button>
    </form>
  );
}
