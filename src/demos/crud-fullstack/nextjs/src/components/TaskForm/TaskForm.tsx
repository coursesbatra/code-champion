import { useState, type FormEvent } from "react";
import { Button } from "../Button/Button";
import styles from "./TaskForm.module.css";

interface TaskFormProps {
  initialTitle?: string;
  submitLabel: string;
  onSubmit: (title: string) => void;
  onCancel?: () => void;
}

/** Used for both CREATE (empty) and UPDATE (pre-filled). */
export function TaskForm({ initialTitle = "", submitLabel, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page

    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required.");
      return;
    }
    if (trimmed.length > 200) {
      setError("Title must be 200 characters or less.");
      return;
    }

    onSubmit(trimmed);
    setTitle("");
    setError("");
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="What needs to be done?"
        aria-label="Task title"
      />
      <Button type="submit">{submitLabel}</Button>
      {onCancel && (
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
