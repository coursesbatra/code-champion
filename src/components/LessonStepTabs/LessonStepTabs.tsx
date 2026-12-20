import { NavLink } from "react-router-dom";
import { cx } from "../../utils/cx";
import styles from "./LessonStepTabs.module.css";

/** Any step with an id (its URL segment), a label and an icon. */
export interface StepTab {
  id: string;
  label: string;
  icon: string;
}

interface LessonStepTabsProps {
  sections: readonly StepTab[];
  basePath: string;
  currentIndex: number;
  color: string;
  /** Members-only content and the visitor is not logged in: every step shows a lock and can't be opened. */
  locked?: boolean;
}

/** Sticky row of step links. Each step is its own route: `${basePath}/${stepId}`. */
export function LessonStepTabs({ sections, basePath, currentIndex, color, locked = false }: LessonStepTabsProps) {
  const progress = locked ? 0 : Math.round(((currentIndex + 1) / sections.length) * 100);

  return (
    <nav className={styles.bar} aria-label="Steps">
      <ol className={styles.list}>
        {sections.map((section, index) => {
          if (locked) {
            return (
              <li key={section.id} className={styles.item}>
                <span className={cx(styles.tab, styles.locked)} title="Log in to open this step" aria-disabled="true">
                  <span className={styles.icon} aria-hidden>
                    🔒
                  </span>
                  {section.label}
                </span>
              </li>
            );
          }
          const done = index < currentIndex;
          return (
            <li key={section.id} className={styles.item}>
              <NavLink
                to={`${basePath}/${section.id}`}
                className={({ isActive }) => cx(styles.tab, isActive && styles.active, done && styles.done)}
              >
                <span className={styles.icon}>{done ? "✓" : section.icon}</span>
                {section.label}
              </NavLink>
            </li>
          );
        })}
      </ol>
      <div className={styles.progress} aria-label={`Progress ${progress}%`}>
        <div style={{ width: `${progress}%`, background: color }} />
      </div>
    </nav>
  );
}
