import { useState, type FormEvent } from "react";
import { reviewApi } from "../../services/reviewApi";
import type { ReviewInput } from "../../types/review";
import { Alert } from "../Alert/Alert";
import { Button } from "../Button/Button";
import { TextField } from "../TextField/TextField";
import styles from "./ReviewForm.module.css";

const EMPTY: ReviewInput = { name: "", rating: 0, title: "", comment: "" };

/** Write a review. The server checks everything again; its 400 message is shown as it comes. */
export function ReviewForm({ slug, onAdded }: { slug: string; onAdded: () => void }) {
  const [form, setForm] = useState<ReviewInput>(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof ReviewInput>(key: K, value: ReviewInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (form.rating === 0) {
      setError("Please pick a star rating.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await reviewApi.add(slug, form);
      setForm(EMPTY);
      onAdded();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h3>Write a review</h3>

      <div className={styles.stars} role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={form.rating === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            className={star <= form.rating ? `${styles.star} ${styles.on}` : styles.star}
            onClick={() => update("rating", star)}
          >
            ★
          </button>
        ))}
      </div>

      <TextField label="Your name" name="name" value={form.name} maxLength={40} required onChange={(e) => update("name", e.target.value)} />
      <TextField label="Title" name="title" value={form.title} maxLength={80} required onChange={(e) => update("title", e.target.value)} />
      <label className={styles.comment}>
        <span>Your review</span>
        <textarea value={form.comment} maxLength={1000} rows={4} required onChange={(e) => update("comment", e.target.value)} />
      </label>

      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={saving}>
        {saving ? "Posting…" : "Post review"}
      </Button>
    </form>
  );
}
