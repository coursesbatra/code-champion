import type { HTMLAttributes } from "react";
import { cx } from "../../../utils/cx";
import styles from "./Card.module.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "md" | "lg";
}

/** Glass-style surface used for every boxed area. */
export function Card({ padding = "md", className, ...props }: CardProps) {
  return <div className={cx(styles.card, styles[padding], className)} {...props} />;
}
