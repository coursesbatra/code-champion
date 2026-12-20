import { Link } from "react-router-dom";
import type { Project } from "../../data/projects";
import { cx } from "../../utils/cx";
import { Badge } from "../ui/Badge";
import styles from "./ProjectCard.module.css";

interface ProjectCardProps {
  project: Pick<Project, "title" | "description" | "level" | "status">;
  /** Lesson URL. Not needed for projects that are coming soon. */
  to?: string;
}

export function ProjectCard({ project, to }: ProjectCardProps) {
  if (project.status !== "ready" || !to) {
    return (
      <div className={cx(styles.card, styles.disabled)} aria-disabled>
        <Badge variant="muted">Coming soon</Badge>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
      </div>
    );
  }

  return (
    <Link to={to} className={styles.card}>
      <Badge>{project.level}</Badge>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <span className={styles.start}>Start lesson →</span>
    </Link>
  );
}
