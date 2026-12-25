import type { ReactNode } from "react";
import styles from "./StatusMessage.module.css";

/** A centred message for loading, empty and error states. */
export function StatusMessage({ children }: { children: ReactNode }) {
  return <div className={styles.status}>{children}</div>;
}
