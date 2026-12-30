import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Button } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { callApi, useAuth } from "../../../auth";
import { DifficultyBadge } from "../../components/DifficultyBadge";
import { IdeaForm } from "../../components/IdeaForm";
import { categoriesOf } from "../../data/categories";
import type { IdeaInput, ProjectIdea } from "../../data/types";
import { useIdeas } from "../../data/useIdeas";
import styles from "./AdminIdeasPage.module.css";

/** Route "/admin/project-ideas": add, edit and delete the ideas. The backend checks the admin role again. */
export function AdminIdeasPage() {
  const { status, user, token, handleError } = useAuth();
  const { ideas, loading, failed, load } = useIdeas();
  const [editing, setEditing] = useState<{ idea: ProjectIdea | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "checking") return <p className={styles.message}>Checking your session…</p>;
  if (status === "signedOut") return <Navigate to="/login" state={{ from: "/admin/project-ideas" }} replace />;
  if (user?.role !== "admin") return <p className={styles.message}>Only admins can open this page.</p>;

  function open(idea: ProjectIdea | null) {
    setError(null);
    setEditing({ idea });
  }

  async function run(action: string, data: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      await callApi(action, { token: token(), ...data });
      setEditing(null);
      await load();
    } catch (err) {
      handleError(err);
      setError(err instanceof Error ? err.message : "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const originalOf = (idea: ProjectIdea | null | undefined) => idea && { id: idea.id, title: idea.title };

  function save(input: IdeaInput) {
    void run("adminSaveIdea", { original: originalOf(editing?.idea), idea: input });
  }

  function remove(idea: ProjectIdea) {
    if (!window.confirm(`Delete "${idea.title}"?`)) return;
    void run("adminDeleteIdea", { original: originalOf(idea) });
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "Admin", to: "/admin" }, { label: "Project ideas" }]} />
      <Card padding="lg">
        <header className={styles.head}>
          <div>
            <h1>Project ideas</h1>
            <p>Shown on the public "More Project Ideas" page. You can also edit the ProjectIdeas tab of the Google Sheet.</p>
          </div>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => void load()} disabled={loading || busy}>
              Refresh
            </Button>
            <Button onClick={() => open(null)} disabled={!ideas || busy}>
              + Add idea
            </Button>
          </div>
        </header>

        {editing && (
          <IdeaForm
            key={editing.idea?.id ?? "new"}
            idea={editing.idea}
            categories={categoriesOf(ideas ?? [])}
            saving={busy}
            error={error}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        )}

        {!editing && error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {failed && (
          <p className={styles.error} role="alert">
            Could not load the project ideas. Press Refresh to try again.
          </p>
        )}
        {!ideas && loading && <p className={styles.message}>Loading project ideas…</p>}
        {ideas?.length === 0 && <p className={styles.message}>No project ideas yet.</p>}

        <ul className={styles.list}>
          {ideas?.map((idea) => (
            <li key={idea.id} className={styles.item}>
              <div className={styles.text}>
                <div className={styles.meta}>
                  <span>{idea.category}</span>
                  <DifficultyBadge difficulty={idea.difficulty} />
                </div>
                <strong>{idea.title}</strong>
                <p>{idea.description}</p>
              </div>
              <div className={styles.actions}>
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => open(idea)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => remove(idea)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
