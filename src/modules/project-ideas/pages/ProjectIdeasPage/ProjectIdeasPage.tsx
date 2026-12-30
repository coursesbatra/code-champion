import { useSearchParams } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Button } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { DifficultyBadge } from "../../components/DifficultyBadge";
import { categoriesOf, sameCategory } from "../../data/categories";
import { useIdeas } from "../../data/useIdeas";
import styles from "./ProjectIdeasPage.module.css";

/** Route "/project-ideas" (public). ?category= picks the filter; a category without ideas shows them all. */
export function ProjectIdeasPage() {
  const { ideas, loading, failed, load } = useIdeas();
  const [params, setParams] = useSearchParams();

  const categories = categoriesOf(ideas ?? []);
  const selected = categories.find((c) => sameCategory(c, params.get("category") ?? ""));
  const shown = (ideas ?? []).filter((idea) => !selected || sameCategory(idea.category, selected));

  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "More Project Ideas" }]} />
      <h1 className={styles.title}>More Project Ideas</h1>
      <p className={styles.lead}>Pick an idea and build it yourself. Start with a beginner project and work your way up.</p>

      {failed && (
        <div className={styles.message} role="alert">
          <p>Could not load the project ideas.</p>
          <Button variant="secondary" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      )}
      {!ideas && loading && <p className={styles.message}>Loading project ideas…</p>}
      {ideas?.length === 0 && <p className={styles.message}>No project ideas yet.</p>}

      {categories.length > 0 && (
        <div className={styles.filters}>
          {[undefined, ...categories].map((category) => (
            <Button
              key={category ?? ""}
              size="sm"
              variant={category === selected ? "primary" : "secondary"}
              aria-pressed={category === selected}
              onClick={() => setParams(category ? { category } : {}, { replace: true, preventScrollReset: true })}
            >
              {category ?? "All"}
            </Button>
          ))}
        </div>
      )}

      <ul className={styles.grid}>
        {shown.map((idea) => (
          <li key={idea.id}>
            <Card className={styles.card}>
              <div className={styles.meta}>
                <DifficultyBadge difficulty={idea.difficulty} />
                {!selected && <span>{idea.category}</span>}
              </div>
              <h2>{idea.title}</h2>
              <p>{idea.description}</p>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
