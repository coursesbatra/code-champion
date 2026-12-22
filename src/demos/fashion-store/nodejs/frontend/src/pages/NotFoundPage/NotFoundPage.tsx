import { Link } from "react-router-dom";
import styles from "./NotFoundPage.module.css";

/** Unknown URL, unknown category, or a product that doesn't exist. */
export function NotFoundPage({ message = "We couldn't find that page." }: { message?: string }) {
  return (
    <div className={styles.page}>
      <p className={styles.code}>404</p>
      <p>{message}</p>
      <Link to="/">Back to the shop</Link>
    </div>
  );
}
