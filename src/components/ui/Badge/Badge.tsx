import type { ReactNode } from "react";
import { cx } from "../../../utils/cx";
import styles from "./Badge.module.css";

interface BadgeProps {
  children: ReactNode;
  variant?: "primary" | "muted";
}

export function Badge({ children, variant = "primary" }: BadgeProps) {
  return <span className={cx(styles.badge, styles[variant])}>{children}</span>;
}
