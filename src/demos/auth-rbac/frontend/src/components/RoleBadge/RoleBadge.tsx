import type { Role } from "../../types/auth";
import styles from "./RoleBadge.module.css";

/** A colored pill for the role: user (gray), manager (blue), admin (purple). */
export function RoleBadge({ role }: { role: Role }) {
  return <span className={`${styles.badge} ${styles[role]}`}>{role}</span>;
}
