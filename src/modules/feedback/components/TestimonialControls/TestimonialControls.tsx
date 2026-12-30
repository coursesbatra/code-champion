import { useState } from "react";
import { Button } from "../../../../components/ui/Button";
import { callApi, useAuth } from "../../../auth";
import type { FeedbackItem } from "../../data/types";
import styles from "./TestimonialControls.module.css";

interface TestimonialControlsProps {
  item: FeedbackItem;
  onSaved: (item: FeedbackItem) => void;
}

/** Under a testimonial on the admin page: its company, and whether visitors see it on the Testimonials page. */
export function TestimonialControls({ item, onSaved }: TestimonialControlsProps) {
  const { token, handleError } = useAuth();
  const [company, setCompany] = useState(item.company);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(show: boolean) {
    setBusy(true);
    setError(null);
    try {
      const next = { ...item, company: company.trim(), show };
      await callApi("adminSaveTestimonial", {
        token: token(),
        id: item.id,
        time: item.time,
        email: item.email,
        company: next.company,
        show,
      });
      onSaved(next);
    } catch (err) {
      handleError(err);
      setError(err instanceof Error ? err.message : "Could not save the testimonial. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.controls}>
      <input
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        placeholder="Company (optional)"
        aria-label={`Company of ${item.name}`}
        maxLength={100}
        disabled={busy}
      />
      {company.trim() !== item.company && (
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => void save(item.show)}>
          Save company
        </Button>
      )}
      <Button
        size="sm"
        variant={item.show ? "secondary" : "primary"}
        disabled={busy}
        onClick={() => void save(!item.show)}
      >
        {busy ? "Saving…" : item.show ? "Hide from website" : "Show on website"}
      </Button>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
