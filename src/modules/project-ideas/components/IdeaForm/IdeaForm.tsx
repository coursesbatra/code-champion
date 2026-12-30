import { useState, type FormEvent } from "react";
import { Button } from "../../../../components/ui/Button";
import { sameCategory } from "../../data/categories";
import { DIFFICULTIES, type Difficulty, type IdeaInput } from "../../data/types";
import styles from "./IdeaForm.module.css";

/** Value of the "New category" option. Real categories are trimmed, so none can equal it. */
const NEW_CATEGORY = " new ";

interface IdeaFormProps {
  /** null = a new idea. */
  idea: IdeaInput | null;
  /** The categories in the dropdown. */
  categories: string[];
  saving: boolean;
  error: string | null;
  onSave: (idea: IdeaInput) => void;
  onCancel: () => void;
}

/** Add or edit an idea. The category is picked from the dropdown, or typed after choosing "New category". */
export function IdeaForm({ idea, categories, saving, error, onSave, onCancel }: IdeaFormProps) {
  const [choice, setChoice] = useState(
    () => categories.find((c) => sameCategory(c, idea?.category ?? "")) ?? categories[0] ?? NEW_CATEGORY,
  );
  const [newCategory, setNewCategory] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "">(idea ? idea.difficulty : "Beginner");
  const [title, setTitle] = useState(idea?.title ?? "");
  const [description, setDescription] = useState(idea?.description ?? "");

  function submit(event: FormEvent) {
    event.preventDefault();
    const typed = newCategory.trim();
    const category = choice === NEW_CATEGORY ? (categories.find((c) => sameCategory(c, typed)) ?? typed) : choice;
    onSave({ category, difficulty, title: title.trim(), description: description.trim() });
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <h2>{idea ? "Edit project idea" : "Add project idea"}</h2>
      <div className={styles.grid}>
        <label>
          Category
          <select value={choice} onChange={(e) => setChoice(e.target.value)}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
            <option value={NEW_CATEGORY}>+ New category…</option>
          </select>
        </label>
        {choice === NEW_CATEGORY && (
          <label>
            New category
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="e.g. Node.js"
              maxLength={60}
              pattern=".*\S.*"
              required
            />
          </label>
        )}
        <label>
          Difficulty
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} required>
            {!difficulty && <option value="">Choose…</option>}
            {DIFFICULTIES.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className={styles.wide}>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
        </label>
        <label className={styles.wide}>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={1000}
            required
          />
        </label>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <div className={styles.actions}>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : idea ? "Save changes" : "Add idea"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
