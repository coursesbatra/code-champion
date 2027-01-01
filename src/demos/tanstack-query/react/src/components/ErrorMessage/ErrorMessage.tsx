import { Button } from "../Button/Button";
import styles from "./ErrorMessage.module.css";

interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

/** Shown when a request failed, after the automatic retries. */
export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className={styles.error} role="alert">
      <span>⚠️ {message}</span>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
