import { Link } from "react-router-dom";
import styles from "./UnauthorizedPage.module.css";

/** Shown by RequirePermission: you are signed in, but your role can't open that page (403). */
export function UnauthorizedPage() {
  return (
    <section className={styles.card}>
      <p className={styles.code}>403</p>
      <h1 className={styles.title}>You don't have access to this page</h1>
      <p className={styles.text}>Your role doesn't include the permission this page needs. Ask an admin if you need it.</p>
      <Link to="/dashboard" className={styles.link}>
        ← Back to dashboard
      </Link>
    </section>
  );
}
