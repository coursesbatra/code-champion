import { Link } from "react-router-dom";
import { UserMenu } from "../../modules/auth";
import { FeedbackLink } from "../../modules/feedback";
import { ThemeToggle } from "../ThemeToggle";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label="CodeConfidence">
        <span className={styles.logo} aria-hidden>
          ⚡
        </span>
        <span className={styles.brandName}>CodeConfidence</span>
      </Link>
      <div className={styles.actions}>
        <FeedbackLink />
        <UserMenu />
        <ThemeToggle />
      </div>
    </header>
  );
}
