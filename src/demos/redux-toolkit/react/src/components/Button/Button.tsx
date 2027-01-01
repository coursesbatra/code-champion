import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

/** One reusable button for the whole app. */
export function Button({ variant = "primary", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${styles.button} ${styles[variant]}`} {...props} />;
}
