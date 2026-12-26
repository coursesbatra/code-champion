import type { ReactNode } from "react";
import styles from "./Alert.module.css";

/** A red message box for errors from the API or the form. */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <p className={styles.alert} role="alert">
      ⚠️ {children}
    </p>
  );
}
