import { Link } from "react-router-dom";
import { UserMenu } from "../../modules/auth";
import { FeedbackLink } from "../../modules/feedback";
import { ThemeToggle } from "../ThemeToggle";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        <span className={styles.logo} aria-hidden>
          ⚡
        </span>
        CodeConfidence
      </Link>
      <div className={styles.intro}>
        <span className={styles.headline}>Learn to code by building real projects</span>
        <span className={styles.description}>
          Pick a language, choose a project, and follow a step-by-step lesson: what it is, the flow, the design, the
          set-up, and a full walkthrough.
        </span>
      </div>
      <div className={styles.actions}>
        <FeedbackLink />
        <UserMenu />
        <ThemeToggle />
      </div>
    </header>
  );
}
