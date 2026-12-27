import { NavLink, useParams } from "react-router-dom";
import { ProjectCard } from "../../components/ProjectCard";
import { findCatalogLanguage } from "../../data/catalog";
import { cx } from "../../utils/cx";
import styles from "./GenAiProjects.module.css";

const tabClass = ({ isActive }: { isActive: boolean }) => cx(styles.tab, isActive && styles.active);

/** Route "/genai" (All) and "/genai/:tabId" (Node.js, Python): step 2, the GenAI projects filtered by tab. */
export function GenAiProjects() {
  const { tabId } = useParams();
  const tabs = findCatalogLanguage("genai")?.tabs ?? [];
  const visibleTabs = tabId ? tabs.filter((tab) => tab.id === tabId) : tabs;

  return (
    <>
      <h2 className={styles.title}>2. Choose a project</h2>

      <nav className={styles.tabs} aria-label="Filter GenAI projects">
        <NavLink to="/genai" end preventScrollReset className={tabClass}>
          All
        </NavLink>
        {tabs.map((tab) => (
          <NavLink key={tab.id} to={`/genai/${tab.id}`} preventScrollReset className={tabClass}>
            <img src={tab.logo} alt="" width={18} height={18} />
            {tab.name}
          </NavLink>
        ))}
      </nav>

      {visibleTabs.length === 0 ? (
        <p className={styles.placeholder}>We don't have "{tabId}" projects yet. Pick a tab above.</p>
      ) : (
        <div className={styles.grid}>
          {visibleTabs.flatMap((tab) =>
            tab.projects.map((project) => (
              <ProjectCard key={`${tab.id}/${project.title}`} project={project} to={project.lessonPath} />
            )),
          )}
        </div>
      )}
    </>
  );
}
