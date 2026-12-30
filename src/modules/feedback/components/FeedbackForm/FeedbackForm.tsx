import { useState, type FormEvent } from "react";
import { Button } from "../../../../components/ui/Button";
import { callApi, useAuth } from "../../../auth";
import type { FeedbackOption } from "../../data/options";
import styles from "./FeedbackForm.module.css";

/** Same limit as MAX_FEEDBACK_LENGTH in apps-script/Code.gs. */
const MAX_LENGTH = 2000;
/** Same limit as MAX_COMPANY_LENGTH in apps-script/Code.gs. */
const MAX_COMPANY_LENGTH = 100;

interface FeedbackFormProps {
  option: FeedbackOption;
  onSent: () => void;
}

/** The message box. The backend takes the name and email from the member's account. */
export function FeedbackForm({ option, onSent }: FeedbackFormProps) {
  const { user, token, handleError } = useAuth();
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!message.trim()) {
      setError("Write a message first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await callApi("sendFeedback", { token: token(), type: option.type, message, company });
      onSent();
    } catch (err) {
      handleError(err);
      setError(err instanceof Error ? err.message : "Could not send your message. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <h2>{option.title}</h2>
      {user && (
        <p className={styles.sender}>
          Sending as{" "}
          <strong>
            {user.firstName} {user.lastName}
          </strong>{" "}
          ({user.email})
        </p>
      )}
      <label>
        {option.label}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={option.placeholder}
          rows={6}
          maxLength={MAX_LENGTH}
          required
        />
        <span className={styles.hint}>
          {message.length} / {MAX_LENGTH}
        </span>
      </label>
      {option.type === "testimonial" && (
        <>
          <label>
            Company (optional)
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Where you work"
              maxLength={MAX_COMPANY_LENGTH}
              autoComplete="organization"
            />
          </label>
          <p className={styles.sender}>
            We may show your testimonial, name and company on our public Testimonials page. Your email is never shown.
          </p>
        </>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className={styles.submit}>
        {busy ? "Sending…" : option.submit}
      </Button>
    </form>
  );
}
