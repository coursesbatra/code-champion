import { Outlet } from "react-router-dom";
import { LanguageCard } from "../../components/LanguageCard";
import { ButtonLink } from "../../components/ui/Button";
import { catalogLanguages } from "../../data/catalog";
import styles from "./ProjectsPage.module.css";

/** Route "/" (learn by project). Step 1 (languages) on top; steps 2 (stacks) and 3 (projects) render below in <Outlet />. */
export function ProjectsPage() {
  return (
    <>
      <div className={styles.titleRow}>
        <h2 className={styles.title}>1. Choose a language</h2>
        <div className={styles.links}>
          <ButtonLink to="/setup" variant="secondary">
            ⚙️ Setup
          </ButtonLink>
          <ButtonLink to="/standards" variant="secondary">
            📐 Coding standards
          </ButtonLink>
          <ButtonLink to="/oops" variant="secondary">
            🧩 OOP concepts
          </ButtonLink>
          <ButtonLink to="/status-code" variant="secondary">
            📘 HTTP status codes
          </ButtonLink>
        </div>
      </div>
      <div className={styles.grid}>
        {catalogLanguages.map((language) => (
          <LanguageCard key={language.id} language={language} />
        ))}
      </div>

      <Outlet />
    </>
  );
}
