import { Navigate, Outlet, useParams } from "react-router-dom";
import { StackCard } from "../../components/StackCard";
import { findCatalogLanguage, getStacks, legacyLanguagePaths } from "../../data/catalog";
import styles from "./StackList.module.css";

/** Route "/": no language selected yet. */
export function SelectLanguageHint() {
  return (
    <>
      <h2 className={styles.title}>2. Choose a stack</h2>
      <p className={styles.placeholder}>👆 Select a language above to see its stacks (frontend + backend).</p>
    </>
  );
}

/** Route "/:languageId": step 2 (stacks of the language); step 3 renders in <Outlet />. */
export function StackList() {
  const { languageId = "" } = useParams();
  const language = findCatalogLanguage(languageId);

  if (!language) {
    const legacyPath = legacyLanguagePaths[languageId];
    if (legacyPath) return <Navigate to={legacyPath} replace />;
    return <p className={styles.placeholder}>We don't have "{languageId}" yet. Pick a language above.</p>;
  }

  return (
    <>
      <h2 className={styles.title}>2. Choose a stack</h2>
      <div className={styles.grid}>
        {getStacks(language.id).map((stack) => (
          <StackCard key={stack.id} stack={stack} />
        ))}
      </div>

      <h2 className={styles.title}>3. Choose a project</h2>
      <Outlet />
    </>
  );
}
