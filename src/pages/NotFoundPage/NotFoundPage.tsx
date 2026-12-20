import { ButtonLink } from "../../components/ui/Button";
import styles from "./NotFoundPage.module.css";

export function NotFoundPage() {
  return (
    <section className={styles.page}>
      <h1>Page not found</h1>
      <p>This page or lesson doesn't exist yet.</p>
      <ButtonLink to="/">Back to home</ButtonLink>
    </section>
  );
}
