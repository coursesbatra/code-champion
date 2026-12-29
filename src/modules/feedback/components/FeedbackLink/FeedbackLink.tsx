import { ButtonLink } from "../../../../components/ui/Button";
import { useAuth } from "../../../auth";
import styles from "./FeedbackLink.module.css";

/** "Feedback" button in the header, only when logged in. Admins go straight to the messages they received. */
export function FeedbackLink() {
  const { status, user } = useAuth();
  if (status !== "signedIn" || !user) return null;

  return (
    <ButtonLink
      to={user.role === "admin" ? "/admin/feedback" : "/feedback"}
      size="sm"
      variant="ghost"
      className={styles.link}
      aria-label="Feedback"
    >
      <span aria-hidden>💬</span>
      <span className={styles.text}>Feedback</span>
    </ButtonLink>
  );
}
