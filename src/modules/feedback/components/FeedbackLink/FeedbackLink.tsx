import { ButtonLink } from "../../../../components/ui/Button";
import { useAuth } from "../../../auth";
import styles from "./FeedbackLink.module.css";

/**
 * Header button, left of Log in or the account menu. Visitors get "Testimonials"; members get "Want to say?",
 * and admins go straight to the messages they received.
 */
export function FeedbackLink() {
  const { status, user } = useAuth();
  if (status === "checking") return null;

  const link = !user
    ? { to: "/testimonials", icon: "⭐", label: "Testimonials" }
    : { to: user.role === "admin" ? "/admin/feedback" : "/feedback", icon: "💬", label: "Want to say?" };

  return (
    <ButtonLink to={link.to} size="sm" variant="ghost" className={styles.link} aria-label={link.label}>
      <span aria-hidden>{link.icon}</span>
      <span className={styles.text}>{link.label}</span>
    </ButtonLink>
  );
}
