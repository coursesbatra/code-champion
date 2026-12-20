import { Link, useLocation } from "react-router-dom";
import { ButtonLink } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import styles from "./MembersLock.module.css";

/** Placeholder lines only: the real content is never on the page until a paid user unlocks it. */
const PLACEHOLDER = [92, 78, 85, 60, 0, 70, 88, 52, 0, 95, 81, 66, 74];

interface MembersLockProps {
  /** e.g. "This lesson is for members". */
  heading: string;
  /** What logging in unlocks, or why access ended (e.g. the plan expired). */
  message: string;
}

/** Shown instead of members-only content (lessons, OOP, standards, status codes) to visitors who are not logged in. */
export function MembersLock({ heading, message }: MembersLockProps) {
  const location = useLocation();

  return (
    <Card padding="lg" className={styles.wrapper}>
      <div className={styles.blurred} aria-hidden>
        <div className={styles.title} />
        {PLACEHOLDER.map((width, index) =>
          width === 0 ? (
            <div key={index} className={styles.code} />
          ) : (
            <div key={index} className={styles.line} style={{ width: `${width}%` }} />
          ),
        )}
      </div>

      <div className={styles.overlay}>
        <div className={styles.box}>
          <span className={styles.lock} aria-hidden>
            🔒
          </span>
          <h2>{heading}</h2>
          <p>{message}</p>
          <ButtonLink to="/login" state={{ from: location.pathname }}>
            Log in to unlock
          </ButtonLink>
          <span className={styles.hint}>
            No account yet? <Link to="/signup">Sign up</Link> for a 3-month, 6-month or 1-year plan.
          </span>
        </div>
      </div>
    </Card>
  );
}
