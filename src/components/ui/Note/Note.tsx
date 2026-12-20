import type { ReactNode } from "react";
import { cx } from "../../../utils/cx";
import styles from "./Note.module.css";

interface NoteProps {
  children: ReactNode;
  variant?: "success" | "warning";
  icon?: string;
}

/** A highlighted message: tips (success) or the problem statement (warning). */
export function Note({ children, variant = "success", icon }: NoteProps) {
  return (
    <div className={cx(styles.note, styles[variant])}>
      {icon && <span aria-hidden>{icon}</span>}
      <div>{children}</div>
    </div>
  );
}
