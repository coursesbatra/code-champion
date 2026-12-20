import { httpStatusCodes, STATUS_GROUPS } from "../../data/httpStatusCodes";
import { cx } from "../../../../utils/cx";
import styles from "./StatusCodeTable.module.css";

interface StatusCodeTableProps {
  /** Codes this lesson's API actually returns; they get a "Used here" badge. */
  usedCodes?: number[];
}

/** All common HTTP status codes, grouped by class (2xx, 3xx, 4xx, 5xx). */
export function StatusCodeTable({ usedCodes = [] }: StatusCodeTableProps) {
  return (
    <div className={styles.groups}>
      {STATUS_GROUPS.map(({ group, range, title, description }) => (
        <section key={group} className={cx(styles.group, styles[group])}>
          <header className={styles.groupHeader}>
            <span className={styles.range}>{range}</span>
            <strong>{title}</strong>
            <span className={styles.groupDescription}>{description}</span>
          </header>

          <ul className={styles.list}>
            {httpStatusCodes
              .filter((status) => status.group === group)
              .map((status) => {
                const used = usedCodes.includes(status.code);
                return (
                  <li key={status.code} className={cx(styles.row, used && styles.used)}>
                    <span className={styles.code}>{status.code}</span>
                    <div className={styles.text}>
                      <div className={styles.title}>
                        <strong>{status.name}</strong>
                        {used && <span className={styles.usedBadge}>Used in this API</span>}
                      </div>
                      <p>{status.meaning}</p>
                      <p className={styles.example}>e.g. {status.example}</p>
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
