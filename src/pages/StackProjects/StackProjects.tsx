import { useParams } from "react-router-dom";
import { ProjectCard } from "../../components/ProjectCard";
import { findStack, stackName } from "../../data/catalog";
import styles from "./StackProjects.module.css";

/** Route "/:languageId": no stack selected yet. */
export function SelectStackHint() {
  return <p className={styles.placeholder}>👆 Select a stack above to see its projects.</p>;
}

/** Route "/:languageId/:stackId": step 3, the projects built with this stack. */
export function StackProjects() {
  const { languageId, stackId } = useParams();
  const stack = findStack(languageId, stackId);

  if (!stack) {
    return <p className={styles.placeholder}>We don't have the "{stackId}" stack yet. Pick a stack above.</p>;
  }

  return (
    <>
      <p className={styles.caption}>Projects built with {stackName(stack)}</p>
      <div className={styles.grid}>
        {stack.projects.map((project) => (
          <ProjectCard key={project.title} project={project} to={project.lessonPath} />
        ))}
      </div>
    </>
  );
}
