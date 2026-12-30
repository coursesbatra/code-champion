import { Outlet } from "react-router-dom";
import { LanguageCard } from "../../components/LanguageCard";
import { catalogLanguages } from "../../data/catalog";
import styles from "./ProjectsPage.module.css";

/** Route "/" (learn by project). Step 1 (languages) on top; steps 2 (stacks) and 3 (projects) render below in <Outlet />. */
export function ProjectsPage() {
  return (
    <>
      <div className={styles.intro}>
        <h1>Learn to code by building real projects</h1>
        <p>
          Pick a language, choose a project, and follow a step-by-step lesson: what it is, the flow, the design, the
          set-up, and a full walkthrough.
        </p>
      </div>

      <h2 className={styles.title}>1. Choose a language</h2>
      <div className={styles.grid}>
        {catalogLanguages.map((language) => (
          <LanguageCard key={language.id} language={language} />
        ))}
      </div>

      <Outlet />
    </>
  );
}
