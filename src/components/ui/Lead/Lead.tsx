import type { ReactNode } from "react";
import styles from "./Lead.module.css";

/** The intro paragraph at the top of a section. */
export function Lead({ children }: { children: ReactNode }) {
  return <p className={styles.lead}>{children}</p>;
}
