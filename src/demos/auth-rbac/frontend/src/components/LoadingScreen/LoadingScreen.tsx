import styles from "./LoadingScreen.module.css";

/** Shown while the app checks the refresh cookie after a page load. */
export function LoadingScreen() {
  return (
    <p className={styles.loading} role="status">
      Checking your session…
    </p>
  );
}
