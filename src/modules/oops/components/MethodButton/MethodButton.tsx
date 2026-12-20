import type { ButtonHTMLAttributes } from "react";
import { cx } from "../../../../utils/cx";
import styles from "./MethodButton.module.css";

interface MethodButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "danger" for calls that break the rules on purpose. */
  tone?: "normal" | "danger";
}

/** A button that looks like a line of code, e.g. deposit(50). */
export function MethodButton({ tone = "normal", className, type = "button", ...props }: MethodButtonProps) {
  return <button type={type} className={cx(styles.button, styles[tone], className)} {...props} />;
}
